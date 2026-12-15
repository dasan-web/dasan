const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const mysql = require('mysql2/promise');

// Load .env.local
const envPath = path.resolve(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envLines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of envLines) {
    const m = line.match(/^\s*([^#=]+?)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const XLSX_PATH = args.find((a) => !a.startsWith('--'));

if (!XLSX_PATH) {
  console.error('사용법: node scripts/migrate_press_news.js <보도자료.xlsx 경로> [--dry-run]');
  process.exit(1);
}

const host = process.env.DB_HOST || 'localhost';
const isLocal = host === 'localhost' || host === '127.0.0.1';

const dbConfig = {
  host,
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
  user: process.env.DB_USER || '',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'dasan_homepage',
  ssl: isLocal
    ? undefined
    : {
        minVersion: 'TLSv1.2',
        rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
      },
};

function decodeHtmlEntities(str) {
  return String(str ?? '')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();
}

function normalizeTitleKey(title) {
  return decodeHtmlEntities(title).replace(/\s+/g, ' ').trim();
}

function sanitizeTruncatedImg(html) {
  const lastLt = html.lastIndexOf('<');
  const lastGt = html.lastIndexOf('>');
  if (lastLt > lastGt) {
    const tail = html.slice(lastLt);
    if (/^<img\b/i.test(tail)) {
      return html + '" />';
    }
  }
  return html;
}

function cleanLegacyContent(html) {
  let out = sanitizeTruncatedImg(String(html ?? '').trim());
  // Remove broken local file:/// Word clip images
  out = out.replace(/<img\b[^>]*\bsrc\s*=\s*["']file:\/\/\/[^"']*["'][^>]*>/gi, '');
  // Fix accidental doubled protocol like http://http://...
  out = out.replace(/https?:\/\/(https?:\/\/)/gi, '$1');
  return out;
}

function parseExcelRecords(xlsxPath) {
  if (!fs.existsSync(xlsxPath)) {
    throw new Error(`엑셀 파일을 찾을 수 없습니다: ${xlsxPath}`);
  }

  const wb = XLSX.readFile(xlsxPath);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: true });

  const records = [];
  let current = null;

  for (const r of rows) {
    const idStr = String(r[0] ?? '').replace(/^\uFEFF/, '').trim();
    const boardCode = String(r[1] ?? '').trim();

    if (boardCode === 'news' && /^\d+$/.test(idStr)) {
      if (current) records.push(current);
      current = {
        legacyId: parseInt(idStr, 10),
        title: decodeHtmlEntities(r[16] ?? ''), // Col Q
        content: String(r[17] ?? ''), // Col R
        tail: r.slice(18),
      };
    } else if (current) {
      const hIdx = r.findIndex((v) => String(v ?? '').trim() === 'H');
      if (hIdx === -1) {
        current.content += String(r[0] ?? '');
      } else {
        const contentEndIdx = hIdx - 7;
        const contentParts = r.slice(0, contentEndIdx + 1).map((v) => String(v ?? ''));
        let joined = contentParts.join(',');
        if (joined.endsWith('"') && !joined.endsWith('""')) {
          joined = joined.slice(0, -1);
        }
        joined = joined.replace(/""/g, '"');
        current.content += joined;
        current.tail = r.slice(contentEndIdx + 1);
      }
    }
  }
  if (current) records.push(current);

  return records.map((rec) => {
    const hIdx = rec.tail.findIndex((v) => String(v ?? '').trim() === 'H');
    let views = 0;
    let ts = 0;
    let origFile = null;

    if (hIdx !== -1) {
      // On normal row: Y(24)='H' -> tail[6]; AM(38)=origFile (+14); BC(54)=views (+30); BG(58)=timestamp (+34)
      origFile = String(rec.tail[hIdx + 14] ?? '').trim() || null;
      views = parseInt(String(rec.tail[hIdx + 30] ?? '0'), 10) || 0;
      ts = parseInt(String(rec.tail[hIdx + 34] ?? '0'), 10) || 0;
    }

    const createdAt = ts > 0 ? new Date(ts * 1000) : new Date();
    const content = cleanLegacyContent(rec.content);

    return {
      legacyId: rec.legacyId,
      category: 'press',
      sub_category: '보도자료',
      title: rec.title,
      content,
      views,
      file_url: null,
      file_name: origFile,
      created_at: createdAt,
    };
  });
}

async function migrate() {
  const records = parseExcelRecords(XLSX_PATH);
  console.log(`엑셀 파싱 완료: 총 ${records.length}건`);

  // Basic integrity checks before touching DB
  const badTitle = records.filter((r) => !r.title || r.title.length > 200);
  const badContent = records.filter((r) => !r.content);
  const badDate = records.filter((r) => Number.isNaN(r.created_at.getTime()));
  const unclosedImg = records.filter((r) => r.content.lastIndexOf('<') > r.content.lastIndexOf('>'));

  console.log('무결성 검사:', {
    badTitle: badTitle.length,
    badContent: badContent.length,
    badDate: badDate.length,
    unclosedImg: unclosedImg.length,
  });

  if (badTitle.length || badDate.length) {
    console.error('무결성 검사 실패:', { badTitle, badDate });
    process.exit(1);
  }

  // Verify the 5 stitched split records
  for (const id of [5165, 5469, 5594, 5595, 5596]) {
    const r = records.find((x) => x.legacyId === id);
    if (r) {
      console.log(
        `  [Split Check] id=${r.legacyId} | date=${r.created_at.toISOString()} | views=${r.views} | len=${r.content.length} | end=${JSON.stringify(r.content.slice(-30))} | title=${r.title}`
      );
    }
  }

  const sortedPreview = [...records].sort((a, b) => b.created_at - a.created_at);
  console.log('최신 3건:');
  for (const r of sortedPreview.slice(0, 3)) {
    console.log(`  ${r.created_at.toISOString().slice(0, 10)} | views=${r.views} | ${r.title}`);
  }
  console.log('가장 오래된 3건:');
  for (const r of sortedPreview.slice(-3)) {
    console.log(`  ${r.created_at.toISOString().slice(0, 10)} | views=${r.views} | ${r.title}`);
  }

  if (DRY_RUN) {
    console.log('--dry-run 모드이므로 DB 변경 없이 종료합니다.');
    return;
  }

  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);
    console.log('DB 연결 성공:', dbConfig.host, dbConfig.database);

    // Ensure content column can store >65KB HTML with embedded images
    await conn.query('ALTER TABLE news MODIFY COLUMN content MEDIUMTEXT NOT NULL');

    // Preserve existing Cloudinary file_url / file_name from manually uploaded press rows if titles match
    const [existingRows] = await conn.query(
      "SELECT title, file_url, file_name FROM news WHERE category = 'press' AND file_url IS NOT NULL AND file_url <> ''"
    );
    const existingAttachmentByTitle = new Map();
    for (const row of existingRows) {
      existingAttachmentByTitle.set(normalizeTitleKey(row.title), {
        file_url: row.file_url,
        file_name: row.file_name,
      });
    }

    let preservedAttachments = 0;
    for (const r of records) {
      const matched = existingAttachmentByTitle.get(normalizeTitleKey(r.title));
      if (matched) {
        r.file_url = matched.file_url;
        r.file_name = matched.file_name || r.file_name;
        preservedAttachments++;
      }
    }
    console.log(`기존 Cloudinary 첨부 이미지 보존: ${preservedAttachments}건`);

    await conn.beginTransaction();

    const [delRes] = await conn.query("DELETE FROM news WHERE category = 'press'");
    console.log(`기존 press 보도자료 삭제: ${delRes.affectedRows}건`);

    const insertSql = `
      INSERT INTO news (category, sub_category, title, content, views, file_url, file_name, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    let inserted = 0;
    for (const r of records) {
      await conn.query(insertSql, [
        r.category,
        r.sub_category,
        r.title,
        r.content,
        r.views,
        r.file_url,
        r.file_name,
        r.created_at,
      ]);
      inserted++;
    }

    await conn.commit();
    console.log(`마이그레이션 완료! 총 ${inserted}건 삽입됨.`);
  } catch (err) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {}
    }
    console.error('마이그레이션 실패:', err);
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

migrate();
