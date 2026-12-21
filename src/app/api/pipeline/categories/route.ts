import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdminAuth } from '@/lib/auth';
import { logAdminActivity, buildUpdateSummary, type FieldChange } from '@/lib/auditLog';

const DEFAULT_CATEGORIES = '바이오신약|합성신약|제네릭';

export async function GET() {
  try {
    const results: any = await query('SELECT content FROM admin_contents WHERE page_key = ?', ['pipeline/categories']);
    if (results && results.length > 0 && results[0].content) {
      const raw = results[0].content;
      if (raw.startsWith('{')) {
        try {
          const parsed = JSON.parse(raw);
          return NextResponse.json({ 
            categories: parsed.categories || DEFAULT_CATEGORIES.split('|')
          });
        } catch (e) {
          // fallback to pipe split
        }
      }
      return NextResponse.json({ 
        categories: raw.split('|').filter(Boolean)
      });
    }
    
    // Return default if not set
    return NextResponse.json({ categories: DEFAULT_CATEGORIES.split('|') });
  } catch (err: any) {
    console.error('API Pipeline categories fetch error:', err);
    return NextResponse.json({ error: '데이터를 가져오는데 실패했습니다.', categories: DEFAULT_CATEGORIES.split('|') }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth(['super_admin', 'editor']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { categories } = await request.json();

    if (!categories || !Array.isArray(categories)) {
      return NextResponse.json({ error: '유효한 분류 목록이 제공되지 않았습니다.' }, { status: 400 });
    }

    const beforeRows = await query<any[]>(
      'SELECT content FROM admin_contents WHERE page_key = ?',
      ['pipeline/categories']
    );
    let beforeCats = DEFAULT_CATEGORIES.split('|');
    if (beforeRows.length > 0 && beforeRows[0].content) {
      const raw = String(beforeRows[0].content);
      if (raw.startsWith('{')) {
        try {
          beforeCats = JSON.parse(raw).categories || beforeCats;
        } catch {}
      } else {
        beforeCats = raw.split('|').filter(Boolean);
      }
    }

    const payload = JSON.stringify({ categories });

    // UPSERT logic using page_key
    const updateSql = `
      INSERT INTO admin_contents (page_key, page_title, content)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE content = VALUES(content)
    `;
    await query(updateSql, ['pipeline/categories', '파이프라인 분류 설정', payload]);

    if (auth.session) {
      const beforeStr = beforeCats.join(', ');
      const afterStr = categories.join(', ');
      const changes: FieldChange[] =
        beforeStr !== afterStr ? [{ field: '분류 목록', before: beforeStr, after: afterStr }] : [];
      await logAdminActivity({
        session: auth.session,
        action: 'UPDATE',
        menuPath: 'Innovation > 파이프라인 > 분류 설정',
        targetKey: 'pipeline/categories',
        targetLabel: '분류 목록',
        summary: buildUpdateSummary('Innovation > 파이프라인 > 분류 설정', changes),
        changes,
        request,
      });
    }

    return NextResponse.json({ message: '설정이 성공적으로 저장되었습니다.', categories });
  } catch (err: any) {
    console.error('API Pipeline categories update error:', err);
    return NextResponse.json({ error: '데이터를 저장하는데 실패했습니다.' }, { status: 500 });
  }
}
