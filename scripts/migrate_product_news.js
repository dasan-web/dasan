const fs = require('fs');
const path = require('path');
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

const CSV_PATH = process.argv[2] || 'C:/Users/송주섭-PC/Desktop/Changedata_20261207.csv';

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

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r') {
        if (text[i + 1] === '\n') i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function classifySubCategory(title) {
  if (title.includes('허가')) return '허가변경';
  if (title.includes('낱알') || title.includes('성상') || title.includes('식별')) return '낱알변경';
  if (title.includes('신제품') || title.includes('출시') || title.includes('런칭')) return '신제품';
  return '기타변경';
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

function parseRecords(csvPath) {
  const raw = fs.readFileSync(csvPath, 'utf8');
  const rows = parseCSV(raw);
  const records = [];
  let current = null;

  for (const r of rows) {
    const idStr = (r[0] || '').replace(/^\uFEFF/, '').trim();
    if (r[1] === 'change' && /^\d+$/.test(idStr)) {
      if (current) records.push(current);
      current = {
        legacyId: parseInt(idStr, 10),
        title: (r[16] || '').trim(),
        content: r[17] || '',
        tail: r.slice(18),
      };
    } else if (current) {
      const hIdx = r.findIndex((v) => v === 'H');
      if (hIdx === -1) {
        current.content += r[0] || '';
      } else {
        const contentEndIdx = hIdx - 7;
        const contentParts = r.slice(0, contentEndIdx + 1);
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
    const hIdx = rec.tail.findIndex((v) => v === 'H');
    let views = 0;
    let ts = 0;
    let origFile = null;

    if (hIdx !== -1) {
      origFile = (rec.tail[hIdx + 14] || '').trim() || null;
      views = parseInt(rec.tail[hIdx + 30] || '0', 10) || 0;
      ts = parseInt(rec.tail[hIdx + 34] || '0', 10) || 0;
    }

    const createdAt = ts > 0 ? new Date(ts * 1000) : new Date();
    const content = sanitizeTruncatedImg(rec.content.trim());

    return {
      legacyId: rec.legacyId,
      category: 'product',
      sub_category: classifySubCategory(rec.title),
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
  const records = parseRecords(CSV_PATH);
  console.log(`CSV 파싱 완료: 총 ${records.length}건`);

  const counts = {};
  for (const r of records) {
    counts[r.sub_category] = (counts[r.sub_category] || 0) + 1;
  }
  console.log('세부 카테고리 분포:', counts);

  let conn;
  try {
    conn = await mysql.createConnection(dbConfig);
    console.log('DB 연결 성공:', dbConfig.host, dbConfig.database);

    // Ensure content column can store >65KB HTML with embedded images
    await conn.query('ALTER TABLE news MODIFY COLUMN content MEDIUMTEXT NOT NULL');
    console.log('news.content 컬럼을 MEDIUMTEXT로 변경 완료');

    await conn.beginTransaction();

    // Remove existing placeholder product news rows
    const [delRes] = await conn.query("DELETE FROM news WHERE category = 'product'");
    console.log(`기존 product 뉴스 삭제: ${delRes.affectedRows}건`);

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
