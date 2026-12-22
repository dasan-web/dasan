import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdminAuth } from '@/lib/auth';
import { logAdminActivity, buildUpdateSummary, normalizeDisplayValue } from '@/lib/auditLog';
import { diffRecordFields } from '@/lib/auditDiff';

export async function GET() {
  try {
    const pipelines = await query('SELECT * FROM pipeline ORDER BY sort_order ASC, id ASC');
    return NextResponse.json(pipelines);
  } catch (err: any) {
    console.error('API Pipeline fetch error:', err?.message || err);
    return NextResponse.json(
      { error: '데이터를 가져오는데 실패했습니다.' },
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
    const { category, project_name, disease, phase, partner } = await request.json();

    if (!category || !project_name || !disease || !phase) {
      return NextResponse.json(
        { error: '구분, 프로젝트명, 질환군, 개발단계는 필수 입력 사항입니다.' },
        { status: 400 }
      );
    }

    const insertSql = `
      INSERT INTO pipeline (category, project_name, disease, phase, partner, sort_order)
      VALUES (?, ?, ?, ?, ?, (SELECT COALESCE(MAX(p.sort_order), 0) + 1 FROM pipeline p))
    `;
    const result = await query(insertSql, [category, project_name, disease, phase, partner || '']);

    if (auth.session) {
      await logAdminActivity({
        session: auth.session,
        action: 'CREATE',
        menuPath: 'Innovation > 파이프라인',
        targetKey: `pipeline:${result.insertId}`,
        targetLabel: String(project_name),
        summary: `Innovation > 파이프라인 > 신규 프로젝트 등록 (${normalizeDisplayValue(project_name)} / ${normalizeDisplayValue(disease)} / ${normalizeDisplayValue(phase)})`,
        changes: [
          { field: '구분', before: '', after: normalizeDisplayValue(category) },
          { field: '프로젝트명', before: '', after: normalizeDisplayValue(project_name) },
          { field: '질환군', before: '', after: normalizeDisplayValue(disease) },
          { field: '개발단계', before: '', after: normalizeDisplayValue(phase) },
          ...(partner ? [{ field: '파트너', before: '', after: normalizeDisplayValue(partner) }] : []),
        ],
        request,
      });
    }

    return NextResponse.json({
      message: '파이프라인이 성공적으로 등록되었습니다.',
      id: result.insertId,
    });
  } catch (err: any) {
    console.error('API Pipeline creation error:', err);
    return NextResponse.json(
      { error: '파이프라인 등록 중 오류가 발생했습니다.' },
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
    const body = await request.json();

    // Reorder handling
    if (body.orderedIds && Array.isArray(body.orderedIds)) {
      if (body.orderedIds.length === 0 || body.orderedIds.length > 500) {
        return NextResponse.json(
          { error: '정렬 대상 항목 수가 유효하지 않습니다. (1~500건)' },
          { status: 400 }
        );
      }
      const cleanIds: number[] = [];
      for (const rawId of body.orderedIds) {
        const num = Number(rawId);
        if (!Number.isInteger(num) || num <= 0) {
          return NextResponse.json({ error: '유효하지 않은 파이프라인 ID가 포함되어 있습니다.' }, { status: 400 });
        }
        cleanIds.push(num);
      }
      for (let i = 0; i < cleanIds.length; i++) {
        await query('UPDATE pipeline SET sort_order = ? WHERE id = ?', [i + 1, cleanIds[i]]);
      }
      if (auth.session) {
        await logAdminActivity({
          session: auth.session,
          action: 'UPDATE',
          menuPath: 'Innovation > 파이프라인',
          targetKey: 'pipeline:order',
          targetLabel: '정렬 순서',
          summary: `Innovation > 파이프라인 > 표시 순서를 수정 (총 ${cleanIds.length}건 정렬 변경)`,
          changes: [{ field: '표시 순서', before: '기존 순서', after: `재정렬 완료 (${cleanIds.length}건)` }],
          request,
        });
      }
      return NextResponse.json({ message: '파이프라인 순서가 성공적으로 저장되었습니다.' });
    }

    const { id, category, project_name, disease, phase, partner } = body;

    if (!id || !category || !project_name || !disease || !phase) {
      return NextResponse.json(
        { error: 'ID 및 필수 입력 사항 누락' },
        { status: 400 }
      );
    }

    const beforeRows = await query<any[]>('SELECT * FROM pipeline WHERE id = ?', [id]);
    const beforePipe = beforeRows[0] || {};

    const updateSql = `
      UPDATE pipeline
      SET category = ?, project_name = ?, disease = ?, phase = ?, partner = ?
      WHERE id = ?
    `;
    await query(updateSql, [category, project_name, disease, phase, partner || '', id]);

    if (auth.session) {
      const changes = diffRecordFields(
        {
          category: '구분',
          project_name: '프로젝트명',
          disease: '질환군',
          phase: '개발단계',
          partner: '파트너',
        },
        beforePipe,
        { category, project_name, disease, phase, partner: partner || '' }
      );
      await logAdminActivity({
        session: auth.session,
        action: 'UPDATE',
        menuPath: 'Innovation > 파이프라인',
        targetKey: `pipeline:${id}`,
        targetLabel: String(project_name),
        summary: buildUpdateSummary('Innovation > 파이프라인', changes, normalizeDisplayValue(project_name, 60)),
        changes,
        request,
      });
    }

    return NextResponse.json({ message: '파이프라인 정보가 성공적으로 수정되었습니다.' });
  } catch (err: any) {
    console.error('API Pipeline update error:', err);
    return NextResponse.json(
      { error: '파이프라인 정보 수정 중 오류가 발생했습니다.' },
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
        { error: '삭제할 파이프라인의 ID가 필요합니다.' },
        { status: 400 }
      );
    }

    const beforeRows = await query<any[]>('SELECT project_name, disease FROM pipeline WHERE id = ?', [id]);
    const deletedLabel = beforeRows[0]?.project_name || `ID:${id}`;

    await query('DELETE FROM pipeline WHERE id = ?', [id]);

    if (auth.session) {
      await logAdminActivity({
        session: auth.session,
        action: 'DELETE',
        menuPath: 'Innovation > 파이프라인',
        targetKey: `pipeline:${id}`,
        targetLabel: String(deletedLabel),
        summary: `Innovation > 파이프라인 > 프로젝트 삭제 (${normalizeDisplayValue(deletedLabel)})`,
        changes: [{ field: '삭제된 프로젝트', before: normalizeDisplayValue(deletedLabel), after: '삭제됨' }],
        request,
      });
    }

    return NextResponse.json({ message: '파이프라인이 성공적으로 삭제되었습니다.' });
  } catch (err: any) {
    console.error('API Pipeline delete error:', err);
    return NextResponse.json(
      { error: '파이프라인 삭제 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
