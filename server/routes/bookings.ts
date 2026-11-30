import crypto from 'node:crypto';
import { Router } from 'express';
import { isDatabaseConfigured, query, withTransaction } from '../db.ts';
import { ensureDatabaseReady } from '../migrate.ts';
import { requireAdmin, requireAuth } from '../auth.ts';
import type { AuthRequest } from '../auth.ts';
import { publishRealtimeEvent } from '../events.ts';
import {
  bookingCancelSchema,
  bookingCreateSchema,
  bookingStatusUpdateSchema,
  calculateDistanceKm,
  computeDistanceFee,
  FAR_DISTANCE_THRESHOLD_KM,
  REGION_CENTER_COORDS,
} from '../validation.ts';
import { mapBookingRow } from '../mappers.ts';
import type { DbBookingRow, DbPlaceRow } from '../mappers.ts';
import type { BookingStatus, BookingStatusHistory } from '../../src/types/index.ts';

const router = Router();

const requireDb = async (): Promise<boolean> => {
  if (!isDatabaseConfigured()) return false;
  await ensureDatabaseReady();
  return true;
};

const getJakartaTodayStr = (): string => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
};

const isValidCalendarDate = (dateStr: string): boolean => {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return false;
  const [y, m, d] = parts;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
};

// GET /api/bookings/me - Authenticated user's own bookings (strictly isolated by user_id)
router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({
        error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
        code: 'DB_NOT_CONFIGURED',
      });
      return;
    }

    const result = await query<DbBookingRow>(
      `SELECT * FROM bookings
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.authUser!.sub]
    );

    res.json({ bookings: result.rows.map(mapBookingRow) });
  } catch (error) {
    console.error('[Bookings GET /me]', error);
    res.status(500).json({ error: 'Gagal memuat daftar booking Anda.' });
  }
});

// POST /api/bookings - Create new booking (server-authoritative pricing & distance)
router.post('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({
        error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
        code: 'DB_NOT_CONFIGURED',
      });
      return;
    }

    const parsed = bookingCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Data formulir booking tidak valid.',
      });
      return;
    }

    const input = parsed.data;
    if (!isValidCalendarDate(input.visitDate)) {
      res.status(400).json({ error: 'Tanggal kunjungan bukan tanggal kalender yang valid.' });
      return;
    }

    const todayWibStr = getJakartaTodayStr();
    if (input.visitDate < todayWibStr) {
      res.status(400).json({ error: 'Tanggal kunjungan tidak boleh di masa lalu.' });
      return;
    }

    const placeRes = await query<DbPlaceRow>('SELECT * FROM places WHERE id = $1 LIMIT 1', [
      input.placeId,
    ]);
    const place = placeRes.rows[0];
    if (!place || place.publication_status === 'draft') {
      res.status(404).json({ error: 'Tempat tujuan tidak ditemukan atau belum dipublikasikan.' });
      return;
    }

    const maxCapacity = place.booking_config?.maxCapacityPerSlot ?? 30;
    if (input.visitorCount > maxCapacity) {
      res.status(400).json({
        error: `Jumlah pengunjung melebihi kapasitas maksimum (${maxCapacity} orang per sesi).`,
      });
      return;
    }

    const configuredSlots = place.booking_config?.availableSlots;
    if (Array.isArray(configuredSlots) && configuredSlots.length > 0 && !configuredSlots.includes(input.timeSlot)) {
      res.status(400).json({
        error: 'Sesi jam kunjungan tidak tersedia untuk tempat yang dipilih.',
      });
      return;
    }

    const configuredServices = place.booking_config?.services;
    if (Array.isArray(configuredServices) && configuredServices.length > 0 && !configuredServices.includes(input.selectedService)) {
      res.status(400).json({
        error: 'Jenis layanan yang dipilih tidak tersedia untuk tempat ini.',
      });
      return;
    }

    // Server-authoritative distance & pricing calculation
    const originCoords = REGION_CENTER_COORDS[input.originRegion];
    const distanceKm = calculateDistanceKm(originCoords, [Number(place.lat), Number(place.lng)]);
    const isFarLocation = distanceKm > FAR_DISTANCE_THRESHOLD_KM;
    const distanceFee = computeDistanceFee(distanceKm);
    const pricePerPerson = Number(place.booking_config?.pricePerPerson || 0);
    const totalPrice = pricePerPerson * input.visitorCount + distanceFee;
    const isFree = totalPrice === 0;

    const resolvedPaymentMethod = isFree
      ? 'Gratis (Lokasi Dekat)'
      : input.paymentMethod && input.paymentMethod !== 'Gratis (Lokasi Dekat)'
      ? input.paymentMethod
      : 'QRIS';

    const resolvedProvider = isFree
      ? `Bebas Biaya (${distanceKm} km dari ${input.originRegion})`
      : input.paymentProvider || `${resolvedPaymentMethod} JAVERA`;

    const cancellationPolicy =
      place.booking_config?.cancellationPolicy || 'Pembatalan gratis sebelum sesi dimulai.';

    const nowIso = new Date().toISOString();
    const datePart = input.visitDate.replace(/-/g, '').slice(2);
    const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const bookingCode = `JAV-${datePart}-${suffix}`;
    const bookingId = `bkg-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

    const initialHistory: BookingStatusHistory[] = [
      {
        status: 'belum_dibooking',
        timestamp: nowIso,
        updatedBy: `${input.userName} (Pemesan)`,
        note: 'Permintaan formulir booking berhasil dikirim ke Admin Javera (Status: Belum Dibooking).',
      },
    ];

    const createdBooking = await withTransaction(async (client) => {
      const inserted = await client.query<DbBookingRow>(
        `INSERT INTO bookings (
           id, booking_code, place_id, place_name, place_image_url, place_category, place_region,
           place_address, user_id, user_name, user_email, user_phone, user_age, user_gender,
           origin_region, distance_km, distance_fee, is_far_location, payment_method, payment_provider,
           booking_reason, visit_date, time_slot, visitor_count, selected_service, notes,
           price_per_person, total_price, is_free, cancellation_policy, status, status_history,
           created_at, updated_at
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7,
           $8, $9, $10, $11, $12, $13, $14,
           $15, $16, $17, $18, $19, $20,
           $21, $22, $23, $24, $25, $26,
           $27, $28, $29, $30, 'belum_dibooking', $31::jsonb,
           NOW(), NOW()
         )
         RETURNING *`,
        [
          bookingId,
          bookingCode,
          place.id,
          place.name,
          place.image_url,
          place.category,
          place.region,
          place.address,
          req.authUser!.sub,
          input.userName,
          input.userEmail.toLowerCase(),
          input.userPhone,
          input.userAge,
          input.userGender,
          input.originRegion,
          distanceKm,
          distanceFee,
          isFarLocation,
          resolvedPaymentMethod,
          resolvedProvider,
          input.bookingReason,
          input.visitDate,
          input.timeSlot,
          input.visitorCount,
          input.selectedService,
          input.notes || null,
          pricePerPerson,
          totalPrice,
          isFree,
          cancellationPolicy,
          JSON.stringify(initialHistory),
        ]
      );

      // Admin notification
      await client.query(
        `INSERT INTO notifications (
           id, user_id, title, message, time_label, type, is_read, target_role, link_tab, link_booking_id
         )
         VALUES ($1, NULL, $2, $3, 'Baru saja', 'booking', FALSE, 'admin', 'bookings', $4)`,
        [
          `notif-adm-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          'Permintaan Booking Baru (Belum Dibooking)',
          `${input.userName} (${input.userAge} thn, ${input.userGender}) mengajukan reservasi di ${place.name} (${input.visitorCount} pengunjung) pada ${input.visitDate}. Alasan: ${input.bookingReason}.`,
          bookingId,
        ]
      );

      // User confirmation notification (isolated to booking owner user_id)
      await client.query(
        `INSERT INTO notifications (
           id, user_id, title, message, time_label, type, is_read, target_role, link_booking_id
         )
         VALUES ($1, $2, $3, $4, 'Baru saja', 'booking', FALSE, 'user', $5)`,
        [
          `notif-usr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          req.authUser!.sub,
          `Formulir Booking ${bookingCode} Terkirim`,
          `Permohonan kunjungan ke ${place.name} (${input.visitDate}) berhasil disimpan ke database dan menunggu konfirmasi Admin Javera.`,
          bookingId,
        ]
      );

      return mapBookingRow(inserted.rows[0]);
    });

    // Real-time SSE notifications to admin & booking owner
    publishRealtimeEvent({
      type: 'booking:created',
      scope: 'user',
      targetUserId: req.authUser!.sub,
      payload: { bookingId: createdBooking.id, bookingCode: createdBooking.bookingCode },
    });
    publishRealtimeEvent({
      type: 'notification:new',
      scope: 'user',
      targetUserId: req.authUser!.sub,
      payload: { bookingId: createdBooking.id },
    });

    res.status(201).json({ booking: createdBooking });
  } catch (error) {
    console.error('[Bookings POST]', error);
    res.status(500).json({ error: 'Gagal menyimpan permohonan booking ke database.' });
  }
});

