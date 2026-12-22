const mysql = require('mysql2/promise');
const nodemailer = require('nodemailer');
const { ZipArchive } = require('archiver');
const fs = require('fs');
const path = require('path');

if (process.platform !== 'linux' && process.env.ALLOW_LOCAL_BACKUP !== '1') {
  console.error(
    '[SKIP] 로컬 PC에는 백업을 저장하지 않습니다. 리눅스 서버(/home/dspharm/DASAN_Backups)에서 실행해 주세요.'
  );
  process.exit(0);
}

// Manually parse .env.local if env vars are not already injected
const sourceDir = process.env.BACKUP_SOURCE_DIR?.trim() || '/home/dspharm/DASAN';
const envPath = path.join(sourceDir, '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx > 0) {
        const key = trimmed.slice(0, idx).trim();
        const value = trimmed.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    }
  });
}

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '3306', 10);
const dbUser = process.env.DB_USER || '';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_DATABASE || 'dasan_homepage';
const isLocal = dbHost === 'localhost' || dbHost === '127.0.0.1';
const retentionDays = parseInt(process.env.AUTO_BACKUP_RETENTION_DAYS || '7', 10);
const notifyEmail = (process.env.AUTO_BACKUP_NOTIFY_EMAIL || 'jssong@dspharm.com').trim();
const backupDir = process.env.BACKUP_DIR?.trim() || '/home/dspharm/DASAN_Backups';

if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });
}
try {
  fs.chmodSync(backupDir, 0o700);
} catch {}

const EXCLUDED_DIRS = new Set(['node_modules', '.next', '.git', 'temp_home']);

function getKstInfo() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const map = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const hour = map.hour === '24' ? '00' : map.hour;
  const koTime = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: true,
  }).format(new Date());
  return {
    timestamp: `${map.year}${map.month}${map.day}_${hour}${map.minute}${map.second}`,
    dateDot: `${map.year}.${map.month}.${map.day}.`,
    koTime,
  };
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function appendFileLog(entry) {
  try {
    const logPath = path.join(backupDir, 'backup.log');
    fs.appendFileSync(logPath, `[${getKstInfo().koTime}] ${entry}\n`, 'utf8');
  } catch (e) {
    console.error('Failed to write backup.log:', e.message);
  }
}

async function sendAlertEmail({ success, dateDot, koTime, fileName, sizeBytes, tableCount, fileCount, deletedCount, errorMessage }) {
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASSWORD || '').trim();
  const smtpHost = (process.env.SMTP_HOST || 'smtp.mailplug.co.kr').trim();
  const smtpPort = parseInt((process.env.SMTP_PORT || '465').trim(), 10);
  if (!smtpUser || !smtpPass || !notifyEmail) return false;

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    const subject = success
      ? `[다산제약 백업 성공] ${dateDot} 매일 자동 전체 백업 완료`
      : `[다산제약 백업 실패] ${dateDot} 매일 자동 전체 백업 오류 발생`;
    const body = success
      ? `<p><strong>다산제약 리눅스 서버 Daily 전체 백업이 정상 완료되었습니다.</strong></p>
         <ul>
           <li>실행 일시(KST): ${koTime}</li>
           <li>저장 파일명: ${fileName}</li>
           <li>용량 / 구성: ${formatSize(sizeBytes)} (DB ${tableCount}개 테이블 + DASAN 전체 파일 ${fileCount}개)</li>
           <li>백업 대상: ${sourceDir} + DB 전체</li>
           <li>리눅스 저장 경로: ${backupDir}</li>
           <li>보관 정책: 최근 ${retentionDays}일 보관 (만료 자동 삭제: ${deletedCount}건)</li>
         </ul>`
      : `<p><strong style="color:#dc2626">다산제약 리눅스 서버 Daily 전체 백업 중 오류가 발생했습니다.</strong></p>
         <ul>
           <li>발생 일시(KST): ${koTime}</li>
           <li>오류 내용: ${errorMessage}</li>
         </ul>`;
    await transporter.sendMail({
      from: `"다산제약 백업 시스템" <${smtpUser}>`,
      to: notifyEmail,
      subject,
      html: body,
    });
    return true;
  } catch (e) {
    console.error('Failed to send backup email:', e.message);
    return false;
  }
}

function escapeSqlValue(val) {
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
  const escaped = String(val)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\0/g, '\\0');
  return `'${escaped}'`;
}

function appendFolderFiltered(archive, rootDir, destDir) {
  let count = 0;
  const resolvedRoot = path.resolve(rootDir);
  const resolvedDest = path.resolve(destDir);

  function walk(dir, relPrefix) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (rel === 'db/backups') continue;
      const full = path.join(dir, entry.name);
      const resolvedFull = path.resolve(full);
      if (resolvedFull === resolvedDest || resolvedFull.startsWith(resolvedDest + path.sep)) continue;
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        walk(full, rel);
      } else if (entry.isFile()) {
        // Never bundle plaintext secret .env files into backup archives (keep .env.example template only)
        if (entry.name.startsWith('.env') && entry.name !== '.env.example') continue;
        archive.file(full, { name: `DASAN/${rel}` });
        count++;
      }
    }
  }

  walk(resolvedRoot, '');
  return count;
}

const kst = getKstInfo();
const backupFileName = `auto_backup_DASAN_${kst.timestamp}.zip`;
const backupFilePath = path.join(backupDir, backupFileName);

