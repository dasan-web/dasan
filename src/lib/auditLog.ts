import { query } from '@/lib/db';
import type { AdminSessionPayload } from '@/lib/auth';

export type AuditAction = 'LOGIN' | 'LOGOUT' | 'CREATE' | 'UPDATE' | 'DELETE' | 'BACKUP';

export interface FieldChange {
  field: string;
  before: string;
  after: string;
}

export interface AuditLogInput {
  session: Pick<AdminSessionPayload, 'username' | 'name' | 'role'>;
  action: AuditAction;
  menuPath: string;
  targetKey?: string | null;
  targetLabel?: string | null;
  summary: string;
  changes?: FieldChange[];
  request?: Request;
  ipAddress?: string | null;
  eventTimeMs?: number;
}

export const ROLE_LABELS: Record<string, string> = {
  super_admin: '최고관리자',
  editor: '콘텐츠관리자',
  connect_editor: '뉴스룸관리자',
  viewer: '조회권한자',
};

export const ACTION_LABELS: Record<AuditAction, string> = {
  LOGIN: '로그인',
  LOGOUT: '로그아웃',
  CREATE: '등록',
  UPDATE: '수정',
  DELETE: '삭제',
  BACKUP: '백업',
};

export function getRoleLabel(role: string | null | undefined): string {
  if (!role) return '알 수 없음';
  return ROLE_LABELS[role] || role;
}

/**
 * Format UTC epoch ms into Korean KST datetime string matching:
 * "2026.12.21. 오후 1시 58분 20초"
 */
export function formatKoreanDateTime(ms: number | Date): string {
  const date = typeof ms === 'number' ? new Date(ms) : ms;
  if (Number.isNaN(date.getTime())) return '-';

  const parts = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: true,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = p.value;
    }
  }

  const year = map.year || '';
  const month = map.month || '';
  const day = map.day || '';
  const dayPeriod = map.dayPeriod || '';
  const hour = map.hour || '0';
  const minute = map.minute || '0';
  const second = map.second || '0';

  return `${year}.${month}.${day}. ${dayPeriod} ${hour}시 ${minute}분 ${second}초`;
}

/**
 * Return natural Korean object particle ("을" or "를") for a Korean/mixed noun.
 */
export function getKoreanObjectParticle(word: string): '을' | '를' {
  const trimmed = (word || '').trim().replace(/[)\]}>"'`]+$/, '');
  if (!trimmed) return '을';
  const lastChar = trimmed.charCodeAt(trimmed.length - 1);

  // Hangul syllables: U+AC00..U+D7A3
  if (lastChar >= 0xac00 && lastChar <= 0xd7a3) {
    const jongseong = (lastChar - 0xac00) % 28;
    return jongseong !== 0 ? '을' : '를';
  }

  // Digits (Korean pronunciation: 0,1,3,6,7,8 have batchim; 2,4,5,9 do not)
  const ch = trimmed[trimmed.length - 1];
  if (/[013678]/.test(ch)) return '을';
  if (/[2459]/.test(ch)) return '를';

  // Common English endings with final consonant sound
  if (/[lmnrLMNR]/.test(ch)) return '을';
  return '를';
}

export function extractRequestIp(request?: Request): string {
  if (!request) return '127.0.0.1';
  const raw =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    '127.0.0.1';
  if (raw === '::1' || raw === '::ffff:127.0.0.1') return '127.0.0.1';
  if (raw.startsWith('::ffff:')) return raw.slice(7);
  return raw;
}

export function normalizeDisplayValue(val: unknown, maxLen = 140): string {
  if (val === null || val === undefined) return '';
  let text = String(val);
  // Strip HTML tags for concise readable audit logs
  if (/<[a-z][\s\S]*>/i.test(text)) {
    text = text
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/p>/gi, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"');
  }
  text = text.replace(/\s+/g, ' ').trim();
  if (text.length > maxLen) {
    return `${text.slice(0, maxLen)}…`;
  }
  return text;
}

export function buildUpdateSummary(
  menuPath: string,
  changes: FieldChange[],
  itemPrefix?: string
): string {
  const prefix = itemPrefix ? `${menuPath} > ${itemPrefix}` : menuPath;
  if (!changes || changes.length === 0) {
    return `${prefix} 저장 (변경 내용 없음)`;
  }

  const first = changes[0];
  const beforeStr = first.before || '없음';
  const afterStr = first.after || '없음';

  if (changes.length === 1) {
    const particle = getKoreanObjectParticle(first.field);
    return `${prefix} > ${first.field}${particle} 수정 (기존 : ${beforeStr} -> 변경 : ${afterStr})`;
  }

  const particle = getKoreanObjectParticle(first.field);
  return `${prefix} > ${first.field}${particle} 외 ${changes.length - 1}건 수정 (기존 : ${beforeStr} -> 변경 : ${afterStr})`;
}

const globalForAudit = globalThis as unknown as { __auditLogTableReady?: Promise<void> };

export async function ensureAuditLogTable(): Promise<void> {
  if (!globalForAudit.__auditLogTableReady) {
    globalForAudit.__auditLogTableReady = (async () => {
      await query(`
        CREATE TABLE IF NOT EXISTS admin_activity_logs (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(60) NOT NULL,
          name VARCHAR(80) NOT NULL,
          role VARCHAR(30) NOT NULL,
          action VARCHAR(20) NOT NULL,
          menu_path VARCHAR(200) NOT NULL,
          target_key VARCHAR(150) DEFAULT NULL,
          target_label VARCHAR(200) DEFAULT NULL,
          summary TEXT NOT NULL,
          changes_json LONGTEXT DEFAULT NULL,
          ip_address VARCHAR(64) DEFAULT NULL,
          event_time_ms BIGINT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_audit_event_time (event_time_ms),
          INDEX idx_audit_username (username),
          INDEX idx_audit_role (role),
          INDEX idx_audit_action (action)
        )
      `);
    })().catch((err) => {
      globalForAudit.__auditLogTableReady = undefined;
      throw err;
    });
  }
  return globalForAudit.__auditLogTableReady;
}

export function isExcludedAuditAccount(
  session: Pick<AdminSessionPayload, 'username' | 'role'> | null | undefined
): boolean {
  if (!session) return true;
  return session.role === 'super_admin' || session.username === 'admin';
}

/**
 * Persist an admin audit log row. Never throws into callers so audit issues cannot block admin operations.
 * Excludes super_admin / primary admin account activity by policy.
 */
export async function logAdminActivity(input: AuditLogInput): Promise<void> {
  if (isExcludedAuditAccount(input.session)) {
    return;
  }

  try {
    await ensureAuditLogTable();
    const nowMs = input.eventTimeMs ?? Date.now();
    const ip = input.ipAddress ?? extractRequestIp(input.request);
    const changesJson =
      input.changes && input.changes.length > 0 ? JSON.stringify(input.changes) : null;

    await query(
      `INSERT INTO admin_activity_logs
        (username, name, role, action, menu_path, target_key, target_label, summary, changes_json, ip_address, event_time_ms)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.session.username || 'unknown',
        input.session.name || input.session.username || '알 수 없음',
        input.session.role || 'unknown',
        input.action,
        input.menuPath,
        input.targetKey ?? null,
        input.targetLabel ?? null,
        input.summary,
        changesJson,
        ip,
        nowMs,
      ]
    );
  } catch (err) {
    console.error('[AuditLog] Failed to record admin activity:', err);
  }
}
