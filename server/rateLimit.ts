import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { isDatabaseConfigured, query } from './db.ts';
import { ensureDatabaseReady } from './migrate.ts';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

interface RateLimiterOptions {
  scope: string;
  windowMs: number;
  maxPerIp: number;
  maxPerIdentity?: number;
  identityExtractor?: (req: Request) => string | null;
  message: string;
}

const hashKeySegment = (value: string): string =>
  crypto.createHash('sha256').update(value).digest('hex').slice(0, 24);

export const createRateLimiter = (options: RateLimiterOptions) => {
  const ipBuckets = new Map<string, RateLimitBucket>();
  const identityBuckets = new Map<string, RateLimitBucket>();

  // Periodic stale bucket cleanup for in-memory fallback (every 5 minutes, unref'd)
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of ipBuckets.entries()) {
      if (now >= bucket.resetAt) ipBuckets.delete(key);
    }
    for (const [key, bucket] of identityBuckets.entries()) {
      if (now >= bucket.resetAt) identityBuckets.delete(key);
    }
  }, 5 * 60 * 1000);
  cleanupTimer.unref?.();

  const consumeMemory = (
    store: Map<string, RateLimitBucket>,
    key: string,
    limit: number,
    now: number
  ): { allowed: boolean; retryAfterSeconds: number } => {
    const existing = store.get(key);
    if (!existing || now >= existing.resetAt) {
      store.set(key, { count: 1, resetAt: now + options.windowMs });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (existing.count >= limit) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      return { allowed: false, retryAfterSeconds };
    }

    existing.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  };

  const consumeSharedDb = async (
    bucketKey: string,
    limit: number,
    now: number
  ): Promise<{ allowed: boolean; retryAfterSeconds: number }> => {
    await ensureDatabaseReady();
    const nextResetAt = new Date(now + options.windowMs);

    const res = await query<{ count: number; reset_at: Date | string }>(
      `INSERT INTO auth_rate_limits (bucket_key, count, reset_at)
       VALUES ($1, 1, $2::timestamptz)
       ON CONFLICT (bucket_key) DO UPDATE
         SET count = CASE
               WHEN auth_rate_limits.reset_at <= NOW() THEN 1
               ELSE auth_rate_limits.count + 1
             END,
             reset_at = CASE
               WHEN auth_rate_limits.reset_at <= NOW() THEN $2::timestamptz
               ELSE auth_rate_limits.reset_at
             END
       RETURNING count, reset_at`,
      [bucketKey, nextResetAt.toISOString()]
    );

    const row = res.rows[0];
    if (!row) return { allowed: true, retryAfterSeconds: 0 };

    if (Number(row.count) > limit) {
      const resetMs = new Date(row.reset_at).getTime();
      const retryAfterSeconds = Math.max(1, Math.ceil((resetMs - Date.now()) / 1000));
      return { allowed: false, retryAfterSeconds };
    }

    return { allowed: true, retryAfterSeconds: 0 };
  };

  const checkLimit = async (
    memoryStore: Map<string, RateLimitBucket>,
    bucketKey: string,
    limit: number,
    now: number
  ): Promise<{ allowed: boolean; retryAfterSeconds: number }> => {
    if (isDatabaseConfigured()) {
      try {
        return await consumeSharedDb(bucketKey, limit, now);
      } catch {
        // Fallback cleanly to memory if DB temporarily unavailable
      }
    }
    return consumeMemory(memoryStore, bucketKey, limit, now);
  };

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const now = Date.now();
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const ipBucketKey = `${options.scope}:ip:${hashKeySegment(clientIp)}`;

    const ipCheck = await checkLimit(ipBuckets, ipBucketKey, options.maxPerIp, now);
    if (!ipCheck.allowed) {
      res.setHeader('Retry-After', String(ipCheck.retryAfterSeconds));
      res.status(429).json({
        error: options.message,
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfterSeconds: ipCheck.retryAfterSeconds,
      });
      return;
    }

    if (options.maxPerIdentity && options.identityExtractor) {
      const identity = options.identityExtractor(req);
      if (identity) {
        const idBucketKey = `${options.scope}:id:${hashKeySegment(`${clientIp}:${identity}`)}`;
        const idCheck = await checkLimit(
          identityBuckets,
          idBucketKey,
          options.maxPerIdentity,
          now
        );
        if (!idCheck.allowed) {
          res.setHeader('Retry-After', String(idCheck.retryAfterSeconds));
          res.status(429).json({
            error: options.message,
            code: 'RATE_LIMIT_EXCEEDED',
            retryAfterSeconds: idCheck.retryAfterSeconds,
          });
          return;
        }
      }
    }

    next();
  };
};

export const loginRateLimiter = createRateLimiter({
  scope: 'login',
  windowMs: 15 * 60 * 1000,
  maxPerIp: 20,
  maxPerIdentity: 8,
  identityExtractor: (req) => {
    const body = req.body as Record<string, unknown> | undefined;
    const raw =
      typeof body?.identifier === 'string'
        ? body.identifier
        : typeof body?.email === 'string'
        ? body.email
        : '';
    const clean = raw.trim().toLowerCase();
    return clean || null;
  },
  message: 'Terlalu banyak percobaan login. Silakan tunggu beberapa menit sebelum mencoba lagi.',
});

export const adminSetupRateLimiter = createRateLimiter({
  scope: 'admin_setup',
  windowMs: 15 * 60 * 1000,
  maxPerIp: 5,
  message: 'Terlalu banyak percobaan setup admin. Akses dibatasi sementara.',
});

export const registerRateLimiter = createRateLimiter({
  scope: 'register',
  windowMs: 15 * 60 * 1000,
  maxPerIp: 20,
  message: 'Terlalu banyak percobaan pendaftaran akun. Silakan tunggu beberapa menit.',
});