async function runBackup() {
  console.log(`[${new Date().toISOString()}] Starting Linux full daily backup (${sourceDir} -> ${backupDir})...`);

  let connection;
  try {
    connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      database: dbName,
      ssl: isLocal
        ? undefined
        : {
            minVersion: 'TLSv1.2',
            rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
          },
    });

    let sqlDump = `-- DASAN Full Daily Database Backup (${dbName})\n`;
    sqlDump += `-- Timestamp (KST): ${kst.timestamp}\n\n`;
    sqlDump += `SET FOREIGN_KEY_CHECKS = 0;\n`;
    sqlDump += `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n`;
    sqlDump += `USE \`${dbName}\`;\n\n`;

    const [tables] = await connection.query('SHOW TABLES');
    const tableNames = tables
      .map((row) => String(Object.values(row)[0] || ''))
      .filter((name) => /^[a-zA-Z0-9_]+$/.test(name));

    const dbData = {};
    for (const tableName of tableNames) {
      sqlDump += `-- Table structure for \`${tableName}\`\n`;
      sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
      const [createRes] = await connection.query(`SHOW CREATE TABLE \`${tableName}\``);
      sqlDump += `${createRes[0]['Create Table']};\n\n`;

      const [rows] = await connection.query(`SELECT * FROM \`${tableName}\``);
      dbData[tableName] = rows;
      if (rows.length > 0) {
        const cols = Object.keys(rows[0]);
        const colList = cols.map((col) => `\`${col}\``).join(', ');
        for (let i = 0; i < rows.length; i += 200) {
          const chunk = rows.slice(i, i + 200);
          const rowValues = chunk.map(
            (row) => `(${cols.map((col) => escapeSqlValue(row[col])).join(', ')})`
          );
          sqlDump += `INSERT INTO \`${tableName}\` (${colList}) VALUES\n${rowValues.join(',\n')};\n`;
        }
        sqlDump += '\n';
      }
    }
    sqlDump += `SET FOREIGN_KEY_CHECKS = 1;\n`;

    let fileCount = 0;
    await new Promise((resolve, reject) => {
      const output = fs.createWriteStream(backupFilePath);
      const archive = new ZipArchive({ zlib: { level: 6 } });
      output.on('close', resolve);
      output.on('error', reject);
      archive.on('error', reject);
      archive.pipe(output);
      archive.append(sqlDump, { name: `database/database_backup_${kst.timestamp}.sql` });
      archive.append(JSON.stringify(dbData, null, 2), { name: 'database/database_backup.json' });
      if (fs.existsSync(sourceDir)) {
        fileCount = appendFolderFiltered(archive, sourceDir, backupDir);
      }
      archive.finalize();
    });

    const stat = fs.statSync(backupFilePath);
    try {
      fs.chmodSync(backupFilePath, 0o600);
    } catch {}

    // 7-day auto cleanup
    const cutoffTime = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
    let deletedCount = 0;
    for (const file of fs.readdirSync(backupDir)) {
      if (!file.endsWith('.zip') && !file.endsWith('.sql')) continue;
      const full = path.join(backupDir, file);
      const fstat = fs.statSync(full);
      if (fstat.isFile() && fstat.mtimeMs < cutoffTime) {
        fs.unlinkSync(full);
        deletedCount++;
      }
    }

    const emailSent = await sendAlertEmail({
      success: true,
      dateDot: kst.dateDot,
      koTime: kst.koTime,
      fileName: backupFileName,
      sizeBytes: stat.size,
      tableCount: tableNames.length,
      fileCount,
      deletedCount,
    });

    appendFileLog(
      `[SUCCESS] [CRON] file=${backupFileName} size=${formatSize(stat.size)} tables=${tableNames.length} files=${fileCount} retention=${retentionDays}d deleted=${deletedCount} email=${emailSent ? `sent(${notifyEmail})` : 'skipped'}`
    );

    try {
      await connection.execute(
        `INSERT INTO backup_logs (username, name, type, ip_address, status, file_name, file_size, message, email_sent)
         VALUES (?, ?, ?, ?, 'success', ?, ?, ?, ?)`,
        [
          'system',
          'Linux Cron 백업',
          'auto_daily',
          'Linux Server',
          backupFileName,
          stat.size,
          `정상 저장 (${formatSize(stat.size)}, DB ${tableNames.length}개 테이블 + DASAN 전체 파일 ${fileCount}개, ${retentionDays}일 경과 ${deletedCount}건 삭제)`,
          emailSent ? 1 : 0,
        ]
      );
    } catch (logErr) {
      console.error('Failed to log backup to backup_logs:', logErr.message);
    }

    console.log(`Full daily backup completed: ${backupFilePath} (${formatSize(stat.size)})`);
  } catch (err) {
    const errMsg = err?.message || String(err);
    console.error('Backup failed:', err);
    if (fs.existsSync(backupFilePath)) {
      try {
        fs.unlinkSync(backupFilePath);
      } catch {}
    }
    const emailSent = await sendAlertEmail({
      success: false,
      dateDot: kst.dateDot,
      koTime: kst.koTime,
      errorMessage: errMsg,
    });
    appendFileLog(`[FAILED] [CRON] error=${errMsg} email=${emailSent ? `sent(${notifyEmail})` : 'skipped'}`);
    if (connection) {
      try {
        await connection.execute(
          `INSERT INTO backup_logs (username, name, type, ip_address, status, file_name, file_size, message, email_sent)
           VALUES (?, ?, ?, ?, 'failed', ?, NULL, ?, ?)`,
          ['system', 'Linux Cron 백업', 'auto_daily', 'Linux Server', backupFileName, errMsg.slice(0, 500), emailSent ? 1 : 0]
        );
      } catch {}
    }
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
}

runBackup();
