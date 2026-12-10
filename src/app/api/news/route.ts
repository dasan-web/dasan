import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdminAuth } from '@/lib/auth';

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
  const auth = await requireAdminAuth(['super_admin', 'editor', 'connect_editor']);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error || '인증이 필요합니다.' }, { status: auth.status || 401 });
  }

  try {
    const { category, sub_category, title, content, file_url, file_name } = await request.json();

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
  const auth = await requireAdminAuth(['super_admin', 'editor', 'connect_editor']);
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

    if (auth.session.role === 'connect_editor') {
      // Verify BOTH requested category AND existing DB row category to prevent cross-category overwrite
      if (category !== 'press' && category !== 'media') {
        return NextResponse.json(
          { error: '뉴스룸(보도자료/홍보자료실) 글만 수정할 수 있는 권한입니다.' },
          { status: 403 }
        );
      }
      const existing = await query<any[]>('SELECT category FROM news WHERE id = ?', [id]);
      if (!existing || existing.length === 0) {
        return NextResponse.json({ error: '수정할 글을 찾을 수 없습니다.' }, { status: 404 });
      }
      if (existing[0].category !== 'press' && existing[0].category !== 'media') {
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
  const auth = await requireAdminAuth(['super_admin']);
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

    await query('DELETE FROM news WHERE id = ?', [id]);
    return NextResponse.json({ message: '글이 성공적으로 삭제되었습니다.' });
  } catch (err: any) {
    console.error('API News delete error:', err);
    return NextResponse.json(
      { error: '글 삭제 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
