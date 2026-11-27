import mysql from 'mysql2/promise';

const globalForDb = global as unknown as { pool?: mysql.Pool };

function createPoolInstance() {
  const isLocal = !process.env.DB_HOST || process.env.DB_HOST === 'localhost' || process.env.DB_HOST === '127.0.0.1';

  return mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'ektks0518!',
    database: process.env.DB_DATABASE || 'dasan_homepage',
    waitForConnections: true,
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '20', 10),
    maxIdle: 5,
    idleTimeout: 60000,
    queueLimit: 0,
    connectTimeout: 10000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    ssl: isLocal ? undefined : { rejectUnauthorized: false }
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
        // Recreate pool on final retry in case existing pooled sockets are dead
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
