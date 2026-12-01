import { Router } from 'express';
import { z } from 'zod';
import {
  extractDbErrorInfo,
  isDatabaseConfigured as defaultIsDatabaseConfigured,
  query as defaultQuery,
  withTransaction as defaultWithTransaction,
} from '../db.ts';
import { ensureDatabaseReady as defaultEnsureDatabaseReady } from '../migrate.ts';
import {
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  isScryptHash,
  requireAuth,
  setSessionCookie,
  verifyPassword,
} from '../auth.ts';
import type { AuthRequest } from '../auth.ts';
import { adminSetupRateLimiter, loginRateLimiter, registerRateLimiter } from '../rateLimit.ts';
import {
  adminSetupSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
} from '../validation.ts';
import { mapUserRow } from '../mappers.ts';
import type { DbUserRow } from '../mappers.ts';

export interface AuthRouterDeps {
  isDatabaseConfigured: typeof defaultIsDatabaseConfigured;
  query: typeof defaultQuery;
  withTransaction: typeof defaultWithTransaction;
  ensureDatabaseReady: typeof defaultEnsureDatabaseReady;
}

export const createAuthRouter = (deps: AuthRouterDeps) => {
  const router = Router();

  const requireDb = async (): Promise<boolean> => {
    if (!deps.isDatabaseConfigured()) return false;
    await deps.ensureDatabaseReady();
    return true;
  };

  router.get('/admin-status', async (_req, res) => {
    const databaseConfigured = deps.isDatabaseConfigured();
    if (!databaseConfigured) {
      res.json({
        adminClaimed: false,
        needsSetup: false,
        databaseConfigured: false,
        databaseConnected: false,
      });
      return;
    }

    try {
      await deps.ensureDatabaseReady();
      const result = await deps.query<{ password_hash: string }>(
        `SELECT password_hash FROM users WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1`
      );
      const adminRow = result.rows[0];
      const hasPassword = Boolean(adminRow && adminRow.password_hash && adminRow.password_hash.trim().length > 0);

      res.json({
        adminClaimed: hasPassword,
        needsSetup: Boolean(adminRow && !hasPassword),
        databaseConfigured: true,
        databaseConnected: true,
      });
    } catch (error) {
      const info = extractDbErrorInfo(error);
      console.error('[Auth Admin Status]', info.pgCode || '', info.safeReason);
      res.json({
        adminClaimed: false,
        needsSetup: false,
        databaseConfigured: true,
        databaseConnected: false,
        pgCode: info.pgCode,
      });
    }
  });

  // One-time inline claim ONLY if an admin row exists in SQL with an empty password_hash
  router.post('/admin-setup', adminSetupRateLimiter, async (req, res) => {
    try {
      const parsed = adminSetupSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Input kata sandi admin tidak valid.',
        });
        return;
      }

      if (!(await requireDb())) {
        res.status(503).json({
          error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }

      const pwHash = hashPassword(parsed.data.password);
      const identifierLower = (parsed.data.identifier || '').trim().toLowerCase();

      const claimedAdminRow = await deps.withTransaction(async (client) => {
        const target = identifierLower
          ? await client.query<DbUserRow>(
              `SELECT * FROM users
               WHERE role = 'admin'
                 AND (LOWER(email) = $1 OR LOWER(COALESCE(username, '')) = $1 OR LOWER(name) = $1)
               LIMIT 1`,
              [identifierLower]
            )
          : await client.query<DbUserRow>(
              `SELECT * FROM users WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1`
            );

        const adminRow = target.rows[0];
        if (!adminRow) {
          throw new Error('ADMIN_ACCOUNT_MISSING');
        }

        if (adminRow.password_hash && adminRow.password_hash.trim().length > 0) {
          return null;
        }

        const updated = await client.query<DbUserRow>(
          `UPDATE users
           SET password_hash = $1
           WHERE id = $2 AND (password_hash IS NULL OR password_hash = '')
           RETURNING *`,
          [pwHash, adminRow.id]
        );

        return updated.rows[0] || null;
      });

      if (!claimedAdminRow) {
        res.status(409).json({
          error: 'Kata sandi admin sudah diatur di database. Silakan masuk melalui formulir login.',
          code: 'ADMIN_ALREADY_CLAIMED',
        });
        return;
      }

      const user = mapUserRow(claimedAdminRow);
      const token = createSessionToken(user);
      setSessionCookie(req, res, token);
      res.status(201).json({ user, token });
    } catch (error) {
      console.error('[Auth Admin Setup]', error instanceof Error ? error.message : error);
      res.status(500).json({ error: 'Gagal menyimpan kata sandi admin.' });
    }
  });

  router.post('/login', loginRateLimiter, async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Input login tidak valid.',
        });
        return;
      }

      if (!(await requireDb())) {
        res.status(503).json({
          error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }

      const identifier = (parsed.data.identifier || parsed.data.email || '').trim().toLowerCase();
      const password = parsed.data.password;

      const userRes = await deps.query<DbUserRow>(
        `SELECT * FROM users
         WHERE LOWER(email) = $1
            OR LOWER(COALESCE(username, '')) = $1
            OR LOWER(name) = $1
         ORDER BY
           CASE
             WHEN LOWER(email) = $1 THEN 0
             WHEN LOWER(COALESCE(username, '')) = $1 THEN 1
             ELSE 2
           END,
           created_at ASC
         LIMIT 5`,
        [identifier]
      );

      if (userRes.rows.length === 0) {
        res.status(401).json({ error: 'Username/email atau password salah.' });
        return;
      }

      // If an admin account was freshly seeded without a password_hash, allow inline first-run setup
      const unclaimedAdmin = userRes.rows.find(
        (u) => u.role === 'admin' && (!u.password_hash || u.password_hash.trim() === '')
      );
      if (unclaimedAdmin) {
        res.status(403).json({
          error: 'Kata sandi admin belum diatur. Silakan buat kata sandi baru untuk akun admin.',
          code: 'ADMIN_SETUP_REQUIRED',
        });
        return;
      }

      const matchedUser = userRes.rows.find((u) => verifyPassword(password, u.password_hash || ''));
      if (!matchedUser) {
        res.status(401).json({ error: 'Username/email atau password salah.' });
        return;
      }

      // Upgrade direct SQL-inserted plaintext password_hash to scrypt transparently
      if (!isScryptHash(matchedUser.password_hash)) {
        const upgradedHash = hashPassword(password);
        await deps.query('UPDATE users SET password_hash = $1 WHERE id = $2', [
          upgradedHash,
          matchedUser.id,
        ]);
      }

      const user = mapUserRow(matchedUser);
      const token = createSessionToken(user);
      setSessionCookie(req, res, token);
      res.json({ user, token });
    } catch (error) {
      const info = extractDbErrorInfo(error);
      console.error('[Auth Login]', info.pgCode || '', info.safeReason);
      if (info.pgCode) {
        res.status(503).json({
          error: 'Koneksi ke database Neon sedang bermasalah.',
          code: 'DB_UNAVAILABLE',
          pgCode: info.pgCode,
        });
        return;
      }
      res.status(500).json({ error: 'Terjadi kesalahan saat masuk ke akun.' });
    }
  });

  router.post('/register', registerRateLimiter, async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Data pendaftaran tidak valid.',
        });
        return;
      }

      const emailLower = parsed.data.email.toLowerCase();
      const usernameLower = parsed.data.username ? parsed.data.username.trim().toLowerCase() : null;

      if (!(await requireDb())) {
        res.status(503).json({
          error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }

      const existing = await deps.query<{ id: string }>(
        `SELECT id FROM users
         WHERE LOWER(email) = $1
            OR ($2::text IS NOT NULL AND LOWER(COALESCE(username, '')) = $2)
         LIMIT 1`,
        [emailLower, usernameLower]
      );
      if (existing.rows.length > 0) {
        res.status(409).json({
          error: 'Email atau username sudah terdaftar. Silakan masuk melalui halaman Login.',
        });
        return;
      }

      const newId = `usr-${Date.now()}`;
      const pwHash = hashPassword(parsed.data.password);

      const inserted = await deps.query<DbUserRow>(
        `INSERT INTO users (id, name, email, username, password_hash, role, occupation, favorites, history)
         VALUES ($1, $2, $3, $4, $5, 'user', $6, '[]'::jsonb, '[]'::jsonb)
         RETURNING *`,
        [
          newId,
          parsed.data.name,
          emailLower,
          usernameLower,
          pwHash,
          parsed.data.occupation || 'Masyarakat Umum',
        ]
      );

      const user = mapUserRow(inserted.rows[0]);
      const token = createSessionToken(user);
      setSessionCookie(req, res, token);
      res.status(201).json({ user, token });
    } catch (error) {
      const info = extractDbErrorInfo(error);
      console.error('[Auth Register]', info.pgCode || '', info.safeReason);
      if (info.pgCode) {
        res.status(503).json({
          error: 'Koneksi ke database Neon sedang bermasalah.',
          code: 'DB_UNAVAILABLE',
          pgCode: info.pgCode,
        });
        return;
      }
      res.status(500).json({ error: 'Gagal mendaftarkan akun baru.' });
    }
  });

  router.post('/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  router.post('/change-password', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!(await requireDb())) {
        res.status(503).json({
          error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }

      const parsed = changePasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Data ubah kata sandi tidak valid.',
        });
        return;
      }

      const userRes = await deps.query<DbUserRow>(
        'SELECT * FROM users WHERE id = $1 LIMIT 1',
        [req.authUser!.sub]
      );
      const dbUser = userRes.rows[0];
      if (!dbUser) {
        res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
        return;
      }

      if (!verifyPassword(parsed.data.currentPassword, dbUser.password_hash || '')) {
        res.status(401).json({ error: 'Kata sandi saat ini tidak sesuai.' });
        return;
      }

      const newHash = hashPassword(parsed.data.newPassword);
      await deps.query('UPDATE users SET password_hash = $1 WHERE id = $2', [
        newHash,
        dbUser.id,
      ]);

      res.json({ ok: true, message: 'Kata sandi berhasil diperbarui di database.' });
    } catch (error) {
      console.error('[Auth Change Password]', error instanceof Error ? error.message : error);
      res.status(500).json({ error: 'Gagal memperbarui kata sandi.' });
    }
  });

  router.post('/forgot-password', loginRateLimiter, async (req, res) => {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Format email tidak valid.',
      });
      return;
    }

    res.json({
      ok: true,
      requiresEmailVerification: true,
      message:
        'Demi keamanan akun, pemulihan kata sandi memerlukan verifikasi email resmi. Jika Anda sudah masuk, gunakan menu Ubah Sandi di halaman Profil.',
    });
  });

  router.get('/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!(await requireDb())) {
        res.status(503).json({
          error: 'Database belum dikonfigurasi.',
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }

      const result = await deps.query<DbUserRow>(
        'SELECT * FROM users WHERE id = $1 LIMIT 1',
        [req.authUser!.sub]
      );
      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
        return;
      }
      res.json({ user: mapUserRow(result.rows[0]) });
    } catch (error) {
      console.error('[Auth Me]', error instanceof Error ? error.message : error);
      res.status(500).json({ error: 'Gagal memuat profil pengguna.' });
    }
  });

  router.patch('/favorites', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!(await requireDb())) {
        res.status(503).json({
          error: 'Database belum dikonfigurasi.',
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }

      const bodySchema = z.object({ placeId: z.string().trim().min(1).max(100) });
      const parsed = bodySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'placeId tidak valid.' });
        return;
      }

      const userRes = await deps.query<DbUserRow>(
        'SELECT * FROM users WHERE id = $1 LIMIT 1',
        [req.authUser!.sub]
      );
      const current = userRes.rows[0];
      if (!current) {
        res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
        return;
      }

      const currentFavs = Array.isArray(current.favorites) ? current.favorites : [];
      const exists = currentFavs.includes(parsed.data.placeId);
      const nextFavs = exists
        ? currentFavs.filter((id) => id !== parsed.data.placeId)
        : [...currentFavs, parsed.data.placeId];

      const updated = await deps.query<DbUserRow>(
        'UPDATE users SET favorites = $1::jsonb WHERE id = $2 RETURNING *',
        [JSON.stringify(nextFavs), req.authUser!.sub]
      );

      res.json({ user: mapUserRow(updated.rows[0]), added: !exists });
    } catch (error) {
      console.error('[Auth Favorites]', error instanceof Error ? error.message : error);
      res.status(500).json({ error: 'Gagal memperbarui daftar favorit.' });
    }
  });

  router.patch('/history', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (!(await requireDb())) {
        res.status(503).json({
          error: 'Database belum dikonfigurasi.',
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }

      const bodySchema = z.object({ placeId: z.string().trim().min(1).max(100) });
      const parsed = bodySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'placeId tidak valid.' });
        return;
      }

      const userRes = await deps.query<DbUserRow>(
        'SELECT * FROM users WHERE id = $1 LIMIT 1',
        [req.authUser!.sub]
      );
      const current = userRes.rows[0];
      if (!current) {
        res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
        return;
      }

      const prevHistory = Array.isArray(current.history) ? current.history : [];
      const nextHistory = [
        parsed.data.placeId,
        ...prevHistory.filter((id) => id !== parsed.data.placeId),
      ].slice(0, 15);

      const updated = await deps.query<DbUserRow>(
        'UPDATE users SET history = $1::jsonb WHERE id = $2 RETURNING *',
        [JSON.stringify(nextHistory), req.authUser!.sub]
      );

      res.json({ user: mapUserRow(updated.rows[0]) });
    } catch (error) {
      console.error('[Auth History]', error instanceof Error ? error.message : error);
      res.status(500).json({ error: 'Gagal menyimpan riwayat kunjungan.' });
    }
  });

  return router;
};

export default createAuthRouter({
  isDatabaseConfigured: defaultIsDatabaseConfigured,
  query: defaultQuery,
  withTransaction: defaultWithTransaction,
  ensureDatabaseReady: defaultEnsureDatabaseReady,
});
