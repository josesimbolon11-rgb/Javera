import { Pool } from 'pg';
import type { PoolClient, QueryResult, QueryResultRow } from 'pg';

declare global {
  var _javeraPgPool: Pool | undefined;
}

export const isDatabaseConfigured = (): boolean => {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
};

export const getPool = (): Pool => {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('DATABASE_URL belum dikonfigurasi pada environment server.');
  }

  if (!globalThis._javeraPgPool) {
    const isLocalHost =
      connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

    globalThis._javeraPgPool = new Pool({
      connectionString,
      ssl: isLocalHost ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000,
    });

    globalThis._javeraPgPool.on('error', (err) => {
      console.error('[PostgreSQL Pool] Unexpected idle client error:', err.message);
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
    const errMessage = error instanceof Error ? error.message : 'Unknown database error';
    console.error('[PostgreSQL Query Error]', errMessage);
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
    const errMessage = error instanceof Error ? error.message : 'Unknown transaction error';
    console.error('[PostgreSQL Transaction Error]', errMessage);
    throw new Error('Transaksi database gagal dijalankan.', { cause: error });
  } finally {
    client.release();
  }
};
