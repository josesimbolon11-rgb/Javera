import crypto from 'node:crypto';
import { Router } from 'express';
import { extractDbErrorInfo, isDatabaseConfigured, query, withTransaction } from '../db.ts';
import { ensureDatabaseReady } from '../migrate.ts';
import { seedDatabaseIfEmpty } from '../seed.ts';
import { requireAdmin, requireAuth } from '../auth.ts';
import type { AuthRequest } from '../auth.ts';
import { publishRealtimeEvent, registerSseClient } from '../events.ts';
import {
  adminNotificationCreateSchema,
  adminUserUpdateSchema,
  categoryCreateSchema,
  categoryUpdateSchema,
  reviewCreateSchema,
} from '../validation.ts';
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

// -------------------- REAL-TIME SSE STREAM --------------------
router.get('/events/stream', requireAuth, (req: AuthRequest, res) => {
  if (process.env.VERCEL) {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.status(200);
    res.write(
      `event: connected\ndata: ${JSON.stringify({
        type: 'connected',
        mode: 'serverless-polling',
        timestamp: new Date().toISOString(),
      })}\n\n`
    );
    res.end();
    return;
  }
  const userId = req.authUser!.sub;
  const role = req.authUser!.role;
  registerSseClient(userId, role, res);
});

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

    const category = mapCategoryRow(inserted.rows[0]);
    publishRealtimeEvent({
      type: 'category:changed',
      scope: 'all',
      payload: { action: 'create', categoryId: category.id },
    });
    res.status(201).json({ category });
  } catch (error) {
    console.error('[Categories POST]', error);
    res.status(500).json({ error: 'Gagal menambahkan kategori.' });
  }
});

router.put('/categories/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const parsed = categoryUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data kategori tidak valid.' });
      return;
    }

    const existingRes = await query<DbCategoryRow>(
      'SELECT * FROM categories WHERE id = $1 LIMIT 1',
      [req.params.id]
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      res.status(404).json({ error: 'Kategori tidak ditemukan.' });
      return;
    }

    const data = parsed.data;
    const updated = await query<DbCategoryRow>(
      `UPDATE categories
       SET name = $1,
           icon = $2,
           description = $3,
           badge_color = $4,
           accent_color = $5
       WHERE id = $6
       RETURNING *`,
      [
        data.name ?? existing.name,
        data.icon ?? existing.icon,
        data.description ?? existing.description,
        data.badgeColor ?? existing.badge_color,
        data.accentColor ?? existing.accent_color,
        req.params.id,
      ]
    );

    const category = mapCategoryRow(updated.rows[0]);
    publishRealtimeEvent({
      type: 'category:changed',
      scope: 'all',
      payload: { action: 'update', categoryId: category.id },
    });
    res.json({ category });
  } catch (error) {
    console.error('[Categories PUT]', error);
    res.status(500).json({ error: 'Gagal memperbarui kategori.' });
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

    publishRealtimeEvent({
      type: 'category:changed',
      scope: 'all',
      payload: { action: 'delete', categoryId: deleted.rows[0].id },
    });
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

    const placeCheck = await query<{ id: string; name: string }>(
      'SELECT id, name FROM places WHERE id = $1 LIMIT 1',
      [placeId]
    );
    if (placeCheck.rows.length === 0) {
      res.status(404).json({ error: 'Tempat tidak ditemukan.' });
      return;
    }

    const todayStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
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

      await client.query(
        `INSERT INTO notifications (
           id, user_id, title, message, time_label, type, is_read, target_role, link_tab, link_place_id
         )
         VALUES ($1, NULL, $2, $3, 'Baru saja', 'review', FALSE, 'admin', 'reviews', $4)`,
        [
          `notif-rev-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          'Ulasan Baru Masuk',
          `${req.authUser!.name} memberi rating ${rating}/5 untuk ${placeCheck.rows[0].name}.`,
          placeId,
        ]
      );

      return {
        review: mapReviewRow(inserted.rows[0]),
        rating: avgRating,
        reviewCount,
      };
    });

    publishRealtimeEvent({
      type: 'review:changed',
      scope: 'all',
      payload: { placeId, rating: result.rating, reviewCount: result.reviewCount },
    });
    publishRealtimeEvent({
      type: 'notification:new',
      scope: 'admin',
      payload: { placeId },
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

    publishRealtimeEvent({
      type: 'review:changed',
      scope: 'all',
      payload: outcome,
    });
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
               OR (n.type != 'booking' AND (n.user_id IS NULL OR n.user_id = $1))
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

router.post('/notifications/admin', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const parsed = adminNotificationCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Data notifikasi tidak valid.',
      });
      return;
    }

    const data = parsed.data;
    const notifId = `notif-adm-bcast-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

    const inserted = await query<DbNotificationRow>(
      `INSERT INTO notifications (
         id, user_id, title, message, time_label, type, is_read, target_role, link_place_id
       )
       VALUES ($1, NULL, $2, $3, 'Baru saja', $4, FALSE, $5, $6)
       RETURNING *`,
      [
        notifId,
        data.title,
        data.message,
        data.type,
        data.targetRole,
        data.linkPlaceId || null,
      ]
    );

    const notification = mapNotificationRow(inserted.rows[0]);
    publishRealtimeEvent({
      type: 'notification:new',
      scope: data.targetRole === 'admin' ? 'admin' : 'all',
      payload: { notificationId: notification.id },
    });

    res.status(201).json({ notification });
  } catch (error) {
    console.error('[Notifications Admin POST]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal mengirim notifikasi.' });
  }
});

