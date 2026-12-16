import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getValidAdminSession, requireAdminAuth } from '@/lib/auth';
import { sanitizeUrl } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getValidAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: '인증 세션이 만료되었습니다. 다시 로그인해 주세요.' },
        { status: 401 }
      );
    }

    const popups = await query('SELECT * FROM popups ORDER BY created_at DESC');
    return NextResponse.json(popups);
  } catch (err: any) {
    console.error('API Popups fetch error:', err);
    return NextResponse.json(
      { error: '팝업 목록을 가져오는 데 실패했습니다.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth(['super_admin', 'editor']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { title, content, link_url, start_date, end_date, is_active, width, height, top_pos, left_pos } = await request.json();

    if (!title) {
      return NextResponse.json({ error: '제목은 필수입니다.' }, { status: 400 });
    }

    let safeLinkUrl: string | null = null;
    if (link_url && String(link_url).trim()) {
      safeLinkUrl = sanitizeUrl(String(link_url), false);
      if (!safeLinkUrl) {
        return NextResponse.json(
          { error: '허용되지 않는 링크 URL 형식입니다. (http://, https:// 또는 / 경로만 허용)' },
          { status: 400 }
        );
      }
    }

    const sql = `
      INSERT INTO popups (title, content, link_url, start_date, end_date, is_active, width, height, top_pos, left_pos)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      title,
      content || '',
      safeLinkUrl,
      start_date || null,
      end_date || null,
      is_active === undefined ? 1 : is_active,
      width || 400,
      height || 400,
      top_pos || 100,
      left_pos || 100,
    ];

    await query(sql, params);

    return NextResponse.json({ message: '팝업이 성공적으로 등록되었습니다.' });
  } catch (err: any) {
    console.error('API Popups create error:', err);
    return NextResponse.json(
      { error: '팝업 등록 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminAuth(['super_admin', 'editor']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id, title, content, link_url, start_date, end_date, is_active, width, height, top_pos, left_pos } = await request.json();

    if (!id || !title) {
      return NextResponse.json({ error: 'ID와 제목은 필수입니다.' }, { status: 400 });
    }

    let safeLinkUrl: string | null = null;
    if (link_url && String(link_url).trim()) {
      safeLinkUrl = sanitizeUrl(String(link_url), false);
      if (!safeLinkUrl) {
        return NextResponse.json(
          { error: '허용되지 않는 링크 URL 형식입니다. (http://, https:// 또는 / 경로만 허용)' },
          { status: 400 }
        );
      }
    }

    const sql = `
      UPDATE popups
      SET title = ?, content = ?, link_url = ?, start_date = ?, end_date = ?, is_active = ?, width = ?, height = ?, top_pos = ?, left_pos = ?
      WHERE id = ?
    `;
    const params = [
      title,
      content || '',
      safeLinkUrl,
      start_date || null,
      end_date || null,
      is_active === undefined ? 1 : is_active,
      width || 400,
      height || 400,
      top_pos || 100,
      left_pos || 100,
      id,
    ];

    await query(sql, params);

    return NextResponse.json({ message: '팝업이 성공적으로 수정되었습니다.' });
  } catch (err: any) {
    console.error('API Popups update error:', err);
    return NextResponse.json(
      { error: '팝업 수정 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminAuth(['super_admin', 'editor']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID는 필수입니다.' }, { status: 400 });
    }

    await query('DELETE FROM popups WHERE id = ?', [id]);

    return NextResponse.json({ message: '팝업이 성공적으로 삭제되었습니다.' });
  } catch (err: any) {
    console.error('API Popups delete error:', err);
    return NextResponse.json(
      { error: '팝업 삭제 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
