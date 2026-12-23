import crypto from 'crypto';
import { cookies } from 'next/headers';
import { query } from '@/lib/db';
import { ensureTokenVersionColumn } from '@/lib/passwordPolicy';

export interface AdminSessionPayload {
  username: string;
  name: string;
  role: string;
  expiresAt: number;
  tokenVersion?: number;
}

const globalForAuthWarn = globalThis as unknown as { __dasanSessionSecretWarned?: boolean };

function getSessionKey(): Buffer {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash('sha256').update(`dasan-session-v2:${envSecret}`).digest();
  }

  if (!globalForAuthWarn.__dasanSessionSecretWarned) {
    globalForAuthWarn.__dasanSessionSecretWarned = true;
    console.warn(
      '[SECURITY] SESSION_SECRET is not set. Set a strong random SESSION_SECRET (32+ bytes hex) in your environment.'
    );
  }

  const runtimeSecret = process.env.DB_PASSWORD?.trim() || process.env.CLOUDINARY_API_SECRET?.trim();
  if (runtimeSecret) {
    return crypto.createHash('sha256').update(`dasan-session-fallback-v2:${runtimeSecret}`).digest();
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('[SECURITY] Missing SESSION_SECRET in production environment.');
  }

  return crypto.createHash('sha256').update('dasan-dev-session-only').digest();
}

function getEmailTokenKey(): Buffer {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash('sha256').update(`dasan-email-verified-v1:${envSecret}`).digest();
  }

  const runtimeSecret = process.env.DB_PASSWORD?.trim() || process.env.CLOUDINARY_API_SECRET?.trim();
  if (runtimeSecret) {
    return crypto.createHash('sha256').update(`dasan-email-verified-v1:${runtimeSecret}`).digest();
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('[SECURITY] Missing SESSION_SECRET for email token signing in production.');
  }

  return crypto.createHash('sha256').update('dasan-dev-email-token').digest();
}

/**
 * Hash a password using salted scrypt (resistant to rainbow tables & GPU cracking).
 * Format: scrypt$<32-char hex salt>$<64-char hex derived key>
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 32).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

/**
 * Legacy unsalted SHA-256 hash — used ONLY to verify pre-existing DB rows prior to automatic rehash.
 */
function legacySha256(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function needsPasswordRehash(storedHash: string | null | undefined): boolean {
  return !storedHash || !storedHash.startsWith('scrypt$');
}

/**
 * Constant-time password verification supporting both new scrypt$ hashes and legacy SHA-256 hashes.
 */
export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!password || !storedHash) return false;

  if (storedHash.startsWith('scrypt$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    try {
      const actualBuf = crypto.scryptSync(password, salt, 32);
      const expectedBuf = Buffer.from(expectedHex, 'hex');
      if (actualBuf.length !== expectedBuf.length) return false;
      return crypto.timingSafeEqual(actualBuf, expectedBuf);
    } catch {
      return false;
    }
  }

  // Legacy SHA-256 fallback (constant-time)
  try {
    const actualBuf = Buffer.from(legacySha256(password), 'hex');
    const expectedBuf = Buffer.from(storedHash, 'hex');
    if (actualBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  } catch {
    return false;
  }
}

/**
 * Encrypt session payload using authenticated AES-256-GCM.
 */
