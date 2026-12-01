import { INITIAL_PLACES, CATEGORIES, INITIAL_REVIEWS, INITIAL_USERS, INITIAL_BOOKINGS } from '../src/data/mockData.ts';
import { getPool } from './db.ts';
import { hashPassword } from './auth.ts';
import crypto from 'node:crypto';

export const seedDatabaseIfEmpty = async (): Promise<void> => {
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Categories
    const catCount = await client.query<{ count: string }>('SELECT COUNT(*) AS count FROM categories');
    if (Number(catCount.rows[0]?.count || 0) === 0) {
      for (let i = 0; i < CATEGORIES.length; i += 1) {
        const cat = CATEGORIES[i];
        await client.query(
          `INSERT INTO categories (id, name, icon, description, badge_color, accent_color, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (id) DO NOTHING`,
          [cat.id, cat.name, cat.icon, cat.description, cat.badgeColor, cat.accentColor, i]
        );
      }
    }

    // 2. Places (180 Jakarta public spaces)
    const placesCount = await client.query<{ count: string }>('SELECT COUNT(*) AS count FROM places');
    if (Number(placesCount.rows[0]?.count || 0) === 0) {
      for (const p of INITIAL_PLACES) {
        await client.query(
          `INSERT INTO places (
             id, name, slug, category, sub_category, region, address, transit_guide,
             lat, lng, rating, review_count, price_category, price_label, operating_hours,
             description, highlights, tips, facilities, image_url, gallery,
             is_featured, is_popular, publication_status, maps_url, booking_config,
             created_at, updated_at
           )
           VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8,
             $9, $10, $11, $12, $13, $14, $15::jsonb,
             $16, $17::jsonb, $18, $19::jsonb, $20, $21::jsonb,
             $22, $23, $24, $25, $26::jsonb,
             $27, $28
           )
           ON CONFLICT (id) DO NOTHING`,
          [
            p.id,
            p.name,
            p.slug,
            p.category,
            p.subCategory || null,
            p.region,
            p.address,
            p.transitGuide,
            p.coordinates[0],
            p.coordinates[1],
            p.rating,
            p.reviewCount,
            p.priceCategory,
            p.priceLabel,
            JSON.stringify(p.operatingHours),
            p.description,
            JSON.stringify(p.highlights),
            p.tips,
            JSON.stringify(p.facilities),
            p.imageUrl,
            JSON.stringify(p.gallery),
            Boolean(p.isFeatured),
            Boolean(p.isPopular),
            p.publicationStatus || 'published',
            p.mapsUrl || null,
            p.bookingConfig ? JSON.stringify(p.bookingConfig) : null,
            p.createdAt,
            p.updatedAt || null,
          ]
        );
      }
    }

    // 3. Users (only inserted on empty DB; admin starts unclaimed so owner sets password via inline setup or SQL)
    const usersCount = await client.query<{ count: string }>('SELECT COUNT(*) AS count FROM users');
    if (Number(usersCount.rows[0]?.count || 0) === 0) {
      for (const u of INITIAL_USERS) {
        const pwHash =
          u.role === 'admin'
            ? ''
            : hashPassword(crypto.randomBytes(32).toString('hex'));
        const username = u.role === 'admin' ? 'admin' : null;
        await client.query(
          `INSERT INTO users (id, name, email, username, password_hash, role, occupation, phone, favorites, history, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11::timestamptz)
           ON CONFLICT (id) DO NOTHING`,
          [
            u.id,
            u.name,
            u.email.toLowerCase(),
            username,
            pwHash,
            u.role,
            u.occupation || null,
            u.phone || null,
            JSON.stringify(u.favorites || []),
            JSON.stringify(u.history || []),
            u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
          ]
        );
      }
    }

    // 4. Reviews
    const reviewsCount = await client.query<{ count: string }>('SELECT COUNT(*) AS count FROM reviews');
    if (Number(reviewsCount.rows[0]?.count || 0) === 0) {
      for (const r of INITIAL_REVIEWS) {
        await client.query(
          `INSERT INTO reviews (id, place_id, user_id, user_name, user_avatar, rating, comment, visit_type, helpful_count, date)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING`,
          [
            r.id,
            r.placeId,
            r.userId,
            r.userName,
            r.userAvatar || null,
            r.rating,
            r.comment,
            r.visitType || 'Rekreasi',
            r.helpfulCount,
            r.date,
          ]
        );
      }
    }

    // 5. Bookings (19 initial multi-month records)
    const bookingsCount = await client.query<{ count: string }>('SELECT COUNT(*) AS count FROM bookings');
    if (Number(bookingsCount.rows[0]?.count || 0) === 0) {
      for (const b of INITIAL_BOOKINGS) {
        await client.query(
          `INSERT INTO bookings (
             id, booking_code, place_id, place_name, place_image_url, place_category, place_region, place_address,
             user_id, user_name, user_email, user_phone, user_age, user_gender,
             origin_region, distance_km, distance_fee, is_far_location, payment_method, payment_provider,
             booking_reason, visit_date, time_slot, visitor_count, selected_service, notes,
             price_per_person, total_price, is_free, cancellation_policy, status, status_history,
             admin_notes, rejection_reason, created_at, updated_at
           )
           VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8,
             $9, $10, $11, $12, $13, $14,
             $15, $16, $17, $18, $19, $20,
             $21, $22, $23, $24, $25, $26,
             $27, $28, $29, $30, $31, $32::jsonb,
             $33, $34, $35::timestamptz, $36::timestamptz
           )
           ON CONFLICT (id) DO NOTHING`,
          [
            b.id,
            b.bookingCode,
            b.placeId,
            b.placeName,
            b.placeImageUrl,
            b.placeCategory,
            b.placeRegion,
            b.placeAddress,
            b.userId,
            b.userName,
            b.userEmail,
            b.userPhone,
            b.userAge ?? null,
            b.userGender ?? null,
            b.originRegion ?? null,
            b.distanceKm ?? null,
            b.distanceFee ?? 0,
            Boolean(b.isFarLocation),
            b.paymentMethod ?? (b.isFree ? 'Gratis (Lokasi Dekat)' : 'Transfer Bank'),
            b.paymentProvider ?? null,
            b.bookingReason ?? null,
            b.visitDate,
            b.timeSlot,
            b.visitorCount,
            b.selectedService,
            b.notes ?? null,
            b.pricePerPerson,
            b.totalPrice,
            b.isFree,
            b.cancellationPolicy,
            b.status,
            JSON.stringify(b.statusHistory || []),
            b.adminNotes ?? null,
            b.rejectionReason ?? null,
            b.createdAt,
            b.updatedAt || b.createdAt,
          ]
        );
      }
    }

    // 6. Notifications
    const notifCount = await client.query<{ count: string }>('SELECT COUNT(*) AS count FROM notifications');
    if (Number(notifCount.rows[0]?.count || 0) === 0) {
      const initialNotifications = [
        {
          id: 'notif-user-booking-1',
          userId: 'usr-1',
          title: 'Booking Museum MACAN Disetujui',
          message: 'Reservasi JAV-202610-4C9D di Museum MACAN telah disetujui pengelola JAVERA. E-tiket Anda sudah aktif.',
          timeLabel: '10 mnt lalu',
          type: 'booking',
          isRead: false,
          targetRole: 'user',
          linkTab: null,
          linkPlaceId: null,
          linkBookingId: 'bkg-2',
        },
        {
          id: 'notif-user-1',
          userId: null,
          title: 'Rekomendasi Ruang Terbuka Hijau',
          message: 'Tebet Eco Park membuka fasilitas ramah anak & kanopi Infinity Link Bridge untuk kunjungan akhir pekan.',
          timeLabel: '15 mnt lalu',
          type: 'recommendation',
          isRead: false,
          targetRole: 'user',
          linkTab: null,
          linkPlaceId: 'taman-11',
          linkBookingId: null,
        },
        {
          id: 'notif-user-booking-2',
          userId: 'usr-1',
          title: 'Booking Perpusnas Menunggu Konfirmasi',
          message: 'Formulir reservasi JAV-202610-8A1B ke Perpustakaan Nasional RI sedang dalam antrean konfirmasi admin.',
          timeLabel: '1 jam lalu',
          type: 'booking',
          isRead: true,
          targetRole: 'user',
          linkTab: null,
          linkPlaceId: null,
          linkBookingId: 'bkg-1',
        },
        {
          id: 'notif-user-rec-2',
          userId: null,
          title: 'Rekomendasi Ruang Baca & Riset',
          message: 'Perpustakaan Nasional RI Lt. 21 menyediakan ruang belajar hening ber-AC gratis dengan panorama Monas.',
          timeLabel: '3 jam lalu',
          type: 'recommendation',
          isRead: true,
          targetRole: 'user',
          linkTab: null,
          linkPlaceId: 'perpustakaan-1',
          linkBookingId: null,
        },
        {
          id: 'notif-1',
          userId: null,
          title: 'Ulasan Pengunjung Baru',
          message: '3 ulasan warga baru masuk di Tebet Eco Park & Perpusnas siap untuk dimoderasi.',
          timeLabel: '10 mnt lalu',
          type: 'review',
          isRead: false,
          targetRole: 'admin',
          linkTab: 'reviews',
          linkPlaceId: null,
          linkBookingId: null,
        },
        {
          id: 'notif-2',
          userId: null,
          title: 'Tempat Draf Siap Tinjau',
          message: 'Data tempat publik berstatus Draft internal siap diperiksa dan diterbitkan.',
          timeLabel: '1 jam lalu',
          type: 'place',
          isRead: false,
          targetRole: 'admin',
          linkTab: 'places',
          linkPlaceId: null,
          linkBookingId: null,
        },
        {
          id: 'notif-3',
          userId: null,
          title: 'Sinkronisasi 9 Kategori Selesai',
          message: '180 tempat publik di seluruh 5 wilayah DKI Jakarta terverifikasi dan aktif di peta.',
          timeLabel: '5 jam lalu',
          type: 'system',
          isRead: true,
          targetRole: 'admin',
          linkTab: null,
          linkPlaceId: null,
          linkBookingId: null,
        },
      ];

      for (const n of initialNotifications) {
        await client.query(
          `INSERT INTO notifications (id, user_id, title, message, time_label, type, is_read, target_role, link_tab, link_place_id, link_booking_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (id) DO NOTHING`,
          [
            n.id,
            n.userId,
            n.title,
            n.message,
            n.timeLabel,
            n.type,
            n.isRead,
            n.targetRole,
            n.linkTab,
            n.linkPlaceId,
            n.linkBookingId,
          ]
        );
      }
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
};