// PATCH /api/bookings/:id/cancel - Owner or Admin can cancel
router.patch('/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const parsed = bookingCancelSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: 'Alasan pembatalan tidak valid.' });
      return;
    }

    const existingRes = await query<DbBookingRow>('SELECT * FROM bookings WHERE id = $1 LIMIT 1', [
      req.params.id,
    ]);
    const existing = existingRes.rows[0];
    if (!existing) {
      res.status(404).json({ error: 'Data booking tidak ditemukan.' });
      return;
    }

    const isOwner = existing.user_id === req.authUser!.sub;
    const isAdmin = req.authUser!.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403).json({ error: 'Anda tidak memiliki izin membatalkan booking ini.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const prevHistory = Array.isArray(existing.status_history) ? existing.status_history : [];
    const nextHistory: BookingStatusHistory[] = [
      ...prevHistory,
      {
        status: 'dibatalkan',
        timestamp: nowIso,
        updatedBy: `${req.authUser!.name} (${isAdmin ? 'Admin' : 'Pemesan'})`,
        note: parsed.data.reason || 'Booking dibatalkan oleh pengguna.',
      },
    ];

    const updatedBooking = await withTransaction(async (client) => {
      const updated = await client.query<DbBookingRow>(
        `UPDATE bookings
         SET status = 'dibatalkan',
             status_history = $1::jsonb,
             updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [JSON.stringify(nextHistory), existing.id]
      );

      await client.query(
        `INSERT INTO notifications (
           id, user_id, title, message, time_label, type, is_read, target_role, link_tab, link_booking_id
         )
         VALUES ($1, NULL, $2, $3, 'Baru saja', 'booking', FALSE, 'admin', 'bookings', $4)`,
        [
          `notif-adm-can-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          `Booking ${existing.booking_code} Dibatalkan`,
          `Reservasi ${existing.booking_code} di ${existing.place_name} oleh ${existing.user_name} dibatalkan.`,
          existing.id,
        ]
      );

      return mapBookingRow(updated.rows[0]);
    });

    publishRealtimeEvent({
      type: 'booking:updated',
      scope: 'user',
      targetUserId: existing.user_id,
      payload: { bookingId: updatedBooking.id, status: updatedBooking.status },
    });
    publishRealtimeEvent({
      type: 'notification:new',
      scope: 'user',
      targetUserId: existing.user_id,
      payload: { bookingId: updatedBooking.id },
    });

    res.json({ booking: updatedBooking });
  } catch (error) {
    console.error('[Bookings PATCH :id/cancel]', error);
    res.status(500).json({ error: 'Gagal membatalkan booking.' });
  }
});

