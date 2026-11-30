import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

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
const MIN_PROD_SECRET_LENGTH = 16;

declare global {
  var _javeraEphemeralAuthSecret: string | undefined;
}

export const isAuthSecretConfigured = (): boolean => {
  return (process.env.AUTH_SECRET?.trim() || '').length >= MIN_PROD_SECRET_LENGTH;
};

export const validateAuthConfig = (): void => {
  const isProd = process.env.NODE_ENV === 'production';
  const configuredSecret = process.env.AUTH_SECRET?.trim() || '';

  if (isProd && !configuredSecret) {
    console.warn(
      '[JAVERA Auth] AUTH_SECRET belum dikonfigurasi pada environment production; menggunakan secret acak in-memory sementara. Atur AUTH_SECRET (>= 16 karakter) agar sesi login bertahan lintas restart/serverless.'
    );
  } else if (isProd && configuredSecret.length < MIN_PROD_SECRET_LENGTH) {
    console.warn(
      `[JAVERA Auth] AUTH_SECRET kurang dari ${MIN_PROD_SECRET_LENGTH} karakter; sangat disarankan memakai minimal ${MIN_PROD_SECRET_LENGTH} karakter pada production.`
    );
  }
};

const getSigningSecret = (): string => {
  const configuredSecret = process.env.AUTH_SECRET?.trim() || '';
  if (configuredSecret) {
    return configuredSecret;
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

export const verifyPassword = (password: string, storedHash: string): boolean => {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
};

export const verifyEnvPasscode = (candidate: string, envPasscode: string): boolean => {
  const candidateHash = crypto.createHash('sha256').update(candidate).digest();
  const expectedHash = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(candidateHash, expectedHash);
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
  const allowedEnvOrigins = [process.env.FRONTEND_ORIGIN, process.env.CORS_ORIGINS]
    .filter((v): v is string => Boolean(v && v.trim()))
    .join(',')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost && host && originHost === host) return true;
      if (allowedEnvOrigins.includes(origin)) return true;
    } catch {
      return false;
    }
    return false;
  }

  // Non-browser or same-origin callers with explicit X-Requested-With header
  const xrw = req.get('x-requested-with');
  if (xrw === 'XMLHttpRequest') return true;

  // Same-origin Referer fallback when Origin header omitted
  const referer = req.get('referer')?.trim();
  if (referer && host) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  // Allow direct API clients only if not cross-site; otherwise block browser CSRF without Origin/XRW
  const secFetchSite = req.get('sec-fetch-site')?.toLowerCase();
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  return true;
};

export const optionalAuth = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  const extracted = extractTokenFromRequest(req);
  if (extracted) {
    const verified = verifySessionToken(extracted.token);
    if (verified) {
      req.authUser = verified;
      req.authSource = extracted.source;
    }
  }
  next();
};

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction): void => {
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

  req.authUser = verified;
  req.authSource = extracted.source;
  next();
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  requireAuth(req, res, () => {
    if (!req.authUser || req.authUser.role !== 'admin') {
      res.status(403).json({ error: 'Akses ditolak. Khusus administrator admin@javera.id.' });
      return;
    }
    next();
  });
};
