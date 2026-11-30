import { Pool } from 'pg';
import type { PoolClient, QueryResult, QueryResultRow } from 'pg';

declare global {
  var _javeraPgPool: Pool | undefined;
  var _javeraPgConnKey: string | undefined;
}

export const normalizeDatabaseUrl = (raw?: string): string => {
  if (!raw) return '';
  let cleaned = raw.trim();

  // Handle repeated/nested accidental prefixes & quotes (e.g. DATABASE_URL="psql 'postgresql://...'")
  for (let i = 0; i < 4; i += 1) {
    const prev = cleaned;

    if (/^DATABASE_URL\s*=/i.test(cleaned)) {
      cleaned = cleaned.replace(/^DATABASE_URL\s*=\s*/i, '').trim();
    }

    if (/^psql\s+/i.test(cleaned)) {
      cleaned = cleaned.replace(/^psql\s+/i, '').trim();
    }

    if (
      (cleaned.startsWith("'") && cleaned.endsWith("'") && cleaned.length >= 2) ||
      (cleaned.startsWith('"') && cleaned.endsWith('"') && cleaned.length >= 2) ||
      (cleaned.startsWith('`') && cleaned.endsWith('`') && cleaned.length >= 2)
    ) {
      cleaned = cleaned.slice(1, -1).trim();
    }

    // Remove stray line breaks if pasted across wrapped terminal lines
    cleaned = cleaned.replace(/[\r\n]+/g, '').trim();

    if (cleaned === prev) break;
  }

  // Safely strip channel_binding param without re-encoding userinfo credentials
  cleaned = cleaned
    .replace(/([?&])channel_binding=[^&]*&/i, '$1')
    .replace(/([?&])channel_binding=[^&]*$/i, '')
    .replace(/[?&]$/, '');

  return cleaned;
};

export interface DatabaseConfigDiagnostics {
  envVarPresent: boolean;
  rawLength: number;
  normalizedLength: number;
  scheme: 'postgresql' | 'postgres' | 'other' | 'missing';
  hadPrefixOrQuotes: boolean;
  hadChannelBindingParam: boolean;
  hadLineBreaks: boolean;
  parsedAsUrl: boolean;
  hasUser: boolean;
  hasPassword: boolean;
  passwordLength: number;
  passwordHasNonAscii: boolean;
  passwordLooksLikePlaceholder: boolean;
  hasHost: boolean;
  isNeonHost: boolean;
  isPoolerHost: boolean;
  port: string | null;
  hasDatabaseName: boolean;
  queryParamKeys: string[];
  pgEnvOverrides: string[];
}