// GET /api/bookings/admin/all - Admin lists all bookings
router.get('/admin/all', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const conditions: string[] = [];
    const params: unknown[] = [];

    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    if (status && status !== 'all') {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    const region = typeof req.query.region === 'string' ? req.query.region.trim() : '';
    if (region && region !== 'Semua Wilayah') {
      params.push(region);
      conditions.push(`place_region = $${params.length}`);
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(
        `(booking_code ILIKE $${idx} OR user_name ILIKE $${idx} OR place_name ILIKE $${idx} OR COALESCE(booking_reason, '') ILIKE $${idx})`
      );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query<DbBookingRow>(
      `SELECT * FROM bookings ${whereClause} ORDER BY created_at DESC`,
      params
    );

    res.json({ bookings: result.rows.map(mapBookingRow) });
  } catch (error) {
    console.error('[Bookings Admin GET]', error);
    res.status(500).json({ error: 'Gagal memuat semua data booking admin.' });
  }
});

// PATCH /api/bookings/admin/:id/status - Admin updates booking status
router.patch('/admin/:id/status', requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!(await requireDb())) {
      res.status(503).json({ error: 'Database belum dikonfigurasi.', code: 'DB_NOT_CONFIGURED' });
      return;
    }

    const parsed = bookingStatusUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Data perubahan status tidak valid.',
      });
      return;
    }

    const { status, note, adminNotes, rejectionReason } = parsed.data;
    if (status === 'ditolak' && !rejectionReason?.trim()) {
      res.status(400).json({
        error: 'Alasan penolakan wajib diisi saat menolak booking.',
      });
      return;
    }

    const existingRes = await query<DbBookingRow>('SELECT * FROM bookings WHERE id = $1 LIMIT 1', [
      req.params.id,
    ]);
    const existing = existingRes.rows[0];
    if (!existing) {
      res.status(404).json({ error: 'Data booking tidak ditemukan.' });
      return;
    }

    const defaultNoteMap: Partial<Record<BookingStatus, string>> = {
      sudah_dibooking:
        'Permintaan booking telah disetujui resmi oleh Admin (Sudah Dibooking). E-Tiket aktif.',
      dikonfirmasi:
        'Permintaan booking telah disetujui resmi oleh Admin (Sudah Dibooking). E-Tiket aktif.',
      sedang_diproses:
        'Admin sedang memverifikasi ketersediaan jadwal, kuota tempat, dan data pemesan.',
      belum_dibooking: 'Status booking berada dalam antrean formulir masuk (Belum Dibooking).',
      menunggu_konfirmasi: 'Status booking berada dalam antrean formulir masuk (Belum Dibooking).',
      ditolak: rejectionReason || 'Permintaan booking tidak dapat diterima oleh pengelola.',
      selesai: 'Kunjungan telah selesai dilaksanakan.',
      dibatalkan: 'Booking dibatalkan oleh pengelola.',
    };

    const nowIso = new Date().toISOString();
    const prevHistory = Array.isArray(existing.status_history) ? existing.status_history : [];
    const nextHistory: BookingStatusHistory[] = [
      ...prevHistory,
      {
        status,
        timestamp: nowIso,
        updatedBy: `${req.authUser!.name} (Admin Javera)`,
        note: note || defaultNoteMap[status] || `Status pemesanan diperbarui menjadi ${status}.`,
      },
    ];

    const statusTitles: Record<string, string> = {
      belum_dibooking: 'Formulir Masuk (Belum Dibooking)',
      sedang_diproses: 'Booking Sedang Diproses Admin',
      sudah_dibooking: 'Booking Disetujui (Sudah Dibooking)!',
      menunggu_konfirmasi: 'Formulir Masuk (Belum Dibooking)',
      dikonfirmasi: 'Booking Disetujui (Sudah Dibooking)!',
      ditolak: 'Permintaan Booking Ditolak',
      dibatalkan: 'Booking Dibatalkan',
      selesai: 'Kunjungan Telah Selesai',
    };

    const statusReadable: Record<string, string> = {
      belum_dibooking: 'Belum Dibooking (Dalam Antrean Admin)',
      sedang_diproses: 'Sedang Diproses oleh Admin',
      sudah_dibooking: 'Sudah Dibooking (Disetujui Admin)',
      menunggu_konfirmasi: 'Belum Dibooking',
      dikonfirmasi: 'Sudah Dibooking',
      ditolak: 'Ditolak',
      dibatalkan: 'Dibatalkan',
      selesai: 'Selesai',
    };

    const updatedBooking = await withTransaction(async (client) => {
      const updated = await client.query<DbBookingRow>(
        `UPDATE bookings
         SET status = $1,
             admin_notes = COALESCE($2, admin_notes),
             rejection_reason = COALESCE($3, rejection_reason),
             status_history = $4::jsonb,
             updated_at = NOW()
         WHERE id = $5
         RETURNING *`,
        [
          status,
          adminNotes !== undefined ? adminNotes : null,
          rejectionReason !== undefined ? rejectionReason : null,
          JSON.stringify(nextHistory),
          existing.id,
        ]
      );

      await client.query(
        `INSERT INTO notifications (
           id, user_id, title, message, time_label, type, is_read, target_role, link_booking_id
         )
         VALUES ($1, $2, $3, $4, 'Baru saja', 'booking', FALSE, 'user', $5)`,
        [
          `notif-usr-upd-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          existing.user_id,
          statusTitles[status] || 'Update Status Booking',
          `Booking ${existing.booking_code} di ${existing.place_name} kini berstatus: ${
            statusReadable[status] || status
          }.${rejectionReason ? ` Alasan: ${rejectionReason}` : ''}`,
          existing.id,
        ]
      );

      return mapBookingRow(updated.rows[0]);
    });

    publishRealtimeEvent({
      type: 'booking:updated',
      scope: 'user',
      targetUserId: existing.user_id,
      payload: { bookingId: updatedBooking.id, status: updatedBooking.status },
    });
    publishRealtimeEvent({
      type: 'notification:new',
      scope: 'user',
      targetUserId: existing.user_id,
      payload: { bookingId: updatedBooking.id },
    });

    res.json({ booking: updatedBooking });
  } catch (error) {
    console.error('[Bookings Admin PATCH status]', error);
    res.status(500).json({ error: 'Gagal memperbarui status booking.' });
  }
});

export default router;
