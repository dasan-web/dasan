import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import { query } from '@/lib/db';
import { formatKoreanDateTime } from '@/lib/auditLog';
import { escapeHtml } from '@/lib/sanitize';

export interface AutoBackupSchedule {
  enabled: boolean;
  hour: number; // 0..23 KST
  minute: number; // 0..59 KST
  retentionDays: number; // default 7 days
  includeUploads: boolean; // true = full DASAN folder + DB; false = DB only
  notifyEnabled: boolean;
  notifyEmail: string;
}

export const DEFAULT_NOTIFY_EMAIL = 'jssong@dspharm.com';
export const BACKUP_LOG_FILENAME = 'backup.log';
export const DEFAULT_LINUX_BACKUP_HOST_PATH = '/home/dspharm/DASAN_Backups';
export const DEFAULT_LINUX_SOURCE_HOST_PATH = '/home/dspharm/DASAN';

export const DEFAULT_AUTO_BACKUP_SCHEDULE: AutoBackupSchedule = {
  enabled: true,
  hour: 3,
  minute: 0,
  retentionDays: 7,
  includeUploads: true,
  notifyEnabled: true,
  notifyEmail: DEFAULT_NOTIFY_EMAIL,
};

export interface ServerBackupFileInfo {
  fileName: string;
  sizeBytes: number;
  createdAtMs: number;
  formattedTime: string;
  kind: 'auto' | 'manual' | 'sql';
}

const SCHEDULE_PAGE_KEY = 'backup/schedule';
const SAFE_BACKUP_FILENAME_RE = /^[a-zA-Z0-9._-]+\.(zip|sql|log)$/;
const EXCLUDED_TOP_DIRS = new Set(['node_modules', '.next', '.git', 'temp_home']);

/**
 * Only allow server disk backups on the Linux admin server (never save onto local Windows dev PC
 * unless BACKUP_DIR is explicitly configured to a mounted Linux/network target).
 */
export function isLinuxServerRuntime(): boolean {
  if (process.env.VERCEL === '1') return false;
  if (process.platform === 'linux') return true;
  if (process.env.BACKUP_DIR?.trim() && process.env.ALLOW_NON_LINUX_BACKUP === '1') {
    return true;
  }
  return false;
}

export function getHostBackupPathLabel(): string {
  return process.env.BACKUP_HOST_PATH?.trim() || DEFAULT_LINUX_BACKUP_HOST_PATH;
}

export function getHostSourcePathLabel(): string {
  return process.env.BACKUP_SOURCE_HOST_PATH?.trim() || DEFAULT_LINUX_SOURCE_HOST_PATH;
}

export function getBackupDir(): string {
  const envDir = process.env.BACKUP_DIR?.trim();
  const dir = envDir || DEFAULT_LINUX_BACKUP_HOST_PATH;
  if (isLinuxServerRuntime() && !fs.existsSync(/*turbopackIgnore: true*/ dir)) {
    fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true, mode: 0o700 });
  }
  return dir;
}

export function getBackupSourceDir(): string {
  const envSrc = process.env.BACKUP_SOURCE_DIR?.trim();
  if (envSrc && fs.existsSync(/*turbopackIgnore: true*/ envSrc)) return envSrc;
  if (fs.existsSync(/*turbopackIgnore: true*/ '/host_dasan')) return '/host_dasan';
  if (fs.existsSync(/*turbopackIgnore: true*/ DEFAULT_LINUX_SOURCE_HOST_PATH)) return DEFAULT_LINUX_SOURCE_HOST_PATH;
  return process.cwd();
}

export function isValidBackupFileName(fileName: string): boolean {
  if (!fileName || fileName !== path.basename(fileName)) return false;
  if (fileName.includes('..') || fileName.includes('/') || fileName.includes('\\')) return false;
  return SAFE_BACKUP_FILENAME_RE.test(fileName);
}

function getKstParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }

  const year = map.year || '2026';
  const month = map.month || '01';
  const day = map.day || '01';
  const hourNum = Number(map.hour === '24' ? '0' : map.hour || '0');
  const minuteNum = Number(map.minute || '0');
  const second = map.second || '00';
  const hourStr = String(hourNum).padStart(2, '0');
  const minuteStr = String(minuteNum).padStart(2, '0');

  return {
    ymd: `${year}${month}${day}`,
    dateDot: `${year}.${month}.${day}.`,
    timestamp: `${year}${month}${day}_${hourStr}${minuteStr}${second}`,
    hour: hourNum,
    minute: minuteNum,
  };
}