export const getDatabaseDiagnostics = (): DatabaseConfigDiagnostics => {
  const raw = process.env.DATABASE_URL;
  const trimmed = raw ? raw.trim() : '';
  const envVarPresent = trimmed.length > 0;
  const hadPrefixOrQuotes = Boolean(
    trimmed &&
      (/^(DATABASE_URL\s*=|psql\s+)/i.test(trimmed) ||
        /^['"`]|['"`]$/.test(trimmed))
  );
  const hadChannelBindingParam = /[?&]channel_binding=/i.test(trimmed);
  const normalized = normalizeDatabaseUrl(raw);

  const scheme: DatabaseConfigDiagnostics['scheme'] = /^postgresql:\/\//i.test(normalized)
    ? 'postgresql'
    : /^postgres:\/\//i.test(normalized)
    ? 'postgres'
    : normalized.length > 0
    ? 'other'
    : 'missing';

  let parsedAsUrl = false;
  let hasUser = false;
  let hasPassword = false;
  let passwordLength = 0;
  let passwordHasNonAscii = false;
  let passwordLooksLikePlaceholder = false;
  let hasHost = false;
  let isNeonHost = false;
  let isPoolerHost = false;
  let port: string | null = null;
  let hasDatabaseName = false;
  let queryParamKeys: string[] = [];

  if (normalized) {
    try {
      const u = new URL(normalized);
      const decodedPass = decodeURIComponent(u.password || '');
      parsedAsUrl = true;
      hasUser = Boolean(u.username);
      hasPassword = Boolean(u.password);
      passwordLength = decodedPass.length;
      passwordHasNonAscii = /[^\x20-\x7E]/.test(decodedPass);
      passwordLooksLikePlaceholder = /(\*{3,}|•{2,}|your[_-]?password|changeme|placeholder)/i.test(decodedPass);
      hasHost = Boolean(u.hostname);
      isNeonHost = u.hostname.toLowerCase().includes('neon.tech');
      isPoolerHost = u.hostname.toLowerCase().includes('-pooler');
      port = u.port || '5432(default)';
      hasDatabaseName = u.pathname.replace(/^\/+/, '').length > 0;
      queryParamKeys = Array.from(u.searchParams.keys());
    } catch {
      parsedAsUrl = false;
    }
  }

  const pgEnvOverrides = ['PGHOST', 'PGUSER', 'PGPASSWORD', 'PGDATABASE', 'PGPORT', 'PGSSLMODE'].filter(
    (k) => Boolean(process.env[k] && process.env[k]!.trim())
  );

  return {
    envVarPresent,
    rawLength: raw ? raw.length : 0,
    normalizedLength: normalized.length,
    scheme,
    hadPrefixOrQuotes,
    hadChannelBindingParam,
    hadLineBreaks: Boolean(raw && /[\r\n]/.test(raw)),
    parsedAsUrl,
    hasUser,
    hasPassword,
    passwordLength,
    passwordHasNonAscii,
    passwordLooksLikePlaceholder,
    hasHost,
    isNeonHost,
    isPoolerHost,
    port,
    hasDatabaseName,
    queryParamKeys,
    pgEnvOverrides,
  };
};

export const extractDbErrorInfo = (
  error: unknown
): { pgCode?: string; routine?: string; safeReason: string } => {
  const seen = new Set<unknown>();
  let current: unknown = error;
  let pgCode: string | undefined;
  let routine: string | undefined;
  let rawMessage = 'Unknown database error';

  while (current && typeof current === 'object' && !seen.has(current)) {
    seen.add(current);
    const obj = current as {
      code?: unknown;
      routine?: unknown;
      message?: unknown;
      cause?: unknown;
    };
    if (typeof obj.code === 'string' && obj.code.trim()) {
      pgCode = obj.code.trim();
    }
    if (typeof obj.routine === 'string' && obj.routine.trim()) {
      routine = obj.routine.trim();
    }
    if (typeof obj.message === 'string' && obj.message.trim()) {
      rawMessage = obj.message.trim();
    }
    current = obj.cause;
  }

  // Redact any PostgreSQL URI, password, or literal DB role name if present in driver error message
  const safeReason = rawMessage
    .replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, '[REDACTED_DATABASE_URL]')
    .replace(/password=[^\s&;]+/gi, 'password=[REDACTED]')
    .replace(/for user ["'][^"']+["']/gi, 'for user "[REDACTED]"');

  return { pgCode, routine, safeReason };
};

export const isDatabaseConfigured = (): boolean => {
  return normalizeDatabaseUrl(process.env.DATABASE_URL).length > 0;
};

export const getPool = (): Pool => {
  const connectionString = normalizeDatabaseUrl(process.env.DATABASE_URL);
  if (!connectionString) {
    throw new Error('DATABASE_URL belum dikonfigurasi pada environment server.');
  }

  if (!globalThis._javeraPgPool || globalThis._javeraPgConnKey !== connectionString) {
    if (globalThis._javeraPgPool) {
      globalThis._javeraPgPool.end().catch(() => undefined);
    }

    const isLocalHost =
      connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
    const isServerless = Boolean(process.env.VERCEL);

    globalThis._javeraPgPool = new Pool({
      connectionString,
      ssl: isLocalHost ? false : { rejectUnauthorized: false },
      max: isServerless ? 3 : 10,
      idleTimeoutMillis: isServerless ? 10000 : 30000,
      connectionTimeoutMillis: isServerless ? 8000 : 15000,
    });
    globalThis._javeraPgConnKey = connectionString;

    globalThis._javeraPgPool.on('error', (err) => {
      const info = extractDbErrorInfo(err);
      console.error('[PostgreSQL Pool] Unexpected idle client error:', info.pgCode || '', info.safeReason);
    });
  }

  return globalThis._javeraPgPool;
};

export const query = async <T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> => {
  const pool = getPool();
  try {
    return await pool.query<T>(text, params);
  } catch (error) {
    const info = extractDbErrorInfo(error);
    console.error('[PostgreSQL Query Error]', info.pgCode || '', info.safeReason);
    throw new Error('Gagal memproses query database.', { cause: error });
  }
};

export const withTransaction = async <T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    const info = extractDbErrorInfo(error);
    console.error('[PostgreSQL Transaction Error]', info.pgCode || '', info.safeReason);
    throw new Error('Transaksi database gagal dijalankan.', { cause: error });
  } finally {
    client.release();
  }
};
