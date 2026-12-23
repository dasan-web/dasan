import { query } from '@/lib/db';

export const PASSWORD_EXPIRY_DAYS = 180;
export const INACTIVE_LOCK_DAYS = 90;
const DAY_MS = 1000 * 60 * 60 * 24;

export const ALLOWED_ADMIN_ROLES = new Set([
  'super_admin',
  'editor',
  'connect_editor',
  'viewer',
]);

export const VALID_ADMIN_USERNAME_RE = /^[a-zA-Z0-9._-]{2,50}$/;

/**
 * Validate admin password strength (8~128 chars, must include letters, digits, and special characters).
 * Returns a localized error string if invalid, or null if valid.
 */
export function validateAdminPasswordStrength(password: unknown): string | null {
  if (typeof password !== 'string') {
    return '유효한 비밀번호를 입력해 주세요.';
  }
  if (password.length < 8) {
    return '비밀번호는 최소 8자 이상이어야 합니다.';
  }
  if (password.length > 128) {
    return '비밀번호는 128자 이하로 입력해 주세요.';
  }
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9\s]/.test(password);

  if (!hasLetter || !hasDigit || !hasSpecial) {
    return '비밀번호는 영문, 숫자, 특수문자를 모두 포함하여 8자 이상으로 설정해 주세요.';
  }
  return null;
}

const globalForPwdCol = globalThis as unknown as {
  __pwdChangedAtReady?: Promise<void>;
  __tokenVersionReady?: Promise<void>;
  __mustChangePwdReady?: Promise<void>;
};

/**
 * Lazily ensure `admin_users.password_changed_at` exists (for clean deployments or older schemas).
 */
export async function ensurePasswordChangedAtColumn(): Promise<void> {
  if (!globalForPwdCol.__pwdChangedAtReady) {
    globalForPwdCol.__pwdChangedAtReady = (async () => {
      const cols = await query<any[]>(
        "SHOW COLUMNS FROM admin_users LIKE 'password_changed_at'"
      );
      if (!cols || cols.length === 0) {
        await query(
          'ALTER TABLE admin_users ADD COLUMN password_changed_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP'
        );
        await query(
          'UPDATE admin_users SET password_changed_at = created_at WHERE password_changed_at IS NULL'
        );
      }
    })().catch((err) => {
      globalForPwdCol.__pwdChangedAtReady = undefined;
      console.error('[PasswordPolicy] Failed to ensure password_changed_at column:', err);
    });
  }
  return globalForPwdCol.__pwdChangedAtReady;
}

/**
 * Lazily ensure `admin_users.token_version` exists for immediate server-side session revocation.
 */
export async function ensureTokenVersionColumn(): Promise<void> {
  if (!globalForPwdCol.__tokenVersionReady) {
    globalForPwdCol.__tokenVersionReady = (async () => {
      const cols = await query<any[]>(
        "SHOW COLUMNS FROM admin_users LIKE 'token_version'"
      );
      if (!cols || cols.length === 0) {
        await query(
          'ALTER TABLE admin_users ADD COLUMN token_version INT NOT NULL DEFAULT 1'
        );
      }
    })().catch((err) => {
      globalForPwdCol.__tokenVersionReady = undefined;
      console.error('[PasswordPolicy] Failed to ensure token_version column:', err);
    });
  }
  return globalForPwdCol.__tokenVersionReady;
}

/**
 * Lazily ensure `admin_users.must_change_password` exists for initial/reset temporary password prompts.
 */
export async function ensureMustChangePasswordColumn(): Promise<void> {
  if (!globalForPwdCol.__mustChangePwdReady) {
    globalForPwdCol.__mustChangePwdReady = (async () => {
      const cols = await query<any[]>(
        "SHOW COLUMNS FROM admin_users LIKE 'must_change_password'"
      );
      if (!cols || cols.length === 0) {
        await query(
          'ALTER TABLE admin_users ADD COLUMN must_change_password TINYINT(1) NOT NULL DEFAULT 0'
        );
      }
    })().catch((err) => {
      globalForPwdCol.__mustChangePwdReady = undefined;
      console.error('[PasswordPolicy] Failed to ensure must_change_password column:', err);
    });
  }
  return globalForPwdCol.__mustChangePwdReady;
}

export interface PasswordAgeInfo {
  passwordExpired: boolean;
  daysSincePasswordChange: number;
  passwordChangedAt: string | null;
}

export function getPasswordAgeInfo(
  passwordChangedAt: string | Date | null | undefined,
  createdAt: string | Date | null | undefined
): PasswordAgeInfo {
  const baseRaw = passwordChangedAt || createdAt;
  if (!baseRaw) {
    return {
      passwordExpired: false,
      daysSincePasswordChange: 0,
      passwordChangedAt: null,
    };
  }

  const baseDate = new Date(baseRaw);
  if (Number.isNaN(baseDate.getTime())) {
    return {
      passwordExpired: false,
      daysSincePasswordChange: 0,
      passwordChangedAt: null,
    };
  }

  const diffDays = Math.max(0, Math.floor((Date.now() - baseDate.getTime()) / DAY_MS));
  return {
    passwordExpired: diffDays >= PASSWORD_EXPIRY_DAYS,
    daysSincePasswordChange: diffDays,
    passwordChangedAt: baseDate.toISOString(),
  };
}