function formatBytesHuman(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function normalizeSchedule(raw: Partial<AutoBackupSchedule> | null | undefined): AutoBackupSchedule {
  const hour = Number.isFinite(Number(raw?.hour))
    ? Math.min(23, Math.max(0, Math.floor(Number(raw?.hour))))
    : DEFAULT_AUTO_BACKUP_SCHEDULE.hour;
  const minute = Number.isFinite(Number(raw?.minute))
    ? Math.min(59, Math.max(0, Math.floor(Number(raw?.minute))))
    : DEFAULT_AUTO_BACKUP_SCHEDULE.minute;
  const retentionDays = Number.isFinite(Number(raw?.retentionDays))
    ? Math.min(365, Math.max(1, Math.floor(Number(raw?.retentionDays))))
    : DEFAULT_AUTO_BACKUP_SCHEDULE.retentionDays;
  const notifyEmail =
    typeof raw?.notifyEmail === 'string' && raw.notifyEmail.trim()
      ? raw.notifyEmail.trim()
      : DEFAULT_NOTIFY_EMAIL;

  return {
    enabled: raw?.enabled !== undefined ? Boolean(raw.enabled) : DEFAULT_AUTO_BACKUP_SCHEDULE.enabled,
    hour,
    minute,
    retentionDays,
    includeUploads:
      raw?.includeUploads !== undefined
        ? Boolean(raw.includeUploads)
        : DEFAULT_AUTO_BACKUP_SCHEDULE.includeUploads,
    notifyEnabled:
      raw?.notifyEnabled !== undefined
        ? Boolean(raw.notifyEnabled)
        : DEFAULT_AUTO_BACKUP_SCHEDULE.notifyEnabled,
    notifyEmail,
  };
}

const globalForBackup = globalThis as unknown as {
  __dasanBackupScheduleCache?: { data: AutoBackupSchedule; fetchedAt: number };
  __dasanAutoBackupStarted?: boolean;
  __dasanBackupRunning?: boolean;
  __dasanBackupLogsSchemaReady?: Promise<void>;
  __dasanLastScheduledAttemptYmd?: string;
};

export async function ensureBackupLogsSchema(): Promise<void> {
  if (!globalForBackup.__dasanBackupLogsSchemaReady) {
    globalForBackup.__dasanBackupLogsSchemaReady = (async () => {
      await query(`
        CREATE TABLE IF NOT EXISTS backup_logs (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(100) NOT NULL,
          name VARCHAR(100) NOT NULL,
          type VARCHAR(50) NOT NULL,
          ip_address VARCHAR(50) DEFAULT NULL,
          status VARCHAR(20) NOT NULL DEFAULT 'success',
          file_name VARCHAR(255) DEFAULT NULL,
          file_size BIGINT DEFAULT NULL,
          message TEXT DEFAULT NULL,
          email_sent TINYINT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      const cols = await query<any[]>('DESCRIBE backup_logs');
      const existing = new Set(cols.map((c) => c.Field));
      const additions: Array<[string, string]> = [
        ['status', "VARCHAR(20) NOT NULL DEFAULT 'success'"],
        ['file_name', 'VARCHAR(255) DEFAULT NULL'],
        ['file_size', 'BIGINT DEFAULT NULL'],
        ['message', 'TEXT DEFAULT NULL'],
        ['email_sent', 'TINYINT DEFAULT 0'],
      ];
      for (const [col, def] of additions) {
        if (!existing.has(col)) {
          await query(`ALTER TABLE backup_logs ADD COLUMN ${col} ${def}`);
        }
      }
    })().catch((err) => {
      globalForBackup.__dasanBackupLogsSchemaReady = undefined;
      console.error('[AutoBackup] Failed to ensure backup_logs schema:', err);
    });
  }
  return globalForBackup.__dasanBackupLogsSchemaReady;
}

export function appendBackupFileLog(entry: string): void {
  if (!isLinuxServerRuntime()) return;
  try {
    const logPath = path.join(/*turbopackIgnore: true*/ getBackupDir(), BACKUP_LOG_FILENAME);
    const line = `[${formatKoreanDateTime(Date.now())}] ${entry}\n`;
    fs.appendFileSync(/*turbopackIgnore: true*/ logPath, line, 'utf8');

    const stat = fs.statSync(/*turbopackIgnore: true*/ logPath);
    if (stat.size > 1024 * 1024) {
      const allLines = fs.readFileSync(/*turbopackIgnore: true*/ logPath, 'utf8').split('\n').filter(Boolean);
      fs.writeFileSync(/*turbopackIgnore: true*/ logPath, allLines.slice(-1000).join('\n') + '\n', 'utf8');
    }
  } catch (err) {
    console.error('[AutoBackup] Failed writing backup.log:', err);
  }
}

export function readBackupFileLog(maxLines = 80): string[] {
  if (!isLinuxServerRuntime()) return [];
  try {
    const logPath = path.join(/*turbopackIgnore: true*/ getBackupDir(), BACKUP_LOG_FILENAME);
    if (!fs.existsSync(/*turbopackIgnore: true*/ logPath)) return [];
    const lines = fs.readFileSync(/*turbopackIgnore: true*/ logPath, 'utf8').split(/\r?\n/).filter(Boolean);
    return lines.slice(-maxLines).reverse();
  } catch (err) {
    console.error('[AutoBackup] Failed reading backup.log:', err);
    return [];
  }
}

export function clearAutoBackupScheduleCache() {
  globalForBackup.__dasanBackupScheduleCache = undefined;
}

export async function getAutoBackupSchedule(forceRefresh = false): Promise<AutoBackupSchedule> {
  const now = Date.now();
  if (
    !forceRefresh &&
    globalForBackup.__dasanBackupScheduleCache &&
    now - globalForBackup.__dasanBackupScheduleCache.fetchedAt < 5 * 60 * 1000
  ) {
    return globalForBackup.__dasanBackupScheduleCache.data;
  }

  try {
    const rows = await query<any[]>(
      'SELECT content FROM admin_contents WHERE page_key = ? LIMIT 1',
      [SCHEDULE_PAGE_KEY]
    );
    if (rows && rows.length > 0 && rows[0].content) {
      const parsed = JSON.parse(String(rows[0].content));
      const normalized = normalizeSchedule(parsed);
      globalForBackup.__dasanBackupScheduleCache = { data: normalized, fetchedAt: now };
      return normalized;
    }
  } catch (err) {
    console.error('[AutoBackup] Failed to read schedule from DB:', err);
  }

  const fallback = normalizeSchedule({
    hour: process.env.AUTO_BACKUP_HOUR ? Number(process.env.AUTO_BACKUP_HOUR) : undefined,
    retentionDays: process.env.AUTO_BACKUP_RETENTION_DAYS
      ? Number(process.env.AUTO_BACKUP_RETENTION_DAYS)
      : undefined,
    notifyEmail: process.env.AUTO_BACKUP_NOTIFY_EMAIL || DEFAULT_NOTIFY_EMAIL,
  });
  globalForBackup.__dasanBackupScheduleCache = { data: fallback, fetchedAt: now };
  return fallback;
}

export async function saveAutoBackupSchedule(
  next: Partial<AutoBackupSchedule>
): Promise<AutoBackupSchedule> {
  const normalized = normalizeSchedule(next);
  const payload = JSON.stringify(normalized);
  await query(
    `INSERT INTO admin_contents (page_key, page_title, content)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE content = VALUES(content)`,
    [SCHEDULE_PAGE_KEY, '자동 백업 스케줄 설정', payload]
  );
  globalForBackup.__dasanBackupScheduleCache = { data: normalized, fetchedAt: Date.now() };
  return normalized;
}

interface BackupEmailPayload {
  to: string;
  success: boolean;
  trigger: 'auto' | 'manual';
  formattedTime: string;
  dateDot: string;
  fileName?: string;
  sizeBytes?: number;
  tableCount?: number;
  folderFileCount?: number;
  retentionDays: number;
  deletedExpired?: string[];
  errorMessage?: string;
}

async function sendBackupNotificationEmail(payload: BackupEmailPayload): Promise<{ sent: boolean; error?: string }> {
  const recipients = (payload.to || '').trim();
  if (!recipients) {
    return { sent: false, error: '수신 이메일 미설정' };
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASSWORD?.trim();
  const smtpHost = (process.env.SMTP_HOST || 'smtp.mailplug.co.kr').trim();
  const smtpPort = parseInt((process.env.SMTP_PORT || '465').trim(), 10);

  if (!smtpUser || !smtpPass) {
    console.warn('[AutoBackup] SMTP credentials missing; skipping backup notification email.');
    return { sent: false, error: 'SMTP 환경변수 미설정' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    const hostBackupPath = getHostBackupPathLabel();
    const hostSourcePath = getHostSourcePathLabel();
    const triggerLabel = payload.trigger === 'auto' ? '매일 자동 전체 백업' : '수동 서버 전체 백업';
    const statusText = payload.success ? '성공' : '실패';
    const subject = payload.success
      ? `[다산제약 백업 성공] ${payload.dateDot} ${triggerLabel} 정상 완료`
      : `[다산제약 백업 실패] ${payload.dateDot} ${triggerLabel} 오류 발생`;

    const accentColor = payload.success ? '#15803d' : '#dc2626';
    const badgeBg = payload.success ? '#dcfce7' : '#fee2e2';
    const badgeText = payload.success ? '#166534' : '#991b1b';

    const detailRows = payload.success
      ? `
        <tr>
          <td style="padding: 9px 12px; font-weight: bold; color: #475569; background: #f8fafc; width: 155px; border-bottom: 1px solid #e2e8f0;">저장 파일명</td>
          <td style="padding: 9px 12px; color: #0f172a; font-family: monospace; border-bottom: 1px solid #e2e8f0;">${escapeHtml(payload.fileName || '-')}</td>
        </tr>
        <tr>
          <td style="padding: 9px 12px; font-weight: bold; color: #475569; background: #f8fafc; border-bottom: 1px solid #e2e8f0;">백업 용량 / 구성</td>
          <td style="padding: 9px 12px; color: #0f172a; border-bottom: 1px solid #e2e8f0;">${escapeHtml(formatBytesHuman(payload.sizeBytes || 0))} (DB ${payload.tableCount || 0}개 테이블${
            payload.folderFileCount ? ` + DASAN 전체 파일 ${payload.folderFileCount.toLocaleString()}개` : ''
          })</td>
        </tr>
        <tr>
          <td style="padding: 9px 12px; font-weight: bold; color: #475569; background: #f8fafc; border-bottom: 1px solid #e2e8f0;">백업 대상 폴더</td>
          <td style="padding: 9px 12px; color: #0f172a; font-family: monospace; border-bottom: 1px solid #e2e8f0;">${escapeHtml(hostSourcePath)} + DB 전체(SQL/JSON)</td>
        </tr>
        <tr>
          <td style="padding: 9px 12px; font-weight: bold; color: #475569; background: #f8fafc; border-bottom: 1px solid #e2e8f0;">리눅스 저장 경로</td>
          <td style="padding: 9px 12px; color: #0f172a; font-family: monospace; border-bottom: 1px solid #e2e8f0;">${escapeHtml(hostBackupPath)}</td>
        </tr>
        <tr>
          <td style="padding: 9px 12px; font-weight: bold; color: #475569; background: #f8fafc;">보관 및 자동 정리</td>
          <td style="padding: 9px 12px; color: #0f172a;">최근 ${payload.retentionDays}일 보관 (${payload.retentionDays}일 경과 자동 삭제: ${payload.deletedExpired?.length || 0}건)</td>
        </tr>
      `
      : `
        <tr>
          <td style="padding: 9px 12px; font-weight: bold; color: #991b1b; background: #fef2f2; width: 155px;">오류 상세</td>
          <td style="padding: 9px 12px; color: #991b1b; font-family: monospace; word-break: break-all;">${escapeHtml(payload.errorMessage || '알 수 없는 오류')}</td>
        </tr>
      `;

    const html = `
      <div style="font-family: 'Malgun Gothic', Arial, sans-serif; max-width: 640px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
        <div style="background: ${accentColor}; color: #ffffff; padding: 18px 22px;">
          <div style="font-size: 12px; opacity: 0.9; margin-bottom: 4px;">다산제약 리눅스 서버 Daily 백업 리포트</div>
          <h2 style="margin: 0; font-size: 18px;">${escapeHtml(triggerLabel)} 결과: ${statusText}</h2>
        </div>
        <div style="padding: 20px 22px; background: #ffffff;">
          <p style="margin: 0 0 16px; font-size: 13px; color: #334155;">
            상태: <span style="display: inline-block; padding: 3px 10px; border-radius: 999px; font-weight: bold; background: ${badgeBg}; color: ${badgeText};">${statusText}</span>
          </p>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px; border: 1px solid #e2e8f0;">
            <tr>
              <td style="padding: 9px 12px; font-weight: bold; color: #475569; background: #f8fafc; width: 155px; border-bottom: 1px solid #e2e8f0;">실행 일시 (KST)</td>
              <td style="padding: 9px 12px; color: #0f172a; border-bottom: 1px solid #e2e8f0;">${escapeHtml(payload.formattedTime)}</td>
            </tr>
            <tr>
              <td style="padding: 9px 12px; font-weight: bold; color: #475569; background: #f8fafc; border-bottom: 1px solid #e2e8f0;">실행 구분</td>
              <td style="padding: 9px 12px; color: #0f172a; border-bottom: 1px solid #e2e8f0;">${escapeHtml(triggerLabel)}</td>
            </tr>
            ${detailRows}
          </table>
          <p style="margin: 18px 0 0; font-size: 11px; color: #94a3b8; text-align: center;">
            본 메일은 다산제약 리눅스 백업 시스템에서 자동 발송되었습니다. (로그: ${escapeHtml(hostBackupPath)}/backup.log)
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"다산제약 백업 시스템" <${smtpUser}>`,
      to: recipients,
      subject,
      html,
    });

    return { sent: true };
  } catch (mailErr: any) {
    console.error('[AutoBackup] Notification email failed:', mailErr);
    return { sent: false, error: mailErr?.message || '메일 발송 실패' };
  }
}

function escapeSqlValue(val: unknown): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NULL';
  if (typeof val === 'bigint') return val.toString();
  if (typeof val === 'boolean') return val ? '1' : '0';
  if (val instanceof Date) {
    if (Number.isNaN(val.getTime())) return 'NULL';
    return `'${val.toISOString().slice(0, 19).replace('T', ' ')}'`;
  }
  if (Buffer.isBuffer(val)) {
    return `X'${val.toString('hex')}'`;
  }
  const str = String(val)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\0/g, '\\0');
  return `'${str}'`;
}

async function generateDatabaseDump(): Promise<{ sqlDump: string; jsonDump: string; tableCount: number }> {
  const dbName = process.env.DB_DATABASE || 'dasan_homepage';
  const tablesRows = await query<any[]>('SHOW TABLES');
  const tableNames: string[] = tablesRows
    .map((row) => String(Object.values(row)[0] || ''))
    .filter((name) => /^[a-zA-Z0-9_]+$/.test(name));

  let sqlDump = `-- DASAN Automatic Database Backup (${dbName})\n`;
  sqlDump += `-- Generated At (KST): ${formatKoreanDateTime(Date.now())}\n\n`;
  sqlDump += `SET FOREIGN_KEY_CHECKS = 0;\n`;
  sqlDump += `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n`;
  sqlDump += `USE \`${dbName}\`;\n\n`;

  const dbData: Record<string, any[]> = {};

  for (const tableName of tableNames) {
    const createRes = await query<any[]>(`SHOW CREATE TABLE \`${tableName}\``);
    const createSql = createRes[0]?.['Create Table'];
    if (createSql) {
      sqlDump += `-- Table: ${tableName}\n`;
      sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
      sqlDump += `${createSql};\n\n`;
    }

    const rows = await query<any[]>(`SELECT * FROM \`${tableName}\``);
    dbData[tableName] = rows;

    if (rows.length > 0) {
      const cols = Object.keys(rows[0]);
      const colList = cols.map((c) => `\`${c}\``).join(', ');
      const chunkSize = 200;
      for (let i = 0; i < rows.length; i += chunkSize) {
        const chunk = rows.slice(i, i + chunkSize);
        const valuesSql = chunk
          .map((r) => `(${cols.map((c) => escapeSqlValue(r[c])).join(', ')})`)
          .join(',\n');
        sqlDump += `INSERT INTO \`${tableName}\` (${colList}) VALUES\n${valuesSql};\n`;
      }
      sqlDump += '\n';
    }
  }

  sqlDump += `SET FOREIGN_KEY_CHECKS = 1;\n`;

  return {
    sqlDump,
    jsonDump: JSON.stringify(dbData, null, 2),
    tableCount: tableNames.length,
  };
}

/**
 * Recursively add the entire DASAN folder to the zip archive while skipping
 * rebuildable caches (`node_modules`, `.next`, `.git`) and backup folders (`db/backups`, target dir).
 */
function appendDasanFolderToArchive(
  archive: any,
  sourceRoot: string,
  backupDirAbs: string
): number {
  let fileCount = 0;
  const resolvedRoot = path.resolve(/*turbopackIgnore: true*/ sourceRoot);
  const resolvedBackupDir = path.resolve(/*turbopackIgnore: true*/ backupDirAbs);

  const walk = (currentDir: string, relPrefix: string) => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(/*turbopackIgnore: true*/ currentDir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (EXCLUDED_TOP_DIRS.has(entry.name)) continue;

      const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (relPath === 'db/backups') continue;

      const fullPath = path.join(/*turbopackIgnore: true*/ currentDir, entry.name);
      const resolvedFull = path.resolve(/*turbopackIgnore: true*/ fullPath);

      // Never recurse into the backup destination directory itself
      if (
        resolvedFull === resolvedBackupDir ||
        resolvedFull.startsWith(resolvedBackupDir + path.sep)
      ) {
        continue;
      }

      if (entry.isSymbolicLink()) continue;

      if (entry.isDirectory()) {
        walk(fullPath, relPath);
      } else if (entry.isFile()) {
        if (entry.name.endsWith('.tmp.zip') || entry.name.endsWith('.swp')) continue;
        // Never bundle plaintext secret .env files into backup archives (keep .env.example template only)
        if (entry.name.startsWith('.env') && entry.name !== '.env.example') continue;
        archive.file(fullPath, { name: `DASAN/${relPath}` });
        fileCount++;
      }
    }
  };

  walk(resolvedRoot, '');
  return fileCount;
}

export function cleanupExpiredBackups(retentionDays: number): string[] {
  if (!isLinuxServerRuntime()) return [];
  const backupDir = getBackupDir();
  const cutoffMs = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  const deleted: string[] = [];

  try {
    const files = fs.readdirSync(/*turbopackIgnore: true*/ backupDir);
    for (const file of files) {
      if (!file.endsWith('.zip') && !file.endsWith('.sql')) continue;
      if (!isValidBackupFileName(file)) continue;
      if (!file.startsWith('auto_backup_') && !file.startsWith('server_backup_') && !file.startsWith('backup_')) {
        continue;
      }
      const fullPath = path.join(/*turbopackIgnore: true*/ backupDir, file);
      const stat = fs.statSync(/*turbopackIgnore: true*/ fullPath);
      if (stat.isFile() && stat.mtimeMs < cutoffMs) {
        fs.unlinkSync(/*turbopackIgnore: true*/ fullPath);
        deleted.push(file);
      }
    }
  } catch (err) {
    console.error('[AutoBackup] Cleanup failed:', err);
  }

  return deleted;
}

export function listServerBackupFiles(): ServerBackupFileInfo[] {
  if (!isLinuxServerRuntime()) return [];
  const backupDir = getBackupDir();
  try {
    if (!fs.existsSync(/*turbopackIgnore: true*/ backupDir)) return [];
    const files = fs.readdirSync(/*turbopackIgnore: true*/ backupDir);
    const items: ServerBackupFileInfo[] = [];

    for (const file of files) {
      if (!file.endsWith('.zip') && !file.endsWith('.sql')) continue;
      if (!isValidBackupFileName(file)) continue;
      const fullPath = path.join(/*turbopackIgnore: true*/ backupDir, file);
      const stat = fs.statSync(/*turbopackIgnore: true*/ fullPath);
      if (!stat.isFile()) continue;

      const kind: 'auto' | 'manual' | 'sql' = file.startsWith('auto_backup_')
        ? 'auto'
        : file.endsWith('.sql')
        ? 'sql'
        : 'manual';

      items.push({
        fileName: file,
        sizeBytes: stat.size,
        createdAtMs: Math.floor(stat.mtimeMs),
        formattedTime: formatKoreanDateTime(stat.mtimeMs),
        kind,
      });
    }

    items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return items;
  } catch (err) {
    console.error('[AutoBackup] Failed listing backup files:', err);
    return [];
  }
}

export interface RunServerBackupOptions {
  trigger: 'auto' | 'manual';
  username?: string;
  name?: string;
  ipAddress?: string;
  includeUploads?: boolean;
  retentionDays?: number;
  sendEmail?: boolean;
}

export interface RunServerBackupResult {
  fileName: string;
  filePath: string;
  sizeBytes: number;
  tableCount: number;
  folderFileCount: number;
  deletedExpired: string[];
  formattedTime: string;
  emailSent: boolean;
  emailError?: string;
}

export async function runServerBackup(
  options: RunServerBackupOptions
): Promise<RunServerBackupResult> {
  if (!isLinuxServerRuntime()) {
    throw new Error(
      `로컬 PC에는 백업 파일을 저장하지 않습니다. 리눅스 서버(${getHostBackupPathLabel()})에 배포된 관리자 페이지에서 자동/수동 저장됩니다.`
    );
  }

  if (globalForBackup.__dasanBackupRunning) {
    throw new Error('이미 백업 작업이 진행 중입니다. 잠시 후 다시 시도해 주세요.');
  }

  globalForBackup.__dasanBackupRunning = true;
  const kst = getKstParts(new Date());
  const nowFormatted = formatKoreanDateTime(Date.now());
  let schedule: AutoBackupSchedule = DEFAULT_AUTO_BACKUP_SCHEDULE;
  let filePath = '';
  let fileName = '';

  try {
    await ensureBackupLogsSchema();
    schedule = await getAutoBackupSchedule();
    const includeFullFolder = options.includeUploads ?? schedule.includeUploads;
    const retentionDays = options.retentionDays ?? schedule.retentionDays;
    const shouldEmail = options.sendEmail ?? schedule.notifyEnabled;
    const backupDir = getBackupDir();
    const sourceDir = getBackupSourceDir();

    const prefix = options.trigger === 'auto' ? 'auto_backup' : 'server_backup';
    fileName = `${prefix}_DASAN_${kst.timestamp}.zip`;
    filePath = path.join(/*turbopackIgnore: true*/ backupDir, fileName);

    const { sqlDump, jsonDump, tableCount } = await generateDatabaseDump();

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { ZipArchive } = require('archiver');
    let folderFileCount = 0;

    await new Promise<void>((resolve, reject) => {
      const output = fs.createWriteStream(/*turbopackIgnore: true*/ filePath);
      const archive = new ZipArchive({ zlib: { level: 6 } });

      output.on('close', () => resolve());
      output.on('error', (err: Error) => reject(err));
      archive.on('error', (err: Error) => reject(err));

      archive.pipe(output);
      archive.append(sqlDump, { name: `database/database_backup_${kst.timestamp}.sql` });
      archive.append(jsonDump, { name: 'database/database_backup.json' });

      if (includeFullFolder && fs.existsSync(/*turbopackIgnore: true*/ sourceDir)) {
        folderFileCount = appendDasanFolderToArchive(archive, sourceDir, backupDir);
      }

      archive.finalize();
    });

    const stat = fs.statSync(/*turbopackIgnore: true*/ filePath);
    try {
      fs.chmodSync(/*turbopackIgnore: true*/ filePath, 0o600);
    } catch {}
    const deletedExpired = cleanupExpiredBackups(retentionDays);
    const formattedTime = formatKoreanDateTime(stat.mtimeMs);

    let emailResult: { sent: boolean; error?: string } = { sent: false };
    if (shouldEmail) {
      emailResult = await sendBackupNotificationEmail({
        to: schedule.notifyEmail,
        success: true,
        trigger: options.trigger,
        formattedTime,
        dateDot: kst.dateDot,
        fileName,
        sizeBytes: stat.size,
        tableCount,
        folderFileCount,
        retentionDays,
        deletedExpired,
      });
    }

    const summaryMsg =
      `정상 저장 (${formatBytesHuman(stat.size)}, DB ${tableCount}개 테이블` +
      (folderFileCount > 0 ? ` + DASAN 전체 파일 ${folderFileCount.toLocaleString()}개` : '') +
      (deletedExpired.length > 0 ? `, ${retentionDays}일 경과 ${deletedExpired.length}건 자동 삭제` : '') +
      `)`;

    // 1. Persistent Linux server log file (/home/dspharm/DASAN_Backups/backup.log)
    appendBackupFileLog(
      `[SUCCESS] [${options.trigger.toUpperCase()}] file=${fileName} size=${formatBytesHuman(stat.size)} tables=${tableCount} files=${folderFileCount} retention=${retentionDays}d deleted=${deletedExpired.length} email=${
        emailResult.sent ? `sent(${schedule.notifyEmail})` : `skipped(${emailResult.error || 'off'})`
      }`
    );

    // 2. DB backup_logs record
    try {
      await query(
        `INSERT INTO backup_logs (username, name, type, ip_address, status, file_name, file_size, message, email_sent)
         VALUES (?, ?, ?, ?, 'success', ?, ?, ?, ?)`,
        [
          options.username || 'system',
          options.name || (options.trigger === 'auto' ? '자동 백업 스케줄러' : '최고관리자'),
          options.trigger === 'auto' ? 'auto_daily' : 'server_manual',
          options.ipAddress || 'Linux Server',
          fileName,
          stat.size,
          summaryMsg,
          emailResult.sent ? 1 : 0,
        ]
      );
    } catch (logErr) {
      console.error('[AutoBackup] Failed to insert success backup_logs row:', logErr);
    }

    console.log(`[AutoBackup] ${summaryMsg} -> ${fileName}`);

    return {
      fileName,
      filePath,
      sizeBytes: stat.size,
      tableCount,
      folderFileCount,
      deletedExpired,
      formattedTime,
      emailSent: emailResult.sent,
      emailError: emailResult.error,
    };
  } catch (err: any) {
    const errMsg = err?.message || String(err || '알 수 없는 오류');
    console.error('[AutoBackup] Backup failed:', err);

    if (filePath && fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
      try {
        fs.unlinkSync(/*turbopackIgnore: true*/ filePath);
      } catch {}
    }

    const shouldEmail = options.sendEmail ?? schedule.notifyEnabled;
    let emailResult: { sent: boolean; error?: string } = { sent: false };
    if (shouldEmail) {
      emailResult = await sendBackupNotificationEmail({
        to: schedule.notifyEmail || DEFAULT_NOTIFY_EMAIL,
        success: false,
        trigger: options.trigger,
        formattedTime: nowFormatted,
        dateDot: kst.dateDot,
        retentionDays: options.retentionDays ?? schedule.retentionDays,
        errorMessage: errMsg,
      });
    }

    appendBackupFileLog(
      `[FAILED] [${options.trigger.toUpperCase()}] error=${errMsg} email=${
        emailResult.sent
          ? `sent(${schedule.notifyEmail || DEFAULT_NOTIFY_EMAIL})`
          : `skipped(${emailResult.error || 'off'})`
      }`
    );

    try {
      await ensureBackupLogsSchema();
      await query(
        `INSERT INTO backup_logs (username, name, type, ip_address, status, file_name, file_size, message, email_sent)
         VALUES (?, ?, ?, ?, 'failed', ?, NULL, ?, ?)`,
        [
          options.username || 'system',
          options.name || (options.trigger === 'auto' ? '자동 백업 스케줄러' : '최고관리자'),
          options.trigger === 'auto' ? 'auto_daily' : 'server_manual',
          options.ipAddress || 'Linux Server',
          fileName || null,
          errMsg.slice(0, 500),
          emailResult.sent ? 1 : 0,
        ]
      );
    } catch (logErr) {
      console.error('[AutoBackup] Failed to insert failure backup_logs row:', logErr);
    }

    throw err;
  } finally {
    globalForBackup.__dasanBackupRunning = false;
  }
}

function hasTodayAutoBackup(ymd: string): boolean {
  if (!isLinuxServerRuntime()) return true;
  try {
    const backupDir = getBackupDir();
    if (!fs.existsSync(/*turbopackIgnore: true*/ backupDir)) return false;
    const files = fs.readdirSync(/*turbopackIgnore: true*/ backupDir);
    return files.some((f) => f.startsWith('auto_backup_') && f.includes(`_${ymd}_`) && f.endsWith('.zip'));
  } catch {
    return false;
  }
}

async function checkAndRunScheduledBackup() {
  if (!isLinuxServerRuntime() || globalForBackup.__dasanBackupRunning) return;

  try {
    const schedule = await getAutoBackupSchedule();
    if (!schedule.enabled) return;

    const kst = getKstParts(new Date());
    const reachedTargetTime =
      kst.hour > schedule.hour || (kst.hour === schedule.hour && kst.minute >= schedule.minute);

    if (!reachedTargetTime) return;
    if (hasTodayAutoBackup(kst.ymd)) return;
    if (globalForBackup.__dasanLastScheduledAttemptYmd === kst.ymd) return;
    globalForBackup.__dasanLastScheduledAttemptYmd = kst.ymd;

    await runServerBackup({
      trigger: 'auto',
      username: 'system',
      name: '자동 백업 스케줄러',
      ipAddress: 'Linux Server',
      includeUploads: schedule.includeUploads,
      retentionDays: schedule.retentionDays,
      sendEmail: schedule.notifyEnabled,
    });
  } catch (err) {
    console.error('[AutoBackup] Scheduled run error:', err);
  }
}

/**
 * Start the in-process daily backup scheduler ONLY on the Linux server (Docker / host).
 * Never saves backup files onto local Windows developer PCs or Vercel serverless.
 */
export function startAutoBackupScheduler() {
  if (!isLinuxServerRuntime() || process.env.DISABLE_AUTO_BACKUP === '1') {
    return;
  }
  if (globalForBackup.__dasanAutoBackupStarted) {
    return;
  }
  globalForBackup.__dasanAutoBackupStarted = true;

  console.log(
    `[AutoBackup] Daily Linux server full backup scheduler initialized (source: ${getBackupSourceDir()}, dest: ${getBackupDir()})`
  );

  const initialTimer = setTimeout(() => {
    checkAndRunScheduledBackup();
  }, 20_000);
  if (typeof initialTimer.unref === 'function') initialTimer.unref();

  const interval = setInterval(() => {
    checkAndRunScheduledBackup();
  }, 60_000);
  if (typeof interval.unref === 'function') interval.unref();
}
