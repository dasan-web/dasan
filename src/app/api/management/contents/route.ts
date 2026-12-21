import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getValidAdminSession, requireAdminAuth } from '@/lib/auth';
import { logAdminActivity, buildUpdateSummary } from '@/lib/auditLog';
import { diffAdminContent, getMenuPathForPageKey } from '@/lib/auditDiff';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const session = await getValidAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: '인증 세션이 만료되었습니다. 다시 로그인해 주세요.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const pageKey = searchParams.get('page_key');

    if (pageKey) {
      const results = await query('SELECT * FROM admin_contents WHERE page_key = ?', [pageKey]);
      if (results.length > 0) {
        return NextResponse.json(results[0]);
      }
      return NextResponse.json({ error: '해당 페이지 콘텐츠가 없습니다.' }, { status: 404 });
    }

    const allContents = await query('SELECT * FROM admin_contents ORDER BY page_key ASC');
    return NextResponse.json(allContents);
  } catch (err: any) {
    console.error('API Contents fetch error:', err);
    return NextResponse.json(
      { error: '콘텐츠를 가져오는데 실패했습니다.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminAuth(['super_admin', 'editor']);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error || '인증이 필요합니다.' }, { status: auth.status || 401 });
  }

  try {
    const { page_key, content, is_hidden } = await request.json();

    if (!page_key) {
      return NextResponse.json(
        { error: 'page_key는 필수 항목입니다.' },
        { status: 400 }
      );
    }

    const contentVal = content !== undefined && content !== null ? String(content) : '';
    const hasIsHidden = typeof is_hidden !== 'undefined';
    const isHiddenVal = is_hidden === true || is_hidden === 1 || is_hidden === '1' ? 1 : 0;

    // Fetch existing content before updating so we can compute exact field-level diffs
    const existingRows = await query<any[]>(
      'SELECT content, is_hidden FROM admin_contents WHERE page_key = ?',
      [page_key]
    );
    const existed = existingRows.length > 0;
    const beforeContent = existed ? String(existingRows[0].content || '') : '';
    const beforeHidden = existed ? Number(existingRows[0].is_hidden || 0) : null;

    if (hasIsHidden) {
      await query(
        `INSERT INTO admin_contents (page_key, page_title, content, is_hidden)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE content = ?, is_hidden = ?`,
        [page_key, page_key, contentVal, isHiddenVal, contentVal, isHiddenVal]
      );
    } else {
      await query(
        `INSERT INTO admin_contents (page_key, page_title, content)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE content = ?`,
        [page_key, page_key, contentVal, contentVal]
      );
    }

    const menuPath = getMenuPathForPageKey(page_key);
    const changes = diffAdminContent(
      page_key,
      beforeContent,
      contentVal,
      hasIsHidden ? (beforeHidden ?? 0) : null,
      hasIsHidden ? isHiddenVal : null
    );
    const targetLabel = changes.length > 0 ? changes[0].field : menuPath;
    const summary = existed
      ? buildUpdateSummary(menuPath, changes)
      : changes.length > 0
      ? buildUpdateSummary(menuPath, changes)
      : `${menuPath} 신규 등록`;

    await logAdminActivity({
      session: auth.session,
      action: existed ? 'UPDATE' : 'CREATE',
      menuPath,
      targetKey: page_key,
      targetLabel,
      summary,
      changes,
      request,
    });

    return NextResponse.json({ message: '콘텐츠가 성공적으로 수정되었습니다.' });
  } catch (err: any) {
    console.error('API Contents update error:', err);
    return NextResponse.json(
      { error: '콘텐츠 수정 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