export function encryptSession(payload: AdminSessionPayload): string {
  try {
    const key = getSessionKey();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([
      cipher.update(JSON.stringify(payload), 'utf8'),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();
    return `v2:${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
  } catch (err) {
    console.error('Session encryption error:', err);
    return '';
  }
}

/**
 * Decrypt and authenticate session token. Rejects tampered or malformed tokens.
 */
export function decryptSession(token: string): AdminSessionPayload | null {
  try {
    if (!token || !token.startsWith('v2:')) return null;
    const parts = token.split(':');
    if (parts.length !== 4) return null;
    const [, ivHex, authTagHex, encryptedHex] = parts;
    const key = getSessionKey();
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const encrypted = Buffer.from(encryptedHex, 'hex');
    if (iv.length !== 12 || authTag.length !== 16) return null;

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
    const parsed = JSON.parse(decrypted);
    if (!parsed || typeof parsed.username !== 'string' || typeof parsed.role !== 'string') {
      return null;
    }
    return parsed as AdminSessionPayload;
  } catch {
    return null;
  }
}

/**
 * Determine whether the incoming client request arrived over HTTPS
 * (either directly or behind a TLS-terminating reverse proxy such as Nginx/Vercel).
 * Prevents browsers from discarding `Secure` cookies when running in production mode
 * over plain HTTP (e.g. internal admin server http://192.168.x.x:3000).
 */
export function isSecureRequest(request: Request): boolean {
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) {
    return forwardedProto === 'https';
  }
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Read and validate the current admin session cookie including expiration and live DB revocation check.
 */
export async function getValidAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('dasan-admin-session')?.value;
  if (!token) return null;
  const session = decryptSession(token);
  if (!session || !session.expiresAt || Date.now() >= session.expiresAt) {
    return null;
  }

  try {
    await ensureTokenVersionColumn();
    const rows = await query<any[]>(
      'SELECT role, COALESCE(token_version, 1) AS token_version FROM admin_users WHERE username = ? LIMIT 1',
      [session.username]
    );
    if (!rows || rows.length === 0) {
      // Account deleted -> immediately revoke session
      return null;
    }
    const dbRow = rows[0];
    if (String(dbRow.role) !== session.role) {
      // Role changed -> require re-authentication
      return null;
    }
    const dbVersion = Number(dbRow.token_version || 1);
    const cookieVersion = typeof session.tokenVersion === 'number' ? session.tokenVersion : 1;
    if (dbVersion !== cookieVersion) {
      // Password reset or forced session revocation
      return null;
    }
  } catch (err) {
    console.error('[Auth] Failed live session revocation check:', err);
    return null;
  }

  return session;
}

/**
 * Server-side RBAC check. Also enforces account-scoped restrictions:
 * - `editor3` is restricted exclusively to product management (`allowEditor3`, only on /api/products).
 * - `mkkim` is restricted exclusively to IR News CRUD (`allowMkkimIrNews`, only on /api/news with category='ir').
 */
export async function requireAdminAuth(
  allowedRoles: string[],
  options?: { allowEditor3?: boolean; allowMkkimIrNews?: boolean }
): Promise<{ session: AdminSessionPayload; error?: undefined; status?: undefined } | { session?: undefined; error: string; status: number }> {
  const session = await getValidAdminSession();
  if (!session) {
    return { error: '인증 세션이 만료되었습니다. 다시 로그인해주세요.', status: 401 };
  }

  if (session.username === 'editor3') {
    if (options?.allowEditor3) {
      return { session };
    }
    return { error: '이 작업을 수행할 권한이 없습니다. (제품 관리 전용 계정)', status: 403 };
  }

  if (session.username === 'mkkim') {
    if (options?.allowMkkimIrNews) {
      return { session };
    }
    return { error: '이 작업을 수행할 권한이 없습니다. (IR News 전용 계정)', status: 403 };
  }

  if (!allowedRoles.includes(session.role)) {
    return { error: '이 작업을 수행할 권한이 없습니다.', status: 403 };
  }

  return { session };
}

/**
 * Create a short-lived signed token proving the client verified ownership of an email address via OTP.
 */
export function createEmailVerificationToken(email: string, ttlMs = 30 * 60 * 1000): string {
  const key = getEmailTokenKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const payload = {
    email: email.trim().toLowerCase(),
    expiresAt: Date.now() + ttlMs,
  };
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `ev1:${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Verify a signed email verification token and optionally assert it matches expectedEmail.
 */
export function verifyEmailVerificationToken(
  token: string | null | undefined,
  expectedEmail?: string
): { email: string } | null {
  try {
    if (!token || !token.startsWith('ev1:')) return null;
    const parts = token.split(':');
    if (parts.length !== 4) return null;
    const [, ivHex, authTagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    if (iv.length !== 12 || authTag.length !== 16) return null;

    const decipher = crypto.createDecipheriv('aes-256-gcm', getEmailTokenKey(), iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(encryptedHex, 'hex')),
      decipher.final(),
    ]).toString('utf8');
    const parsed = JSON.parse(decrypted);
    if (!parsed || typeof parsed.email !== 'string' || typeof parsed.expiresAt !== 'number') {
      return null;
    }
    if (Date.now() >= parsed.expiresAt) return null;
    if (expectedEmail && parsed.email !== expectedEmail.trim().toLowerCase()) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}
