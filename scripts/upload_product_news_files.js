const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { v2: cloudinary } = require('cloudinary');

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

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const CSV_PATH = process.argv[2] || 'C:/Users/송주섭-PC/Desktop/Changedata_20261207.csv';
const CHANGE_DIR = path.resolve(__dirname, '..', 'change');
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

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

function parseCsvFileMappings(csvPath) {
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
        tail: r.slice(18),
      };
    } else if (current) {
      const hIdx = r.findIndex((v) => v === 'H');
      if (hIdx !== -1) {
        current.tail = r.slice(hIdx - 6);
      }
    }
  }
  if (current) records.push(current);

  const mappings = [];
  for (const rec of records) {
    const hIdx = rec.tail.findIndex((v) => v === 'H');
    if (hIdx === -1) continue;
    const aaFile = (rec.tail[hIdx + 2] || '').trim();
    const amFile = (rec.tail[hIdx + 14] || '').trim();
    const ts = parseInt(rec.tail[hIdx + 34] || '0', 10) || 0;
    if (!aaFile) continue;
    mappings.push({
      legacyId: rec.legacyId,
      title: rec.title,
      ts,
      aaFile,
      amFile: amFile || aaFile,
    });
  }
  return mappings;
}

function getEffectiveExt(aaFile, amFile) {
  const amExt = path.extname(amFile || '').toLowerCase();
  const aaExt = path.extname(aaFile || '').toLowerCase();
  if (amExt && amExt.length >= 3 && amExt.length <= 6) return amExt;
  if (aaExt === '.wpx') return '.hwpx';
  if (aaExt === '.lsx') return '.xlsx';
  return aaExt;
}

async function uploadFile(filePath, aaFile, amFile) {
  const ext = getEffectiveExt(aaFile, amFile);
  const isImage = IMAGE_EXTENSIONS.has(ext);
  const base = path.basename(aaFile, path.extname(aaFile)).replace(/[^a-zA-Z0-9._-]/g, '_');
  const publicId = isImage ? base : `${base}${ext}`;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await cloudinary.uploader.upload(filePath, {
        folder: 'dasan/product-news',
        resource_type: isImage ? 'image' : 'raw',
        public_id: publicId,
        overwrite: true,
        unique_filename: false,
        use_filename: false,
      });
      return res.secure_url;
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

async function main() {
  const mappings = parseCsvFileMappings(CSV_PATH);
  console.log(`CSV 첨부파일 대상: ${mappings.length}건`);

  const pool = mysql.createPool({ ...dbConfig, connectionLimit: 6 });

  try {
    const [dbRows] = await pool.query(
      "SELECT id, title, file_name, file_url, UNIX_TIMESTAMP(created_at) as ts FROM news WHERE category = 'product'"
    );
    console.log(`DB product 뉴스 행 수: ${dbRows.length}건`);

    // Build lookup map by title + file_name (and fallback title + ts)
    const rowMap = new Map();
    for (const row of dbRows) {
      const key1 = `${row.title}||${row.file_name || ''}`;
      if (!rowMap.has(key1)) rowMap.set(key1, []);
      rowMap.get(key1).push(row);
    }

    const tasks = [];
    const missingFiles = [];
    const unmatchedRows = [];

    for (const m of mappings) {
      const localPath = path.join(CHANGE_DIR, m.aaFile);
      if (!fs.existsSync(localPath)) {
        missingFiles.push({ legacyId: m.legacyId, aaFile: m.aaFile, amFile: m.amFile });
        continue;
      }

      const key1 = `${m.title}||${m.amFile}`;
      const candidates = rowMap.get(key1) || [];
      let matched = candidates.find((c) => !c._assigned && Math.abs((c.ts || 0) - m.ts) <= 86400);
      if (!matched) matched = candidates.find((c) => !c._assigned);

      if (!matched) {
        unmatchedRows.push({ legacyId: m.legacyId, title: m.title, aaFile: m.aaFile });
        continue;
      }

      matched._assigned = true;
      if (matched.file_url) {
        continue; // Already uploaded
      }

      tasks.push({
        dbId: matched.id,
        localPath,
        aaFile: m.aaFile,
        amFile: m.amFile,
      });
    }

    console.log(
      `업로드 대기: ${tasks.length}건 | change 폴더에 없음: ${missingFiles.length}건 | DB 미매칭: ${unmatchedRows.length}건`
    );

    let uploaded = 0;
    let failed = 0;
    const errors = [];
    const CONCURRENCY = 5;
    let cursor = 0;

    async function worker() {
      while (cursor < tasks.length) {
        const idx = cursor++;
        const t = tasks[idx];
        try {
          const url = await uploadFile(t.localPath, t.aaFile, t.amFile);
          await pool.query('UPDATE news SET file_url = ?, file_name = ? WHERE id = ?', [
            url,
            t.amFile,
            t.dbId,
          ]);
          uploaded++;
          if (uploaded % 25 === 0 || uploaded === tasks.length) {
            console.log(`진행률: ${uploaded}/${tasks.length} 완료`);
          }
        } catch (err) {
          failed++;
          errors.push({ dbId: t.dbId, aaFile: t.aaFile, error: err.message });
          console.error(`업로드 실패 (${t.aaFile}):`, err.message);
        }
      }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

    console.log('\n=== 업로드 요약 ===');
    console.log(`성공: ${uploaded}건`);
    console.log(`실패: ${failed}건`);
    console.log(`change 폴더 누락: ${missingFiles.length}건`);
    if (missingFiles.length > 0) {
      console.log('누락 목록:', missingFiles);
    }
    if (errors.length > 0) {
      console.log('실패 목록:', errors);
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
