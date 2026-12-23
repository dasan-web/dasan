import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdminAuth } from '@/lib/auth';
import { isAllowedDownloadUrl } from '@/lib/secureLink';
import { logAdminActivity, buildUpdateSummary, normalizeDisplayValue } from '@/lib/auditLog';
import { diffRecordFields, getMenuPathForNewsCategory } from '@/lib/auditDiff';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    let selectSql = 'SELECT * FROM news';
    const params: any[] = [];

    if (category) {
      selectSql += ' WHERE category = ?';
      params.push(category);
    }

    selectSql += ' ORDER BY created_at DESC LIMIT 1000';

    const newsItems = await query(selectSql, params);
    return NextResponse.json(newsItems);
  } catch (err: any) {
    console.error('API News fetch error:', err);
    return NextResponse.json(
      { error: '뉴스 기사를 가져오는데 실패했습니다.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth(['super_admin', 'editor', 'connect_editor'], {
    allowMkkimIrNews: true,
  });
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error || '인증이 필요합니다.' }, { status: auth.status || 401 });
  }

  try {
    const { category, sub_category, title, content, file_url, file_name } = await request.json();

    if (auth.session.username === 'mkkim' && category !== 'ir') {
      return NextResponse.json(
        { error: 'IR News 게시글만 등록할 수 있는 권한입니다.' },
        { status: 403 }
      );
    }

    if (auth.session.role === 'connect_editor') {
      if (category !== 'press' && category !== 'media') {
        return NextResponse.json(
          { error: '뉴스룸(보도자료/홍보자료실) 글만 등록할 수 있는 권한입니다.' },
          { status: 403 }
        );
      }
    }

    if (!category || !title || (category !== 'media' && !content)) {
      return NextResponse.json(
        { error: '카테고리, 제목은 필수 입력 사항입니다.' },
        { status: 400 }
      );
    }

    if (file_url && String(file_url).trim() && !isAllowedDownloadUrl(String(file_url))) {
      return NextResponse.json(
        { error: '허용되지 않은 첨부파일 경로입니다.' },
        { status: 400 }
      );
    }

    const insertSql = `
      INSERT INTO news (category, sub_category, title, content, views, file_url, file_name)
      VALUES (?, ?, ?, ?, 0, ?, ?)
    `;
    const result = await query(insertSql, [
      category,
      sub_category || '신제품',
      title,
      content || '',
      file_url || null,
      file_name || null,
    ]);

    const menuPath = getMenuPathForNewsCategory(category);
    await logAdminActivity({
      session: auth.session,
      action: 'CREATE',
      menuPath,
      targetKey: `news:${result.insertId}`,
      targetLabel: String(title),
      summary: `${menuPath} > 신규 게시글 등록 (${normalizeDisplayValue(title)})`,
      changes: [
        { field: '제목', before: '', after: normalizeDisplayValue(title) },
        ...(sub_category ? [{ field: '구분', before: '', after: normalizeDisplayValue(sub_category) }] : []),
        ...(file_name ? [{ field: '첨부파일', before: '', after: normalizeDisplayValue(file_name) }] : []),
      ],
      request,
    });

    return NextResponse.json({
      message: '뉴스/공시글이 성공적으로 등록되었습니다.',
      id: result.insertId,
    });
  } catch (err: any) {
    console.error('API News creation error:', err);
    return NextResponse.json(
      { error: '글 등록 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminAuth(['super_admin', 'editor', 'connect_editor'], {
    allowMkkimIrNews: true,
  });
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error || '인증이 필요합니다.' }, { status: auth.status || 401 });
  }

  try {
    const { id, category, sub_category, title, content, views, file_url, file_name } = await request.json();

    if (!id || !category || !title || (category !== 'media' && !content)) {
      return NextResponse.json(
        { error: 'ID 및 필수 입력 사항 누락' },
        { status: 400 }
      );
    }

    if (file_url && String(file_url).trim() && !isAllowedDownloadUrl(String(file_url))) {
      return NextResponse.json(
        { error: '허용되지 않은 첨부파일 경로입니다.' },
        { status: 400 }
      );
    }

    const existingRows = await query<any[]>('SELECT * FROM news WHERE id = ?', [id]);
    const beforeNews = existingRows[0] || null;

    if (auth.session.username === 'mkkim') {
      // Verify BOTH requested category AND existing DB row category to prevent cross-category overwrite
      if (category !== 'ir') {
        return NextResponse.json(
          { error: 'IR News 게시글만 수정할 수 있는 권한입니다.' },
          { status: 403 }
        );
      }
      if (!beforeNews) {
        return NextResponse.json({ error: '수정할 글을 찾을 수 없습니다.' }, { status: 404 });
      }
      if (beforeNews.category !== 'ir') {
        return NextResponse.json(
          { error: 'IR News 게시글만 수정할 수 있는 권한입니다.' },
          { status: 403 }
        );
      }
    }

    if (auth.session.role === 'connect_editor') {
      // Verify BOTH requested category AND existing DB row category to prevent cross-category overwrite
      if (category !== 'press' && category !== 'media') {
        return NextResponse.json(
          { error: '뉴스룸(보도자료/홍보자료실) 글만 수정할 수 있는 권한입니다.' },
          { status: 403 }
        );
      }
      if (!beforeNews) {
        return NextResponse.json({ error: '수정할 글을 찾을 수 없습니다.' }, { status: 404 });
      }
      if (beforeNews.category !== 'press' && beforeNews.category !== 'media') {
        return NextResponse.json(
          { error: '뉴스룸(보도자료/홍보자료실) 글만 수정할 수 있는 권한입니다.' },
          { status: 403 }
        );
      }
    }

    const updateSql = `
      UPDATE news
      SET category = ?, sub_category = ?, title = ?, content = ?, views = ?, file_url = ?, file_name = ?
      WHERE id = ?
    `;
    await query(updateSql, [
      category,
      sub_category || '신제품',
      title,
      content || '',
      views || 0,
      file_url || null,
      file_name || null,
      id,
    ]);

    const menuPath = getMenuPathForNewsCategory(category);
    const changes = diffRecordFields(
      {
        title: '제목',
        sub_category: '세부 구분',
        content: '본문',
        file_name: '첨부파일명',
        file_url: '첨부파일 경로',
      },
      beforeNews || {},
      {
        title,
        sub_category: sub_category || '신제품',
        content: content || '',
        file_name: file_name || null,
        file_url: file_url || null,
      }
    );

    await logAdminActivity({
      session: auth.session,
      action: 'UPDATE',
      menuPath,
      targetKey: `news:${id}`,
      targetLabel: String(title),
      summary: buildUpdateSummary(menuPath, changes, normalizeDisplayValue(title, 60)),
      changes,
      request,
    });

    return NextResponse.json({ message: '글이 성공적으로 수정되었습니다.' });
  } catch (err: any) {
    console.error('API News update error:', err);
    return NextResponse.json(
      { error: '글 수정 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminAuth(['super_admin'], {
    allowMkkimIrNews: true,
  });
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '삭제할 글의 ID가 필요합니다.' },
        { status: 400 }
      );
    }

    const beforeRows = await query<any[]>('SELECT category, title FROM news WHERE id = ?', [id]);
    const deletedRow = beforeRows[0] || null;

    if (auth.session?.username === 'mkkim') {
      if (!deletedRow) {
        return NextResponse.json({ error: '삭제할 글을 찾을 수 없습니다.' }, { status: 404 });
      }
      if (deletedRow.category !== 'ir') {
        return NextResponse.json(
          { error: 'IR News 게시글만 삭제할 수 있는 권한입니다.' },
          { status: 403 }
        );
      }
    }

    const deletedTitle = deletedRow?.title || `ID:${id}`;
    const menuPath = getMenuPathForNewsCategory(deletedRow?.category || '');

    await query('DELETE FROM news WHERE id = ?', [id]);

    if (auth.session) {
      await logAdminActivity({
        session: auth.session,
        action: 'DELETE',
        menuPath,
        targetKey: `news:${id}`,
        targetLabel: String(deletedTitle),
        summary: `${menuPath} > 게시글 삭제 (${normalizeDisplayValue(deletedTitle)})`,
        changes: [{ field: '삭제된 게시글', before: normalizeDisplayValue(deletedTitle), after: '삭제됨' }],
        request,
      });
    }

    return NextResponse.json({ message: '글이 성공적으로 삭제되었습니다.' });
  } catch (err: any) {
    console.error('API News delete error:', err);
    return NextResponse.json(
      { error: '글 삭제 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
