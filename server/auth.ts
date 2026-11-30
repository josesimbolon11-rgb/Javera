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
}

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 hari
const MIN_PROD_SECRET_LENGTH = 16;

let devEphemeralSecret: string | null = null;

export const validateAuthConfig = (): void => {
  const isProd = process.env.NODE_ENV === 'production';
  const configuredSecret = process.env.AUTH_SECRET?.trim() || '';

  if (isProd) {
    if (!configuredSecret) {
      throw new Error(
        'Konfigurasi wajib tidak ditemukan: AUTH_SECRET harus diatur pada environment production.'
      );
    }
    if (configuredSecret.length < MIN_PROD_SECRET_LENGTH) {
      throw new Error(
        `Konfigurasi keamanan gagal: AUTH_SECRET pada production minimal ${MIN_PROD_SECRET_LENGTH} karakter.`
      );
    }
  }
};

const getSigningSecret = (): string => {
  const configuredSecret = process.env.AUTH_SECRET?.trim() || '';
  if (configuredSecret) {
    if (process.env.NODE_ENV === 'production' && configuredSecret.length < MIN_PROD_SECRET_LENGTH) {
      throw new Error('AUTH_SECRET tidak memenuhi panjang minimum production.');
    }
    return configuredSecret;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'AUTH_SECRET tidak tersedia pada environment production. Fallback acak dinonaktifkan.'
    );
  }

  if (!devEphemeralSecret) {
    devEphemeralSecret = crypto.randomBytes(32).toString('hex');
  }
  return devEphemeralSecret;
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

export const optionalAuth = (req: AuthRequest, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const verified = verifySessionToken(token);
    if (verified) {
      req.authUser = verified;
    }
  }
  next();
};

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autentikasi diperlukan. Silakan masuk terlebih dahulu.' });
    return;
  }

  const token = authHeader.slice(7).trim();
  const verified = verifySessionToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Sesi login tidak valid atau telah kedaluwarsa.' });
    return;
  }

  req.authUser = verified;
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