router.delete('/notifications/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const deleted = await query<{ id: string }>(
      'DELETE FROM notifications WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (deleted.rows.length === 0) {
      res.status(404).json({ error: 'Notifikasi tidak ditemukan.' });
      return;
    }

    publishRealtimeEvent({
      type: 'notification:new',
      scope: 'all',
      payload: { deletedId: deleted.rows[0].id },
    });
    res.json({ deletedId: deleted.rows[0].id });
  } catch (error) {
    console.error('[Notifications Admin DELETE]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal menghapus notifikasi.' });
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
             OR (n.type != 'booking' AND (n.user_id IS NULL OR n.user_id = $1))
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
          (existing.type !== 'booking' && (!existing.user_id || existing.user_id === userId)));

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

// -------------------- ADMIN: REAL-TIME DB STATS, USERS & SEED RESET --------------------
router.get('/admin/stats', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const [usersCountRes, placesStatsRes, bookingsStatsRes, categoriesCountRes, reviewsCountRes, regionsStatsRes] =
      await Promise.all([
        query<{ total_users: string; citizen_users: string; admin_users: string }>(
          `SELECT
             COUNT(*)::text AS total_users,
             COUNT(*) FILTER (WHERE role = 'user')::text AS citizen_users,
             COUNT(*) FILTER (WHERE role = 'admin')::text AS admin_users
           FROM users`
        ),
        query<{ total_places: string; published_places: string; draft_places: string }>(
          `SELECT
             COUNT(*)::text AS total_places,
             COUNT(*) FILTER (WHERE publication_status != 'draft')::text AS published_places,
             COUNT(*) FILTER (WHERE publication_status = 'draft')::text AS draft_places
           FROM places`
        ),
        query<{
          total_bookings: string;
          pending_bookings: string;
          processing_bookings: string;
          approved_bookings: string;
          rejected_bookings: string;
          cancelled_bookings: string;
          completed_bookings: string;
        }>(
          `SELECT
             COUNT(*)::text AS total_bookings,
             COUNT(*) FILTER (WHERE status IN ('belum_dibooking', 'menunggu_konfirmasi'))::text AS pending_bookings,
             COUNT(*) FILTER (WHERE status = 'sedang_diproses')::text AS processing_bookings,
             COUNT(*) FILTER (WHERE status IN ('sudah_dibooking', 'dikonfirmasi'))::text AS approved_bookings,
             COUNT(*) FILTER (WHERE status = 'ditolak')::text AS rejected_bookings,
             COUNT(*) FILTER (WHERE status = 'dibatalkan')::text AS cancelled_bookings,
             COUNT(*) FILTER (WHERE status = 'selesai')::text AS completed_bookings
           FROM bookings`
        ),
        query<{ total: string }>('SELECT COUNT(*)::text AS total FROM categories'),
        query<{ total: string }>('SELECT COUNT(*)::text AS total FROM reviews'),
        query<{ region: string; total: string }>(
          'SELECT region, COUNT(*)::text AS total FROM places GROUP BY region ORDER BY region ASC'
        ),
      ]);

    const u = usersCountRes.rows[0];
    const p = placesStatsRes.rows[0];
    const b = bookingsStatsRes.rows[0];

    res.json({
      stats: {
        totalUsers: Number(u?.total_users || 0),
        citizenUsers: Number(u?.citizen_users || 0),
        adminUsers: Number(u?.admin_users || 0),
        totalPlaces: Number(p?.total_places || 0),
        publishedPlaces: Number(p?.published_places || 0),
        draftPlaces: Number(p?.draft_places || 0),
        totalBookings: Number(b?.total_bookings || 0),
        pendingBookings: Number(b?.pending_bookings || 0),
        processingBookings: Number(b?.processing_bookings || 0),
        approvedBookings: Number(b?.approved_bookings || 0),
        rejectedBookings: Number(b?.rejected_bookings || 0),
        cancelledBookings: Number(b?.cancelled_bookings || 0),
        completedBookings: Number(b?.completed_bookings || 0),
        totalCategories: Number(categoriesCountRes.rows[0]?.total || 0),
        totalReviews: Number(reviewsCountRes.rows[0]?.total || 0),
        regionBreakdown: regionsStatsRes.rows.map((r) => ({
          region: r.region,
          count: Number(r.total),
        })),
      },
    });
  } catch (error) {
    console.error('[Admin Stats GET]', error);
    res.status(500).json({ error: 'Gagal menghitung statistik admin dari database.' });
  }
});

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

