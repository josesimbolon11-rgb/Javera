import crypto from 'node:crypto';
import { getPool, isDatabaseConfigured } from './db.ts';
import { seedDatabaseIfEmpty } from './seed.ts';
import { hashPassword } from './auth.ts';

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    username TEXT,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    occupation TEXT,
    phone TEXT,
    favorites JSONB NOT NULL DEFAULT '[]'::jsonb,
    history JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username_lower ON users (LOWER(username)) WHERE username IS NOT NULL AND username != ''`,
  `CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS auth_rate_limits (
    bucket_key TEXT PRIMARY KEY,
    count INTEGER NOT NULL DEFAULT 1,
    reset_at TIMESTAMPTZ NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_auth_rate_limits_reset_at ON auth_rate_limits (reset_at)`,
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    description TEXT NOT NULL,
    badge_color TEXT NOT NULL,
    accent_color TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS places (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    category TEXT NOT NULL,
    sub_category TEXT,
    region TEXT NOT NULL,
    address TEXT NOT NULL,
    transit_guide TEXT NOT NULL DEFAULT '',
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    rating DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    review_count INTEGER NOT NULL DEFAULT 0,
    price_category TEXT NOT NULL DEFAULT 'gratis',
    price_label TEXT NOT NULL DEFAULT 'Fasilitas Terbuka / Gratis',
    operating_hours JSONB NOT NULL,
    description TEXT NOT NULL,
    highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
    tips TEXT NOT NULL DEFAULT '',
    facilities JSONB NOT NULL DEFAULT '[]'::jsonb,
    image_url TEXT NOT NULL,
    gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    publication_status TEXT NOT NULL DEFAULT 'published',
    maps_url TEXT,
    booking_config JSONB,
    created_at TEXT NOT NULL,
    updated_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_places_category ON places (category)`,
  `CREATE INDEX IF NOT EXISTS idx_places_region ON places (region)`,
  `CREATE INDEX IF NOT EXISTS idx_places_publication_status ON places (publication_status)`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    place_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    user_avatar TEXT,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    visit_type TEXT,
    helpful_count INTEGER NOT NULL DEFAULT 0,
    date TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_reviews_place_id ON reviews (place_id)`,
  `CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews (user_id)`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    booking_code TEXT NOT NULL UNIQUE,
    place_id TEXT NOT NULL,
    place_name TEXT NOT NULL,
    place_image_url TEXT NOT NULL,
    place_category TEXT NOT NULL,
    place_region TEXT NOT NULL,
    place_address TEXT NOT NULL,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    user_email TEXT NOT NULL,
    user_phone TEXT NOT NULL,
    user_age INTEGER,
    user_gender TEXT,
    origin_region TEXT,
    distance_km DOUBLE PRECISION,
    distance_fee INTEGER NOT NULL DEFAULT 0,
    is_far_location BOOLEAN NOT NULL DEFAULT FALSE,
    payment_method TEXT,
    payment_provider TEXT,
    booking_reason TEXT,
    visit_date TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    visitor_count INTEGER NOT NULL CHECK (visitor_count >= 1),
    selected_service TEXT NOT NULL,
    notes TEXT,
    price_per_person INTEGER NOT NULL DEFAULT 0,
    total_price INTEGER NOT NULL DEFAULT 0,
    is_free BOOLEAN NOT NULL DEFAULT TRUE,
    cancellation_policy TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'belum_dibooking',
    status_history JSONB NOT NULL DEFAULT '[]'::jsonb,
    admin_notes TEXT,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings (user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_place_id ON bookings (place_id)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_visit_date ON bookings (visit_date)`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    time_label TEXT NOT NULL,
    type TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    target_role TEXT NOT NULL DEFAULT 'all',
    link_tab TEXT,
    link_place_id TEXT,
    link_booking_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `ALTER TABLE notifications ADD COLUMN IF NOT EXISTS user_id TEXT`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_target_role ON notifications (target_role)`,
  `CREATE TABLE IF NOT EXISTS notification_reads (
    notification_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (notification_id, user_id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_notification_reads_user_id ON notification_reads (user_id)`,
];

const POST_SEED_MIGRATION_STATEMENTS = [
  // Backfill booking notification user_id from booking owner when missing
  `UPDATE notifications n
   SET user_id = b.user_id
   FROM bookings b
   WHERE n.link_booking_id = b.id
     AND n.target_role = 'user'
     AND n.type = 'booking'
     AND n.user_id IS NULL`,

  // Preserve per-user read state for existing user-scoped notifications in notification_reads
  `INSERT INTO notification_reads (notification_id, user_id)
   SELECT n.id, n.user_id
   FROM notifications n
   INNER JOIN users u ON u.id = n.user_id
   WHERE n.user_id IS NOT NULL
     AND n.is_read = TRUE
   ON CONFLICT (notification_id, user_id) DO NOTHING`,

  // Nullify dangling nullable notification references (never deletes notification rows)
  `UPDATE notifications n
   SET user_id = NULL
   WHERE n.user_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = n.user_id)`,

  `UPDATE notifications n
   SET link_place_id = NULL
   WHERE n.link_place_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM places p WHERE p.id = n.link_place_id)`,

  `UPDATE notifications n
   SET link_booking_id = NULL
   WHERE n.link_booking_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM bookings b WHERE b.id = n.link_booking_id)`,

  // Clean notification_reads entries that would violate FK if any
  `DELETE FROM notification_reads nr
   WHERE NOT EXISTS (SELECT 1 FROM notifications n WHERE n.id = nr.notification_id)
      OR NOT EXISTS (SELECT 1 FROM users u WHERE u.id = nr.user_id)`,

  // Check constraints (idempotent)
  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_places_publication_status') THEN
       ALTER TABLE places
         ADD CONSTRAINT chk_places_publication_status
         CHECK (publication_status IN ('published', 'draft'));
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_notifications_target_role') THEN
       ALTER TABLE notifications
         ADD CONSTRAINT chk_notifications_target_role
         CHECK (target_role IN ('admin', 'user', 'all'));
     END IF;
   END $$`,

  // Foreign key constraints (idempotent)
  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_places_category') THEN
       ALTER TABLE places
         ADD CONSTRAINT fk_places_category
         FOREIGN KEY (category) REFERENCES categories(id)
         ON UPDATE CASCADE ON DELETE RESTRICT;
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_reviews_place_id') THEN
       ALTER TABLE reviews
         ADD CONSTRAINT fk_reviews_place_id
         FOREIGN KEY (place_id) REFERENCES places(id)
         ON UPDATE CASCADE ON DELETE CASCADE;
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_reviews_user_id') THEN
       ALTER TABLE reviews
         ADD CONSTRAINT fk_reviews_user_id
         FOREIGN KEY (user_id) REFERENCES users(id)
         ON UPDATE CASCADE ON DELETE CASCADE;
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_bookings_place_id') THEN
       ALTER TABLE bookings
         ADD CONSTRAINT fk_bookings_place_id
         FOREIGN KEY (place_id) REFERENCES places(id)
         ON UPDATE CASCADE ON DELETE RESTRICT;
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_bookings_user_id') THEN
       ALTER TABLE bookings
         ADD CONSTRAINT fk_bookings_user_id
         FOREIGN KEY (user_id) REFERENCES users(id)
         ON UPDATE CASCADE ON DELETE RESTRICT;
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_notifications_user_id') THEN
       ALTER TABLE notifications
         ADD CONSTRAINT fk_notifications_user_id
         FOREIGN KEY (user_id) REFERENCES users(id)
         ON UPDATE CASCADE ON DELETE CASCADE;
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_notifications_link_place_id') THEN
       ALTER TABLE notifications
         ADD CONSTRAINT fk_notifications_link_place_id
         FOREIGN KEY (link_place_id) REFERENCES places(id)
         ON UPDATE CASCADE ON DELETE SET NULL;
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_notifications_link_booking_id') THEN
       ALTER TABLE notifications
         ADD CONSTRAINT fk_notifications_link_booking_id
         FOREIGN KEY (link_booking_id) REFERENCES bookings(id)
         ON UPDATE CASCADE ON DELETE CASCADE;
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_notification_reads_notification') THEN
       ALTER TABLE notification_reads
         ADD CONSTRAINT fk_notification_reads_notification
         FOREIGN KEY (notification_id) REFERENCES notifications(id)
         ON UPDATE CASCADE ON DELETE CASCADE;
     END IF;
   END $$`,

  `DO $$
   BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_notification_reads_user') THEN
       ALTER TABLE notification_reads
         ADD CONSTRAINT fk_notification_reads_user
         FOREIGN KEY (user_id) REFERENCES users(id)
         ON UPDATE CASCADE ON DELETE CASCADE;
     END IF;
   END $$`,
];

const reconcileMissingUsersBeforeForeignKeys = async (): Promise<void> => {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Materialize missing user rows referenced by existing bookings/reviews without deleting any production record
    const missingFromBookings = await client.query<{
      user_id: string;
      user_name: string;
      user_email: string;
    }>(
      `SELECT DISTINCT ON (b.user_id) b.user_id, b.user_name, b.user_email
       FROM bookings b
       LEFT JOIN users u ON u.id = b.user_id
       WHERE u.id IS NULL
       ORDER BY b.user_id, b.created_at ASC`
    );

    for (const row of missingFromBookings.rows) {
      const emailTaken = await client.query<{ id: string }>(
        'SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
        [row.user_email]
      );
      const safeEmail =
        emailTaken.rows.length > 0
          ? `${row.user_id}@community.javera.local`
          : row.user_email.toLowerCase();
      const pwHash = hashPassword(crypto.randomBytes(32).toString('hex'));

      await client.query(
        `INSERT INTO users (id, name, email, password_hash, role, occupation, favorites, history)
         VALUES ($1, $2, $3, $4, 'user', 'Masyarakat Umum', '[]'::jsonb, '[]'::jsonb)
         ON CONFLICT (id) DO NOTHING`,
        [row.user_id, row.user_name || 'Pengguna Javera', safeEmail, pwHash]
      );
    }

    const missingFromReviews = await client.query<{
      user_id: string;
      user_name: string;
    }>(
      `SELECT DISTINCT ON (r.user_id) r.user_id, r.user_name
       FROM reviews r
       LEFT JOIN users u ON u.id = r.user_id
       WHERE u.id IS NULL
       ORDER BY r.user_id, r.created_at ASC`
    );

    for (const row of missingFromReviews.rows) {
      const pwHash = hashPassword(crypto.randomBytes(32).toString('hex'));
      await client.query(
        `INSERT INTO users (id, name, email, password_hash, role, occupation, favorites, history)
         VALUES ($1, $2, $3, $4, 'user', 'Masyarakat Umum', '[]'::jsonb, '[]'::jsonb)
         ON CONFLICT (id) DO NOTHING`,
        [row.user_id, row.user_name || 'Pengguna Javera', `${row.user_id}@community.javera.local`, pwHash]
      );
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
};

let initPromise: Promise<void> | null = null;

export const ensureDatabaseReady = async (): Promise<void> => {
  if (!isDatabaseConfigured()) {
    throw new Error('DATABASE_URL belum dikonfigurasi.');
  }

  if (!initPromise) {
    initPromise = (async () => {
      const pool = getPool();
      for (const stmt of SCHEMA_STATEMENTS) {
        await pool.query(stmt);
      }
      await seedDatabaseIfEmpty();
      await reconcileMissingUsersBeforeForeignKeys();
      for (const stmt of POST_SEED_MIGRATION_STATEMENTS) {
        await pool.query(stmt);
      }
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }

  await initPromise;
};
