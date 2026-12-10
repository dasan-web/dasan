import mysql from 'mysql2/promise';

const globalForDb = global as unknown as { pool?: mysql.Pool };

function createPoolInstance() {
  const host = process.env.DB_HOST || 'localhost';
  const isLocal = host === 'localhost' || host === '127.0.0.1';

  return mysql.createPool({
    host,
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'dasan_homepage',
    waitForConnections: true,
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '20', 10),
    maxIdle: 5,
    idleTimeout: 60000,
    queueLimit: 0,
    connectTimeout: 10000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    ssl: isLocal
      ? undefined
      : {
          minVersion: 'TLSv1.2',
          rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
        },
  });
}

export function getDbPool() {
  if (!globalForDb.pool) {
    globalForDb.pool = createPoolInstance();
  }
  return globalForDb.pool;
}

const TRANSIENT_DB_ERRORS = new Set([
  'ECONNRESET',
  'PROTOCOL_CONNECTION_LOST',
  'ETIMEDOUT',
  'EPIPE',
  'ENOTCONN',
  'ECONNREFUSED',
]);

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  const maxRetries = 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const dbPool = getDbPool();
    try {
      const [results] = await dbPool.execute(sql, params);
      return results as T;
    } catch (error: any) {
      const isTransient =
        (error?.code && TRANSIENT_DB_ERRORS.has(error.code)) ||
        error?.errno === -4077 ||
        error?.fatal === true ||
        (typeof error?.message === 'string' && error.message.includes('ECONNRESET'));

      if (isTransient && attempt < maxRetries) {
        if (attempt === 1 && globalForDb.pool) {
          try {
            globalForDb.pool.end().catch(() => {});
          } catch {}
          globalForDb.pool = undefined;
        }
        continue;
      }

      console.error('Database query error:', error);
      throw error;
    }
  }

  throw new Error('Database query failed after retries');
}