const handleAdminUpdateUser = async (req: AuthRequest, res: import('express').Response) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const targetId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!targetId) {
      res.status(400).json({ error: 'ID pengguna tidak valid.' });
      return;
    }

    const parsed = adminUserUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Data pengguna tidak valid.',
      });
      return;
    }

    const data = parsed.data;
    const normalizedEmail = data.email.trim().toLowerCase();
    const nextOccupation = data.occupation?.trim() || null;
    const nextPhone = data.phone?.trim() || null;

    const outcome = await withTransaction(async (client) => {
      const existingRes = await client.query<DbUserRow>(
        'SELECT * FROM users WHERE id = $1 LIMIT 1',
        [targetId]
      );
      const existing = existingRes.rows[0];
      if (!existing) {
        return { ok: false as const, status: 404, error: 'Pengguna tidak ditemukan.' };
      }

      if (existing.id === req.authUser!.sub && data.role !== 'admin') {
        return {
          ok: false as const,
          status: 400,
          error: 'Anda tidak dapat menurunkan peran akun admin yang sedang digunakan.',
        };
      }

      if (existing.role === 'admin' && data.role !== 'admin') {
        const adminCountRes = await client.query<{ total: number }>(
          `SELECT COUNT(*)::int AS total FROM users WHERE role = 'admin'`
        );
        if (Number(adminCountRes.rows[0]?.total || 0) <= 1) {
          return {
            ok: false as const,
            status: 400,
            error: 'Minimal harus terdapat satu akun Admin aktif di sistem.',
          };
        }
      }

      const duplicateEmailRes = await client.query<{ id: string }>(
        'SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND id <> $2 LIMIT 1',
        [normalizedEmail, targetId]
      );
      if (duplicateEmailRes.rows.length > 0) {
        return {
          ok: false as const,
          status: 409,
          error: 'Email tersebut sudah digunakan oleh akun lain.',
        };
      }

      const updatedRes = await client.query<DbUserRow>(
        `UPDATE users
         SET name = $1,
             email = $2,
             role = $3,
             occupation = $4,
             phone = $5
         WHERE id = $6
         RETURNING *`,
        [data.name.trim(), normalizedEmail, data.role, nextOccupation, nextPhone, targetId]
      );

      return { ok: true as const, user: mapUserRow(updatedRes.rows[0]) };
    });

    if (!outcome.ok) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }

    res.json({ user: outcome.user });
  } catch (error) {
    const info = extractDbErrorInfo(error);
    if (info.pgCode === '23505') {
      res.status(409).json({ error: 'Email tersebut sudah digunakan oleh akun lain.' });
      return;
    }
    console.error('[Users Admin PUT]', info.pgCode || '', info.safeReason);
    res.status(500).json({ error: 'Gagal memperbarui data pengguna.' });
  }
};

