import crypto from 'node:crypto';
import { Router } from 'express';
import { isDatabaseConfigured, query, withTransaction } from '../db.ts';
import { ensureDatabaseReady } from '../migrate.ts';
import { seedDatabaseIfEmpty } from '../seed.ts';
import { requireAdmin, requireAuth } from '../auth.ts';
import type { AuthRequest } from '../auth.ts';
import { categoryCreateSchema, reviewCreateSchema } from '../validation.ts';
import {
  mapCategoryRow,
  mapNotificationRow,
  mapReviewRow,
  mapUserRow,
} from '../mappers.ts';
import type {
  DbCategoryRow,
  DbNotificationRow,
  DbReviewRow,
  DbUserRow,
} from '../mappers.ts';

const router = Router();

const requireDb = async (): Promise<boolean> => {
  if (!isDatabaseConfigured()) return false;
  await ensureDatabaseReady();
  return true;
};

// -------------------- CATEGORIES --------------------
router.get('/categories', async (_req, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({
        error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
        code: 'DB_NOT_CONFIGURED',
      });
      return;
    }

    const result = await query<DbCategoryRow>(
      'SELECT * FROM categories ORDER BY sort_order ASC, name ASC'
    );
    res.json({ categories: result.rows.map(mapCategoryRow) });
  } catch (error) {
    console.error('[Categories GET]', error);
    res.status(500).json({ error: 'Gagal memuat kategori direktori.' });
  }
});

router.post('/categories', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const parsed = categoryCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data kategori tidak valid.' });
      return;
    }

    const data = parsed.data;
    const existing = await query<{ id: string }>('SELECT id FROM categories WHERE id = $1', [
      data.id,
    ]);
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'ID kategori sudah ada.' });
      return;
    }

    const inserted = await query<DbCategoryRow>(
      `INSERT INTO categories (id, name, icon, description, badge_color, accent_color, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM categories))
       RETURNING *`,
      [data.id, data.name, data.icon, data.description, data.badgeColor, data.accentColor]
    );

    res.status(201).json({ category: mapCategoryRow(inserted.rows[0]) });
  } catch (error) {
    console.error('[Categories POST]', error);
    res.status(500).json({ error: 'Gagal menambahkan kategori.' });
  }
});

router.delete('/categories/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const deleted = await query<DbCategoryRow>(
      'DELETE FROM categories WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (deleted.rows.length === 0) {
      res.status(404).json({ error: 'Kategori tidak ditemukan.' });
      return;
    }

    res.json({ deletedId: deleted.rows[0].id });
  } catch (error) {
    const pgCode =
      error instanceof Error &&
      error.cause &&
      typeof error.cause === 'object' &&
      'code' in error.cause
        ? (error.cause as { code?: string }).code
        : undefined;
    if (pgCode === '23503') {
      res.status(409).json({
        error: 'Kategori masih digunakan oleh tempat terdaftar dan tidak dapat dihapus.',
      });
      return;
    }
    console.error('[Categories DELETE]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal menghapus kategori.' });
  }
});

// -------------------- REVIEWS --------------------
router.get('/reviews', async (req, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({
        error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
        code: 'DB_NOT_CONFIGURED',
      });
      return;
    }

    const placeId = typeof req.query.placeId === 'string' ? req.query.placeId.trim() : '';
    const result = placeId
      ? await query<DbReviewRow>(
          'SELECT * FROM reviews WHERE place_id = $1 ORDER BY created_at DESC',
          [placeId]
        )
      : await query<DbReviewRow>('SELECT * FROM reviews ORDER BY created_at DESC');

    res.json({ reviews: result.rows.map(mapReviewRow) });
  } catch (error) {
    console.error('[Reviews GET]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal memuat ulasan pengunjung.' });
  }
});

