import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getValidAdminSession, requireAdminAuth } from '@/lib/auth';
import { sanitizeUrl } from '@/lib/sanitize';
import { logAdminActivity, buildUpdateSummary, normalizeDisplayValue } from '@/lib/auditLog';
import { diffRecordFields } from '@/lib/auditDiff';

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

    const result = await query<any>(sql, params);

    if (auth.session) {
      await logAdminActivity({
        session: auth.session,
        action: 'CREATE',
        menuPath: '팝업 관리',
        targetKey: `popups:${result?.insertId || ''}`,
        targetLabel: String(title),
        summary: `팝업 관리 > 신규 팝업 등록 (${normalizeDisplayValue(title)})`,
        changes: [
          { field: '팝업 제목', before: '', after: normalizeDisplayValue(title) },
          { field: '노출 상태', before: '', after: (is_active === undefined ? 1 : Number(is_active)) === 1 ? '활성' : '비활성' },
          ...(start_date || end_date
            ? [{ field: '게시 기간', before: '', after: `${start_date || '제한없음'} ~ ${end_date || '제한없음'}` }]
            : []),
        ],
        request,
      });
    }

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

    const beforeRows = await query<any[]>('SELECT * FROM popups WHERE id = ?', [id]);
    const beforePopup = beforeRows[0] || {};

    const sql = `
      UPDATE popups
      SET title = ?, content = ?, link_url = ?, start_date = ?, end_date = ?, is_active = ?, width = ?, height = ?, top_pos = ?, left_pos = ?
      WHERE id = ?
    `;
    const activeVal = is_active === undefined ? 1 : Number(is_active);
    const params = [
      title,
      content || '',
      safeLinkUrl,
      start_date || null,
      end_date || null,
      activeVal,
      width || 400,
      height || 400,
      top_pos || 100,
      left_pos || 100,
      id,
    ];

    await query(sql, params);

    if (auth.session) {
      const formatDateOnly = (v: unknown) => (v ? String(v).slice(0, 10) : '');
      const changes = diffRecordFields(
        {
          title: '팝업 제목',
          content: '팝업 내용',
          link_url: '링크 URL',
          start_date: '시작일',
          end_date: '종료일',
          is_active: '노출 상태',
          width: '가로 크기',
          height: '세로 크기',
          top_pos: '상단 위치',
          left_pos: '좌측 위치',
        },
        {
          ...beforePopup,
          start_date: formatDateOnly(beforePopup.start_date),
          end_date: formatDateOnly(beforePopup.end_date),
          is_active: Number(beforePopup.is_active) === 1 ? '활성' : '비활성',
        },
        {
          title,
          content: content || '',
          link_url: safeLinkUrl || '',
          start_date: formatDateOnly(start_date),
          end_date: formatDateOnly(end_date),
          is_active: activeVal === 1 ? '활성' : '비활성',
          width: width || 400,
          height: height || 400,
          top_pos: top_pos || 100,
          left_pos: left_pos || 100,
        }
      );

      await logAdminActivity({
        session: auth.session,
        action: 'UPDATE',
        menuPath: '팝업 관리',
        targetKey: `popups:${id}`,
        targetLabel: String(title),
        summary: buildUpdateSummary('팝업 관리', changes, normalizeDisplayValue(title, 60)),
        changes,
        request,
      });
    }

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

    const beforeRows = await query<any[]>('SELECT title FROM popups WHERE id = ?', [id]);
    const deletedTitle = beforeRows[0]?.title || `ID:${id}`;

    await query('DELETE FROM popups WHERE id = ?', [id]);

    if (auth.session) {
      await logAdminActivity({
        session: auth.session,
        action: 'DELETE',
        menuPath: '팝업 관리',
        targetKey: `popups:${id}`,
        targetLabel: String(deletedTitle),
        summary: `팝업 관리 > 팝업 삭제 (${normalizeDisplayValue(deletedTitle)})`,
        changes: [{ field: '삭제된 팝업', before: normalizeDisplayValue(deletedTitle), after: '삭제됨' }],
        request,
      });
    }

    return NextResponse.json({ message: '팝업이 성공적으로 삭제되었습니다.' });
  } catch (err: any) {
    console.error('API Popups delete error:', err);
    return NextResponse.json(
      { error: '팝업 삭제 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