router.put('/users/:id', requireAdmin, handleAdminUpdateUser);
router.patch('/users/:id', requireAdmin, handleAdminUpdateUser);

router.delete('/users/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const targetId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!targetId) {
      res.status(400).json({ error: 'ID pengguna tidak valid.' });
      return;
    }

    if (targetId === req.authUser!.sub) {
      res.status(400).json({
        error: 'Anda tidak dapat menghapus akun admin yang sedang digunakan.',
      });
      return;
    }

    const outcome = await withTransaction(async (client) => {
      const existingRes = await client.query<DbUserRow>(
        'SELECT * FROM users WHERE id = $1 LIMIT 1',
        [targetId]
      );
      const existing = existingRes.rows[0];
      if (!existing) {
        return { ok: false as const, status: 404, error: 'Pengguna tidak ditemukan.' };
      }

      if (existing.role === 'admin') {
        const adminCountRes = await client.query<{ total: number }>(
          `SELECT COUNT(*)::int AS total FROM users WHERE role = 'admin'`
        );
        if (Number(adminCountRes.rows[0]?.total || 0) <= 1) {
          return {
            ok: false as const,
            status: 400,
            error: 'Minimal harus terdapat satu akun Admin aktif di sistem.',
          };
        }
      }

      const bookingCountRes = await client.query<{ total: number }>(
        'SELECT COUNT(*)::int AS total FROM bookings WHERE user_id = $1',
        [targetId]
      );
      const bookingCount = Number(bookingCountRes.rows[0]?.total || 0);
      if (bookingCount > 0) {
        return {
          ok: false as const,
          status: 409,
          error: `Pengguna tidak dapat dihapus karena masih memiliki ${bookingCount} data reservasi/booking terkait.`,
        };
      }

      const affectedPlaceRows = await client.query<{ place_id: string }>(
        'SELECT DISTINCT place_id FROM reviews WHERE user_id = $1',
        [targetId]
      );
      const affectedPlaceIds = affectedPlaceRows.rows.map((r) => r.place_id);

      await client.query('DELETE FROM users WHERE id = $1', [targetId]);

      for (const placeId of affectedPlaceIds) {
        const statsRes = await client.query<{ avg_rating: string | null; total: string }>(
          'SELECT ROUND(AVG(rating)::numeric, 1) AS avg_rating, COUNT(*)::text AS total FROM reviews WHERE place_id = $1',
          [placeId]
        );
        const avgRating = Number(statsRes.rows[0]?.avg_rating || 5.0);
        const reviewCount = Number(statsRes.rows[0]?.total || 0);
        await client.query('UPDATE places SET rating = $1, review_count = $2 WHERE id = $3', [
          avgRating,
          reviewCount,
          placeId,
        ]);
      }

      return { ok: true as const, deletedId: targetId, affectedPlaceIds };
    });

    if (!outcome.ok) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }

    if (outcome.affectedPlaceIds.length > 0) {
      publishRealtimeEvent({
        type: 'review:changed',
        scope: 'all',
        payload: { deletedUserId: outcome.deletedId },
      });
    }

    res.json({ deletedId: outcome.deletedId });
  } catch (error) {
    const info = extractDbErrorInfo(error);
    if (info.pgCode === '23503') {
      res.status(409).json({
        error: 'Pengguna tidak dapat dihapus karena masih memiliki data reservasi/booking terkait.',
      });
      return;
    }
    console.error('[Users Admin DELETE]', info.pgCode || '', info.safeReason);
    res.status(500).json({ error: 'Gagal menghapus pengguna dari database.' });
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