router.post('/reviews', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const parsed = reviewCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Data ulasan tidak valid.',
      });
      return;
    }

    const { placeId, rating, comment, visitType } = parsed.data;

    const placeCheck = await query<{ id: string }>('SELECT id FROM places WHERE id = $1 LIMIT 1', [
      placeId,
    ]);
    if (placeCheck.rows.length === 0) {
      res.status(404).json({ error: 'Tempat tidak ditemukan.' });
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const reviewId = `rev-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

    const result = await withTransaction(async (client) => {
      const inserted = await client.query<DbReviewRow>(
        `INSERT INTO reviews (id, place_id, user_id, user_name, rating, comment, visit_type, helpful_count, date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 0, $8)
         RETURNING *`,
        [reviewId, placeId, req.authUser!.sub, req.authUser!.name, rating, comment, visitType, todayStr]
      );

      const stats = await client.query<{ avg_rating: string | null; total: string }>(
        'SELECT ROUND(AVG(rating)::numeric, 1) AS avg_rating, COUNT(*)::text AS total FROM reviews WHERE place_id = $1',
        [placeId]
      );

      const avgRating = Number(stats.rows[0]?.avg_rating || rating);
      const reviewCount = Number(stats.rows[0]?.total || 1);

      await client.query('UPDATE places SET rating = $1, review_count = $2 WHERE id = $3', [
        avgRating,
        reviewCount,
        placeId,
      ]);

      return {
        review: mapReviewRow(inserted.rows[0]),
        rating: avgRating,
        reviewCount,
      };
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('[Reviews POST]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal menyimpan ulasan.' });
  }
});

router.delete('/reviews/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const outcome = await withTransaction(async (client) => {
      const deleted = await client.query<DbReviewRow>(
        'DELETE FROM reviews WHERE id = $1 RETURNING *',
        [req.params.id]
      );
      const row = deleted.rows[0];
      if (!row) return null;

      const stats = await client.query<{ avg_rating: string | null; total: string }>(
        'SELECT ROUND(AVG(rating)::numeric, 1) AS avg_rating, COUNT(*)::text AS total FROM reviews WHERE place_id = $1',
        [row.place_id]
      );
      const avgRating = Number(stats.rows[0]?.avg_rating || 5.0);
      const reviewCount = Number(stats.rows[0]?.total || 0);

      await client.query('UPDATE places SET rating = $1, review_count = $2 WHERE id = $3', [
        avgRating,
        reviewCount,
        row.place_id,
      ]);

      return { deletedId: row.id, placeId: row.place_id, rating: avgRating, reviewCount };
    });

    if (!outcome) {
      res.status(404).json({ error: 'Ulasan tidak ditemukan.' });
      return;
    }

    res.json(outcome);
  } catch (error) {
    console.error('[Reviews DELETE]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal menghapus ulasan.' });
  }
});

// -------------------- NOTIFICATIONS (Per-user isolated read state via notification_reads) --------------------
router.get('/notifications', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const isAdmin = req.authUser!.role === 'admin';
    const userId = req.authUser!.sub;

    const result = isAdmin
      ? await query<DbNotificationRow>(
          `SELECT n.id, n.user_id, n.title, n.message, n.time_label, n.type,
                  (nr.notification_id IS NOT NULL) AS is_read,
                  n.target_role, n.link_tab, n.link_place_id, n.link_booking_id
           FROM notifications n
           LEFT JOIN notification_reads nr
             ON nr.notification_id = n.id AND nr.user_id = $1
           WHERE n.target_role IN ('admin', 'all')
             AND (n.user_id IS NULL OR n.user_id = $1)
           ORDER BY n.created_at DESC`,
          [userId]
        )
      : await query<DbNotificationRow>(
          `SELECT n.id, n.user_id, n.title, n.message, n.time_label, n.type,
                  (nr.notification_id IS NOT NULL) AS is_read,
                  n.target_role, n.link_tab, n.link_place_id, n.link_booking_id
           FROM notifications n
           LEFT JOIN notification_reads nr
             ON nr.notification_id = n.id AND nr.user_id = $1
           WHERE n.target_role IN ('user', 'all')
             AND (
               (n.type = 'booking' AND n.user_id = $1)
               OR (n.type = 'recommendation' AND (n.user_id IS NULL OR n.user_id = $1))
             )
           ORDER BY n.created_at DESC`,
          [userId]
        );

    res.json({ notifications: result.rows.map(mapNotificationRow) });
  } catch (error) {
    console.error('[Notifications GET]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal memuat notifikasi.' });
  }
});

router.patch('/notifications/read-all', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const isAdmin = req.authUser!.role === 'admin';
    const userId = req.authUser!.sub;

    if (isAdmin) {
      await query(
        `INSERT INTO notification_reads (notification_id, user_id)
         SELECT n.id, $1
         FROM notifications n
         WHERE n.target_role IN ('admin', 'all')
           AND (n.user_id IS NULL OR n.user_id = $1)
         ON CONFLICT (notification_id, user_id) DO NOTHING`,
        [userId]
      );
    } else {
      await query(
        `INSERT INTO notification_reads (notification_id, user_id)
         SELECT n.id, $1
         FROM notifications n
         WHERE n.target_role IN ('user', 'all')
           AND (
             (n.type = 'booking' AND n.user_id = $1)
             OR (n.type = 'recommendation' AND (n.user_id IS NULL OR n.user_id = $1))
           )
         ON CONFLICT (notification_id, user_id) DO NOTHING`,
        [userId]
      );
    }

    res.json({ ok: true });
  } catch (error) {
    console.error('[Notifications Read-All]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal menandai semua notifikasi.' });
  }
});

router.patch('/notifications/:id/read', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const existingRes = await query<DbNotificationRow>(
      'SELECT * FROM notifications WHERE id = $1 LIMIT 1',
      [req.params.id]
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      res.status(404).json({ error: 'Notifikasi tidak ditemukan.' });
      return;
    }

    const isAdmin = req.authUser!.role === 'admin';
    const userId = req.authUser!.sub;

    const hasAccess = isAdmin
      ? (existing.target_role === 'admin' || existing.target_role === 'all') &&
        (!existing.user_id || existing.user_id === userId)
      : (existing.target_role === 'user' || existing.target_role === 'all') &&
        ((existing.type === 'booking' && existing.user_id === userId) ||
          (existing.type === 'recommendation' && (!existing.user_id || existing.user_id === userId)));

    if (!hasAccess) {
      res.status(403).json({ error: 'Anda tidak memiliki izin mengakses notifikasi ini.' });
      return;
    }

    await query(
      `INSERT INTO notification_reads (notification_id, user_id)
       VALUES ($1, $2)
       ON CONFLICT (notification_id, user_id) DO NOTHING`,
      [existing.id, userId]
    );

    res.json({
      notification: {
        ...mapNotificationRow(existing),
        isRead: true,
      },
    });
  } catch (error) {
    console.error('[Notifications Read :id]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal memperbarui status notifikasi.' });
  }
});

// -------------------- ADMIN: USERS & SEED RESET --------------------
router.get('/users', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const result = await query<DbUserRow>('SELECT * FROM users ORDER BY created_at ASC');
    res.json({ users: result.rows.map(mapUserRow) });
  } catch (error) {
    console.error('[Users Admin GET]', error);
    res.status(500).json({ error: 'Gagal memuat daftar pengguna.' });
  }
});

router.post('/admin/reset-seed', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    await withTransaction(async (client) => {
      await client.query('DELETE FROM bookings');
      await client.query('DELETE FROM notifications');
      await client.query('DELETE FROM reviews');
      await client.query('DELETE FROM places');
      await client.query('DELETE FROM categories');
    });

    await seedDatabaseIfEmpty();
    res.json({ ok: true });
  } catch (error) {
    console.error('[Admin Reset Seed]', error);
    res.status(500).json({ error: 'Gagal mengatur ulang data sampel di database.' });
  }
});

export default router;
