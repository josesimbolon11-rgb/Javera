import dotenv from 'dotenv';
import express from 'express';
import {
  extractDbErrorInfo,
  getDatabaseDiagnostics,
  getPool,
  isDatabaseConfigured,
} from './db.ts';
import { ensureDatabaseReady } from './migrate.ts';
import { validateAuthConfig } from './auth.ts';
import authRouter from './routes/auth.ts';
import placesRouter from './routes/places.ts';
import bookingsRouter from './routes/bookings.ts';
import directoryRouter from './routes/directory.ts';

dotenv.config();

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

export const createApp = (): express.Express => {
  validateAuthConfig();

  const app = express();
  const IS_PROD = process.env.NODE_ENV === 'production';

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
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
        res.setHeader(
          'Access-Control-Allow-Headers',
          'Content-Type, Authorization, x-admin-setup-token, X-Requested-With'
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

  // Health & DB connectivity endpoint (runs real SELECT 1 against Neon, never leaks DATABASE_URL or credentials)
  app.get('/api/health', async (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');

    const diagnostics = getDatabaseDiagnostics();
    const databaseConfigured = isDatabaseConfigured();
    if (!databaseConfigured) {
      res.status(503).json({
        status: 'error',
        server: 'running',
        database: 'unavailable',
        ok: false,
        databaseConfigured: false,
        databaseConnected: false,
        stage: 'config',
        diagnostics,
        error: 'Environment variable DATABASE_URL kosong atau belum terbaca di runtime server.',
      });
      return;
    }

    let stage: 'connect_select_1' | 'migrate' | 'query' = 'connect_select_1';
    try {
      const pool = getPool();
      const pingRes = await pool.query<{ ok: number }>('SELECT 1 AS ok');
      const selectOneOk = pingRes.rows[0]?.ok === 1;

      stage = 'migrate';
      await ensureDatabaseReady();

      stage = 'query';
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
      res.status(200).json({
        status: 'ok',
        server: 'running',
        database: 'connected',
        ok: true,
        databaseConfigured: true,
        databaseConnected: true,
        selectOneOk,
        serverTime: nowRes.rows[0]?.server_time ?? null,
        tables: tablesRes.rows.map((r) => r.table_name),
        diagnostics,
      });
    } catch (error) {
      const info = extractDbErrorInfo(error);
      console.error(
        '[Health Check]',
        stage,
        info.pgCode || 'NO_PG_CODE',
        info.routine || '',
        info.safeReason,
        'diagnostics=',
        JSON.stringify(diagnostics)
      );
      const userMessage =
        info.pgCode === '28P01'
          ? `Autentikasi Neon PostgreSQL gagal (kode 28P01): ${info.safeReason}. Pastikan DATABASE_URL di Secrets menggunakan kredensial aktif tanpa karakter/format terpotong.`
          : info.pgCode === '3D000'
          ? `Database tujuan tidak ditemukan (kode 3D000): ${info.safeReason}`
          : `Koneksi ke Neon PostgreSQL gagal pada tahap ${stage}${info.pgCode ? ` (kode ${info.pgCode})` : ''}: ${info.safeReason}`;
      res.status(503).json({
        status: 'error',
        server: 'running',
        database: 'unavailable',
        ok: false,
        databaseConfigured: true,
        databaseConnected: false,
        stage,
        pgCode: info.pgCode,
        routine: info.routine,
        safeReason: info.safeReason,
        diagnostics,
        error: userMessage,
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
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(404).json({
      status: 'error',
      server: 'running',
      error: 'Endpoint API tidak ditemukan.',
    });
  });

  // API JSON error handler (prevents Express HTML error pages on malformed JSON or middleware exceptions)
  app.use(
    '/api',
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const isSyntaxError =
        err instanceof SyntaxError && 'body' in (err as unknown as Record<string, unknown>);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(isSyntaxError ? 400 : status).json({
        status: 'error',
        server: 'running',
        error: isSyntaxError
          ? 'Payload JSON tidak valid.'
          : 'Terjadi kesalahan internal pada server API.',
      });
    }
  );

  return app;
};
