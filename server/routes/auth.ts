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
  requireAuth,
  setSessionCookie,
  verifyEnvPasscode,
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
    const envConfigured = Boolean(
      process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim()
    );
    const setupTokenConfigured = Boolean(
      process.env.ADMIN_SETUP_TOKEN && process.env.ADMIN_SETUP_TOKEN.trim()
    );
    const databaseConfigured = deps.isDatabaseConfigured();

    if (!databaseConfigured) {
      res.json({
        envConfigured,
        setupTokenConfigured,
        adminClaimed: false,
        setupLocked: !envConfigured && !setupTokenConfigured,
        databaseConfigured: false,
        databaseConnected: false,
      });
      return;
    }

    try {
      await deps.ensureDatabaseReady();
      const result = await deps.query<{ value: string }>(
        'SELECT value FROM system_settings WHERE key = $1',
        ['admin_password_hash']
      );
      const adminClaimed = result.rows.length > 0;

      res.json({
        envConfigured,
        setupTokenConfigured,
        adminClaimed,
        setupLocked: !envConfigured && !setupTokenConfigured && !adminClaimed,
        databaseConfigured: true,
        databaseConnected: true,
      });
    } catch (error) {
      const info = extractDbErrorInfo(error);
      console.error('[Auth Admin Status]', info.pgCode || '', info.safeReason);
      res.json({
        envConfigured,
        setupTokenConfigured,
        adminClaimed: false,
        setupLocked: !envConfigured && !setupTokenConfigured,
        databaseConfigured: true,
        databaseConnected: false,
        pgCode: info.pgCode,
      });
    }
  });

  router.post('/admin-setup', adminSetupRateLimiter, async (req, res) => {
    try {
      const parsed = adminSetupSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Input setup admin tidak valid.',
        });
        return;
      }

      if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim()) {
        res.status(403).json({
          error: 'Passcode admin sudah dikunci melalui environment variable server.',
          code: 'ADMIN_PASSCODE_CONFIGURED',
        });
        return;
      }

      const expectedSetupToken = process.env.ADMIN_SETUP_TOKEN?.trim() || '';
      if (!expectedSetupToken) {
        res.status(403).json({
          error:
            'Endpoint klaim admin dinonaktifkan. Konfigurasikan ADMIN_PASSCODE atau ADMIN_SETUP_TOKEN di Secrets server.',
          code: 'ADMIN_SETUP_LOCKED',
        });
        return;
      }

      const candidateSetupToken =
        req.get('x-admin-setup-token')?.trim() || parsed.data.setupToken?.trim() || '';
      if (!candidateSetupToken || !verifyEnvPasscode(candidateSetupToken, expectedSetupToken)) {
        res.status(403).json({
          error: 'Token setup admin tidak valid atau tidak disertakan.',
          code: 'INVALID_SETUP_TOKEN',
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

      const claimedAdminRow = await deps.withTransaction(async (client) => {
        const insertedSetting = await client.query<{ key: string }>(
          `INSERT INTO system_settings (key, value, updated_at)
           VALUES ($1, $2, NOW())
           ON CONFLICT (key) DO NOTHING
           RETURNING key`,
          ['admin_password_hash', pwHash]
        );

        if (insertedSetting.rows.length === 0) {
          return null;
        }

        const updatedAdmin = await client.query<DbUserRow>(
          `UPDATE users
           SET password_hash = $1
           WHERE LOWER(email) = $2 AND role = 'admin'
           RETURNING *`,
          [pwHash, 'admin@javera.id']
        );

        const row = updatedAdmin.rows[0];
        if (!row) {
          throw new Error('ADMIN_ACCOUNT_MISSING');
        }

        return row;
      });

      if (!claimedAdminRow) {
        res.status(409).json({
          error:
            'Kata sandi admin sudah dibuat sebelumnya. Silakan masuk melalui formulir login.',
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
      res.status(500).json({ error: 'Gagal menyiapkan kata sandi admin.' });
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

      const emailLower = parsed.data.email.toLowerCase();
      const password = parsed.data.password;

      const userRes = await deps.query<DbUserRow>(
        'SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1',
        [emailLower]
      );
      const dbUser = userRes.rows[0];

      if (emailLower === 'admin@javera.id') {
        const envPasscode = process.env.ADMIN_PASSCODE?.trim();
        let authorized = false;

        if (envPasscode) {
          authorized = verifyEnvPasscode(password, envPasscode);
        } else {
          const settingRes = await deps.query<{ value: string }>(
            'SELECT value FROM system_settings WHERE key = $1',
            ['admin_password_hash']
          );
          const claimedHash = settingRes.rows[0]?.value;
          if (!claimedHash) {
            const hasSetupToken = Boolean(process.env.ADMIN_SETUP_TOKEN?.trim());
            res.status(403).json({
              error: hasSetupToken
                ? 'Kata sandi admin belum dibuat. Gunakan ADMIN_SETUP_TOKEN untuk mengklaim akun admin.'
                : 'Akses login admin belum diaktifkan. Silakan atur ADMIN_PASSCODE pada Secrets server.',
              code: hasSetupToken ? 'ADMIN_SETUP_REQUIRED' : 'ADMIN_SETUP_LOCKED',
            });
            return;
          }
          authorized = verifyPassword(password, claimedHash);
        }

        if (!authorized || !dbUser || dbUser.role !== 'admin') {
          res.status(401).json({ error: 'Email atau kata sandi admin salah.' });
          return;
        }

        const user = mapUserRow(dbUser);
        const token = createSessionToken(user);
        setSessionCookie(req, res, token);
        res.json({ user, token });
        return;
      }

      if (!dbUser || !verifyPassword(password, dbUser.password_hash)) {
        res.status(401).json({ error: 'Email atau kata sandi salah.' });
        return;
      }

      const user = mapUserRow(dbUser);
      const token = createSessionToken(user);
      setSessionCookie(req, res, token);
      res.json({ user, token });
    } catch (error) {
      const info = extractDbErrorInfo(error);
      console.error('[Auth Login]', info.pgCode || '', info.safeReason);
      if (info.pgCode) {
        res.status(503).json({ error: 'Koneksi ke database Neon sedang bermasalah.', code: 'DB_UNAVAILABLE', pgCode: info.pgCode });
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
      if (emailLower === 'admin@javera.id') {
        res.status(403).json({
          error: 'Email admin@javera.id dicadangkan untuk pengelola sistem.',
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

      const existing = await deps.query<{ id: string }>(
        'SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1',
        [emailLower]
      );
      if (existing.rows.length > 0) {
        res.status(409).json({
          error: 'Email ini sudah terdaftar. Silakan masuk melalui tab Login.',
        });
        return;
      }

      const newId = `usr-${Date.now()}`;
      const pwHash = hashPassword(parsed.data.password);

      const inserted = await deps.query<DbUserRow>(
        `INSERT INTO users (id, name, email, password_hash, role, occupation, favorites, history)
         VALUES ($1, $2, $3, $4, 'user', $5, '[]'::jsonb, '[]'::jsonb)
         RETURNING *`,
        [newId, parsed.data.name, emailLower, pwHash, parsed.data.occupation || 'Masyarakat Umum']
      );

      const user = mapUserRow(inserted.rows[0]);
      const token = createSessionToken(user);
      setSessionCookie(req, res, token);
      res.status(201).json({ user, token });
    } catch (error) {
      const info = extractDbErrorInfo(error);
      console.error('[Auth Register]', info.pgCode || '', info.safeReason);
      if (info.pgCode) {
        res.status(503).json({ error: 'Koneksi ke database Neon sedang bermasalah.', code: 'DB_UNAVAILABLE', pgCode: info.pgCode });
        return;
      }
      res.status(500).json({ error: 'Gagal mendaftarkan akun baru.' });
    }
  });

  // Citizen-only quick demo session (strictly role = 'user', never grants admin)
  router.post('/demo-user', async (req, res) => {
    try {
      if (!(await requireDb())) {
        res.status(503).json({
          error: 'Neon Database (DATABASE_URL) belum dikonfigurasi.',
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }

      const userRes = await deps.query<DbUserRow>(
        `SELECT * FROM users WHERE role = 'user' ORDER BY created_at ASC LIMIT 1`
      );
      const dbUser = userRes.rows[0];
      if (!dbUser) {
        res.status(404).json({ error: 'Akun demo pengguna tidak ditemukan.' });
        return;
      }

      const user = mapUserRow(dbUser);
      const token = createSessionToken(user);
      setSessionCookie(req, res, token);
      res.json({ user, token });
    } catch (error) {
      console.error('[Auth Demo User]', error instanceof Error ? error.message : error);
      res.status(500).json({ error: 'Gagal memuat sesi pengguna demo.' });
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

      if (
        req.authUser!.email.toLowerCase() === 'admin@javera.id' &&
        process.env.ADMIN_PASSCODE?.trim()
      ) {
        res.status(403).json({
          error: 'Kata sandi admin dikunci melalui ADMIN_PASSCODE pada server Secrets.',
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

      if (!verifyPassword(parsed.data.currentPassword, dbUser.password_hash)) {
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

    // Do not leak account existence or allow unauthenticated password reset without email verification
    res.json({
      ok: true,
      requiresEmailVerification: true,
      message:
        'Demi keamanan akun, reset kata sandi otomatis via email memerlukan layanan SMTP terverifikasi di server. Jika Anda sudah masuk, gunakan menu Ubah Kata Sandi di halaman Profil, atau daftar menggunakan email aktif baru.',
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
