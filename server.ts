import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createApp } from './server/app.ts';
import {
  extractDbErrorInfo,
  getDatabaseDiagnostics,
  getPool,
  isDatabaseConfigured,
} from './server/db.ts';
import { ensureDatabaseReady } from './server/migrate.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = createApp();

  const isApiRequest = (req: express.Request): boolean =>
    req.path === '/api' || req.path.startsWith('/api/');

  const rootDir = import.meta.dirname;

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use((req, res, next) => {
      if (isApiRequest(req)) {
        return next();
      }
      return vite.middlewares(req, res, next);
    });

    app.get('*', async (req, res, next) => {
      if (isApiRequest(req)) {
        return next();
      }
      try {
        const indexPath = path.resolve(rootDir, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).setHeader('Content-Type', 'text/html').end(html);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(rootDir, 'dist');
    const staticMiddleware = express.static(distDir);

    app.use((req, res, next) => {
      if (isApiRequest(req)) {
        return next();
      }
      return staticMiddleware(req, res, next);
    });

    app.get('*', (req, res, next) => {
      if (isApiRequest(req)) {
        return next();
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[JAVERA Server] Running on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`
    );
    const diag = getDatabaseDiagnostics();
    if (isDatabaseConfigured()) {
      console.log(
        `[JAVERA DB] process.env.DATABASE_URL detected (scheme=${diag.scheme}, neon=${diag.isNeonHost}, pooler=${diag.isPoolerHost}). Testing SELECT 1...`
      );
      getPool()
        .query('SELECT 1 AS ok')
        .then(() => ensureDatabaseReady())
        .then(() => console.log('[JAVERA DB] SELECT 1 ok; Neon PostgreSQL schema & seed ready.'))
        .catch((err) => {
          const info = extractDbErrorInfo(err);
          console.error(
            '[JAVERA DB] Initial connection warning:',
            info.pgCode || 'NO_PG_CODE',
            info.safeReason
          );
        });
    } else {
      console.log('[JAVERA DB] process.env.DATABASE_URL is empty in server runtime.');
    }
  });
}

startServer().catch((err) => {
  console.error('[JAVERA Server] Fatal startup error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
