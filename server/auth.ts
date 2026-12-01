import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { isDatabaseConfigured, normalizeDatabaseUrl, query } from './db.ts';

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  exp: number;
}

export interface AuthRequest extends Request {
  authUser?: SessionPayload;
  authSource?: 'bearer' | 'cookie';
}

export const SESSION_COOKIE_NAME = 'javera_session';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 hari
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

declare global {
  var _javeraEphemeralAuthSecret: string | undefined;
}

export const validateAuthConfig = (): void => {
  // Uses process.env.AUTH_SECRET if configured, or in-memory random fallback.
};

const getSigningSecret = (): string => {
  const configuredSecret = process.env.AUTH_SECRET?.trim() || '';
  if (configuredSecret) {
    return configuredSecret;
  }

  const normalizedDbUrl = normalizeDatabaseUrl(process.env.DATABASE_URL);
  if (normalizedDbUrl) {
    return crypto
      .createHmac('sha256', 'javera-session-signing-v1')
      .update(normalizedDbUrl)
      .digest('hex');
  }

  if (!globalThis._javeraEphemeralAuthSecret) {
    globalThis._javeraEphemeralAuthSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis._javeraEphemeralAuthSecret;
};

export const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
};

export const isScryptHash = (storedHash: string): boolean => {
  const parts = storedHash.split(':');
  return (
    parts.length === 2 &&
    /^[0-9a-f]{32}$/i.test(parts[0]) &&
    /^[0-9a-f]{128}$/i.test(parts[1])
  );
};

export const verifyPassword = (password: string, storedHash: string): boolean => {
  if (!storedHash) return false;

  if (isScryptHash(storedHash)) {
    const [salt, originalHex] = storedHash.split(':');
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, 'hex');
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  }

  // Allow matching a manually entered non-bcrypt/non-scrypt value from SQL console
  // (e.g. direct SQL UPDATE users SET password_hash = '...' ), never bcrypt placeholders
  if (!storedHash.startsWith('$2')) {
    const candidateDigest = crypto.createHash('sha256').update(password).digest();
    const expectedDigest = crypto.createHash('sha256').update(storedHash).digest();
    return crypto.timingSafeEqual(candidateDigest, expectedDigest);
  }

  return false;
};

const signBase64Url = (input: string): string => {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(input)
    .digest('base64url');
};

export const createSessionToken = (user: {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}): string => {
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signBase64Url(encodedPayload);
  return `${encodedPayload}.${signature}`;
};

export const verifySessionToken = (token: string): SessionPayload | null => {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  let expectedSignature: string;
  try {
    expectedSignature = signBase64Url(encodedPayload);
  } catch {
    return null;
  }

  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!parsed.sub || !parsed.email || !parsed.role || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const parseCookies = (cookieHeader?: string): Record<string, string> => {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
};

const isHttpsRequest = (req: Request): boolean => {
  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  return Boolean(req.secure || forwardedProto === 'https');
};

export const setSessionCookie = (req: Request, res: Response, token: string): void => {
  const isHttps = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${TOKEN_TTL_SECONDS}`,
  ];
  if (isHttps) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
};

export const clearSessionCookie = (req: Request, res: Response): void => {
  const isHttps = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'Max-Age=0',
  ];
  if (isHttps) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
};

const extractTokenFromRequest = (
  req: Request
): { token: string; source: 'bearer' | 'cookie' } | null => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return { token, source: 'bearer' };
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME]?.trim();
  if (cookieToken) {
    return { token: cookieToken, source: 'cookie' };
  }
  return null;
};

const isMutationMethod = (method: string): boolean =>
  ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase());

const verifyCookieCsrf = (req: Request): boolean => {
  const rawHost = req.get('x-forwarded-host') || req.get('host') || '';
  const host = rawHost.split(',')[0].trim();
  const origin = req.get('origin')?.trim().replace(/\/+$/, '');

  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost && host && originHost === host) return true;
    } catch {
      return false;
    }
    return false;
  }

  const xrw = req.get('x-requested-with');
  if (xrw === 'XMLHttpRequest') return true;

  const referer = req.get('referer')?.trim();
  if (referer && host) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  const secFetchSite = req.get('sec-fetch-site')?.toLowerCase();
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  return true;
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const extracted = extractTokenFromRequest(req);
  if (extracted) {
    const verified = verifySessionToken(extracted.token);
    if (verified) {
      req.authUser = verified;
      req.authSource = extracted.source;
      if (isDatabaseConfigured()) {
        try {
          const live = await query<{ role: 'user' | 'admin'; name: string; email: string }>(
            'SELECT role, name, email FROM users WHERE id = $1 LIMIT 1',
            [verified.sub]
          );
          if (live.rows[0]) {
            req.authUser.role = live.rows[0].role;
            req.authUser.name = live.rows[0].name;
            req.authUser.email = live.rows[0].email;
          }
        } catch {
          // Keep token payload if DB check fails transiently
        }
      }
    }
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const extracted = extractTokenFromRequest(req);
  if (!extracted) {
    res.status(401).json({ error: 'Autentikasi diperlukan. Silakan masuk terlebih dahulu.' });
    return;
  }

  if (extracted.source === 'cookie' && isMutationMethod(req.method) && !verifyCookieCsrf(req)) {
    res.status(403).json({
      error: 'Permintaan ditolak oleh pemeriksaan keamanan origin sesi.',
      code: 'CSRF_ORIGIN_MISMATCH',
    });
    return;
  }

  const verified = verifySessionToken(extracted.token);
  if (!verified) {
    res.status(401).json({ error: 'Sesi login tidak valid atau telah kedaluwarsa.' });
    return;
  }

  if (isDatabaseConfigured()) {
    try {
      const live = await query<{ role: 'user' | 'admin'; name: string; email: string }>(
        'SELECT role, name, email FROM users WHERE id = $1 LIMIT 1',
        [verified.sub]
      );
      if (live.rows.length === 0) {
        res.status(401).json({ error: 'Akun tidak ditemukan. Silakan masuk ulang.' });
        return;
      }
      verified.role = live.rows[0].role;
      verified.name = live.rows[0].name;
      verified.email = live.rows[0].email;
    } catch {
      // Allow downstream handler to report DB error if needed
    }
  }

  req.authUser = verified;
  req.authSource = extracted.source;
  next();
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  void requireAuth(req, res, () => {
    if (!req.authUser || req.authUser.role !== 'admin') {
      res.status(403).json({ error: 'Akses ditolak. Khusus administrator.' });
      return;
    }
    next();
  });
};

