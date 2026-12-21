import { query } from '@/lib/db';

export const PASSWORD_EXPIRY_DAYS = 180;
export const INACTIVE_LOCK_DAYS = 90;
const DAY_MS = 1000 * 60 * 60 * 24;

const globalForPwdCol = globalThis as unknown as { __pwdChangedAtReady?: Promise<void> };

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
