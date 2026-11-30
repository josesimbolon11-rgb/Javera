import { Router } from 'express';
import { isDatabaseConfigured, query, withTransaction } from '../db.ts';
import { ensureDatabaseReady } from '../migrate.ts';
import { optionalAuth, requireAdmin } from '../auth.ts';
import type { AuthRequest } from '../auth.ts';
import { publishRealtimeEvent } from '../events.ts';
import { placeCreateSchema, placeUpdateSchema } from '../validation.ts';
import { mapPlaceRow } from '../mappers.ts';
import type { DbPlaceRow } from '../mappers.ts';

const router = Router();

const requireDb = async (): Promise<boolean> => {
  if (!isDatabaseConfigured()) return false;
  await ensureDatabaseReady();
  return true;
};

// GET /api/places - public list with optional parameterized filters
router.get('/', optionalAuth, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({
        error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
        code: 'DB_NOT_CONFIGURED',
      });
      return;
    }

    const conditions: string[] = [];
    const params: unknown[] = [];

    const isAdmin = req.authUser?.role === 'admin';
    if (!isAdmin) {
      conditions.push(`publication_status != 'draft'`);
    }

    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    if (category && category !== 'all') {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    const region = typeof req.query.region === 'string' ? req.query.region.trim() : '';
    if (region && region !== 'Semua Wilayah') {
      params.push(region);
      conditions.push(`region = $${params.length}`);
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(`(name ILIKE $${idx} OR address ILIKE $${idx} OR description ILIKE $${idx})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `SELECT * FROM places ${whereClause} ORDER BY created_at DESC, rating DESC`;
    const result = await query<DbPlaceRow>(sql, params);

    res.json({ places: result.rows.map(mapPlaceRow) });
  } catch (error) {
    console.error('[Places GET]', error);
    res.status(500).json({ error: 'Gagal memuat daftar tempat dari database.' });
  }
});

// GET /api/places/:id
router.get('/:id', optionalAuth, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const result = await query<DbPlaceRow>('SELECT * FROM places WHERE id = $1 LIMIT 1', [
      req.params.id,
    ]);
    const row = result.rows[0];
    if (!row || (row.publication_status === 'draft' && req.authUser?.role !== 'admin')) {
      res.status(404).json({ error: 'Tempat tidak ditemukan.' });
      return;
    }

    res.json({ place: mapPlaceRow(row) });
  } catch (error) {
    console.error('[Places GET :id]', error);
    res.status(500).json({ error: 'Gagal memuat detail tempat.' });
  }
});

// POST /api/places - Admin only
router.post('/', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const parsed = placeCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Data tempat tidak valid.',
      });
      return;
    }

    const data = parsed.data;
    const catCheck = await query<{ id: string }>('SELECT id FROM categories WHERE id = $1 LIMIT 1', [
      data.category,
    ]);
    if (catCheck.rows.length === 0) {
      res.status(400).json({ error: 'Kategori tempat tidak ditemukan di database.' });
      return;
    }

    const id = `plc-${Date.now()}`;
    const slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const today = new Date().toISOString().split('T')[0];

    const inserted = await query<DbPlaceRow>(
      `INSERT INTO places (
         id, name, slug, category, sub_category, region, address, transit_guide,
         lat, lng, rating, review_count, price_category, price_label, operating_hours,
         description, highlights, tips, facilities, image_url, gallery,
         is_featured, is_popular, publication_status, maps_url, booking_config,
         created_at, updated_at
       )
       VALUES (
         $1, $2, $3, $4, $5, $6, $7, $8,
         $9, $10, 5.0, 0, $11, $12, $13::jsonb,
         $14, $15::jsonb, $16, $17::jsonb, $18, $19::jsonb,
         $20, $21, $22, $23, $24::jsonb,
         $25, $25
       )
       RETURNING *`,
      [
        id,
        data.name,
        slug || id,
        data.category,
        data.subCategory || null,
        data.region,
        data.address,
        data.transitGuide,
        data.coordinates[0],
        data.coordinates[1],
        data.priceCategory,
        data.priceLabel,
        JSON.stringify(data.operatingHours),
        data.description,
        JSON.stringify(data.highlights),
        data.tips,
        JSON.stringify(data.facilities),
        data.imageUrl,
        JSON.stringify(data.gallery.length > 0 ? data.gallery : [data.imageUrl]),
        Boolean(data.isFeatured),
        Boolean(data.isPopular),
        data.publicationStatus,
        data.mapsUrl || null,
        data.bookingConfig ? JSON.stringify(data.bookingConfig) : null,
        today,
      ]
    );

    const createdPlace = mapPlaceRow(inserted.rows[0]);
    publishRealtimeEvent({
      type: 'place:created',
      scope: 'all',
      payload: { placeId: createdPlace.id, name: createdPlace.name },
    });
    res.status(201).json({ place: createdPlace });
  } catch (error) {
    console.error('[Places POST]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal menambahkan tempat baru.' });
  }
});

// PUT /api/places/:id - Admin only
router.put('/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const parsed = placeUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Data pembaruan tempat tidak valid.',
      });
      return;
    }

    const existingRes = await query<DbPlaceRow>('SELECT * FROM places WHERE id = $1 LIMIT 1', [
      req.params.id,
    ]);
    const existing = existingRes.rows[0];
    if (!existing) {
      res.status(404).json({ error: 'Tempat tidak ditemukan.' });
      return;
    }

    const data = parsed.data;
    if (data.category) {
      const catCheck = await query<{ id: string }>(
        'SELECT id FROM categories WHERE id = $1 LIMIT 1',
        [data.category]
      );
      if (catCheck.rows.length === 0) {
        res.status(400).json({ error: 'Kategori tempat tidak ditemukan di database.' });
        return;
      }
    }

    const updatedName = data.name ?? existing.name;
    const updatedSlug = data.name
      ? data.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '')
      : existing.slug;
    const today = new Date().toISOString().split('T')[0];

    const updated = await query<DbPlaceRow>(
      `UPDATE places
       SET name = $1,
           slug = $2,
           category = $3,
           sub_category = $4,
           region = $5,
           address = $6,
           transit_guide = $7,
           lat = $8,
           lng = $9,
           price_category = $10,
           price_label = $11,
           operating_hours = $12::jsonb,
           description = $13,
           highlights = $14::jsonb,
           tips = $15,
           facilities = $16::jsonb,
           image_url = $17,
           gallery = $18::jsonb,
           is_featured = $19,
           is_popular = $20,
           publication_status = $21,
           maps_url = $22,
           booking_config = $23::jsonb,
           updated_at = $24
       WHERE id = $25
       RETURNING *`,
      [
        updatedName,
        updatedSlug,
        data.category ?? existing.category,
        data.subCategory !== undefined ? data.subCategory : existing.sub_category,
        data.region ?? existing.region,
        data.address ?? existing.address,
        data.transitGuide ?? existing.transit_guide,
        data.coordinates ? data.coordinates[0] : existing.lat,
        data.coordinates ? data.coordinates[1] : existing.lng,
        data.priceCategory ?? existing.price_category,
        data.priceLabel ?? existing.price_label,
        JSON.stringify(data.operatingHours ?? existing.operating_hours),
        data.description ?? existing.description,
        JSON.stringify(data.highlights ?? existing.highlights),
        data.tips ?? existing.tips,
        JSON.stringify(data.facilities ?? existing.facilities),
        data.imageUrl ?? existing.image_url,
        JSON.stringify(data.gallery ?? existing.gallery),
        data.isFeatured !== undefined ? data.isFeatured : existing.is_featured,
        data.isPopular !== undefined ? data.isPopular : existing.is_popular,
        data.publicationStatus ?? existing.publication_status,
        data.mapsUrl !== undefined ? data.mapsUrl : existing.maps_url,
        data.bookingConfig !== undefined
          ? data.bookingConfig
            ? JSON.stringify(data.bookingConfig)
            : null
          : existing.booking_config
          ? JSON.stringify(existing.booking_config)
          : null,
        today,
        req.params.id,
      ]
    );

    const updatedPlace = mapPlaceRow(updated.rows[0]);
    publishRealtimeEvent({
      type: 'place:updated',
      scope: 'all',
      payload: { placeId: updatedPlace.id, name: updatedPlace.name },
    });
    res.json({ place: updatedPlace });
  } catch (error) {
    console.error('[Places PUT]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal mengubah data tempat.' });
  }
});

// DELETE /api/places/:id - Admin only
router.delete('/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const deleted = await withTransaction(async (client) => {
      await client.query('DELETE FROM reviews WHERE place_id = $1', [req.params.id]);
      const result = await client.query<DbPlaceRow>(
        'DELETE FROM places WHERE id = $1 RETURNING *',
        [req.params.id]
      );
      return result.rows[0];
    });

    if (!deleted) {
      res.status(404).json({ error: 'Tempat tidak ditemukan.' });
      return;
    }

    publishRealtimeEvent({
      type: 'place:deleted',
      scope: 'all',
      payload: { placeId: deleted.id },
    });
    res.json({ deletedId: deleted.id });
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
        error:
          'Tempat memiliki riwayat booking sehingga tidak dapat dihapus. Ubah status publikasi menjadi Draft.',
      });
      return;
    }
    console.error('[Places DELETE]', error instanceof Error ? error.message : error);
    res.status(500).json({ error: 'Gagal menghapus tempat.' });
  }
});

export default router;
