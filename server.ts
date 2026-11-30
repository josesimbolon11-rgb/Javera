import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { getPool, isDatabaseConfigured } from './server/db.ts';
import { ensureDatabaseReady } from './server/migrate.ts';
import { validateAuthConfig } from './server/auth.ts';
import authRouter from './server/routes/auth.ts';
import placesRouter from './server/routes/places.ts';
import bookingsRouter from './server/routes/bookings.ts';
import directoryRouter from './server/routes/directory.ts';

dotenv.config();

try {
  validateAuthConfig();
} catch (configError) {
  console.error(
    '[JAVERA Security]',
    configError instanceof Error ? configError.message : 'Konfigurasi autentikasi tidak valid.'
  );
  process.exit(1);
}

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const parseAllowedOrigins = (): Set<string> => {
  const raw = [process.env.FRONTEND_ORIGIN, process.env.CORS_ORIGINS]
    .filter((v): v is string => Boolean(v && v.trim()))
    .join(',');
  return new Set(
    raw
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );
};

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const allowedOrigins = parseAllowedOrigins();

  // Security headers (preserve iframe compatibility for preview/embedding)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
    if (IS_PROD && (req.secure || req.get('x-forwarded-proto') === 'https')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Strict origin-checked CORS for separated frontend/backend hosting (never wildcard '*')
  app.use('/api', (req, res, next) => {
    const requestOrigin = req.get('origin')?.trim().replace(/\/+$/, '');
    if (requestOrigin) {
      const rawHost = req.get('x-forwarded-host') || req.get('host') || '';
      const rawProto = req.get('x-forwarded-proto') || req.protocol || 'http';
      const host = rawHost.split(',')[0].trim();
      const proto = rawProto.split(',')[0].trim();
      const selfOrigin = host ? `${proto}://${host}` : '';

      const isAllowed =
        requestOrigin === selfOrigin || allowedOrigins.has(requestOrigin);

      if (isAllowed) {
        res.setHeader('Access-Control-Allow-Origin', requestOrigin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
        res.setHeader(
          'Access-Control-Allow-Headers',
          'Content-Type, Authorization, x-admin-setup-token'
        );
      } else if (req.method === 'OPTIONS') {
        res.status(403).json({ error: 'Origin tidak diizinkan oleh kebijakan CORS.' });
        return;
      }
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  // Health & DB connectivity endpoint (never leaks DATABASE_URL or credentials)
  app.get('/api/health', async (_req, res) => {
    const databaseConfigured = isDatabaseConfigured();
    if (!databaseConfigured) {
      res.json({
        ok: true,
        databaseConfigured: false,
        databaseConnected: false,
      });
      return;
    }

    try {
      await ensureDatabaseReady();
      const pool = getPool();
      const nowRes = await pool.query<{ server_time: Date }>('SELECT NOW() AS server_time');
      const tablesRes = await pool.query<{ table_name: string }>(
        `SELECT table_name
         FROM information_schema.tables
         WHERE table_schema = 'public'
           AND table_name IN (
             'users', 'places', 'categories', 'reviews',
             'bookings', 'notifications', 'notification_reads', 'system_settings'
           )
         ORDER BY table_name`
      );
      res.json({
        ok: true,
        databaseConfigured: true,
        databaseConnected: true,
        serverTime: nowRes.rows[0]?.server_time ?? null,
        tables: tablesRes.rows.map((r) => r.table_name),
      });
    } catch (error) {
      console.error('[Health Check]', error instanceof Error ? error.message : error);
      res.status(503).json({
        ok: false,
        databaseConfigured: true,
        databaseConnected: false,
        error: 'Koneksi ke Neon PostgreSQL gagal. Periksa kembali DATABASE_URL.',
      });
    }
  });

  // API Routers
  app.use('/api/auth', authRouter);
  app.use('/api/places', placesRouter);
  app.use('/api/bookings', bookingsRouter);
  app.use('/api', directoryRouter);

  // API 404 JSON guard
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).setHeader('Content-Type', 'text/html').end(html);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[JAVERA Server] Running on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`
    );
    if (isDatabaseConfigured()) {
      ensureDatabaseReady()
        .then(() => console.log('[JAVERA DB] Neon PostgreSQL schema & seed ready.'))
        .catch((err) =>
          console.error(
            '[JAVERA DB] Initial connection warning:',
            err instanceof Error ? err.message : err
          )
        );
    } else {
      console.log('[JAVERA DB] DATABASE_URL not configured yet; awaiting environment setup.');
    }
  });
}

startServer().catch((err) => {
  console.error('[JAVERA Server] Fatal startup error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
