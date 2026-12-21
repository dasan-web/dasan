import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdminAuth } from '@/lib/auth';
import { logAdminActivity, buildUpdateSummary, type FieldChange } from '@/lib/auditLog';

const DEFAULT_PHASES = '기초연구|전임상|임상 1상|임상 2상|임상 3상|허가';

export async function GET() {
  try {
    const results: any = await query('SELECT content FROM admin_contents WHERE page_key = ?', ['pipeline/phases']);
    if (results && results.length > 0 && results[0].content) {
      const raw = results[0].content;
      if (raw.startsWith('{')) {
        try {
          const parsed = JSON.parse(raw);
          return NextResponse.json({ 
            phases: parsed.phases || DEFAULT_PHASES.split('|'),
            hideProjectName: !!parsed.hideProjectName 
          });
        } catch (e) {
          // fallback to pipe split if JSON parse fails
        }
      }
      return NextResponse.json({ 
        phases: raw.split('|').filter(Boolean),
        hideProjectName: false
      });
    }
    
    // Return default if not set
    return NextResponse.json({ phases: DEFAULT_PHASES.split('|'), hideProjectName: false });
  } catch (err: any) {
    console.error('API Pipeline phases fetch error:', err);
    return NextResponse.json({ error: '데이터를 가져오는데 실패했습니다.', phases: DEFAULT_PHASES.split('|'), hideProjectName: false }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth(['super_admin', 'editor']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { phases, hideProjectName } = await request.json();

    if (!phases || !Array.isArray(phases)) {
      return NextResponse.json({ error: '유효한 단계 목록이 제공되지 않았습니다.' }, { status: 400 });
    }

    const beforeRows = await query<any[]>(
      'SELECT content FROM admin_contents WHERE page_key = ?',
      ['pipeline/phases']
    );
    let beforePhases = DEFAULT_PHASES.split('|');
    let beforeHide = false;
    if (beforeRows.length > 0 && beforeRows[0].content) {
      const raw = String(beforeRows[0].content);
      if (raw.startsWith('{')) {
        try {
          const parsed = JSON.parse(raw);
          beforePhases = parsed.phases || beforePhases;
          beforeHide = !!parsed.hideProjectName;
        } catch {}
      } else {
        beforePhases = raw.split('|').filter(Boolean);
      }
    }

    const payload = JSON.stringify({
      phases,
      hideProjectName: !!hideProjectName
    });

    // UPSERT logic using page_key
    const updateSql = `
      INSERT INTO admin_contents (page_key, page_title, content)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE content = VALUES(content)
    `;
    await query(updateSql, ['pipeline/phases', '파이프라인 단계 및 설정', payload]);

    if (auth.session) {
      const changes: FieldChange[] = [];
      const bPhasesStr = beforePhases.join(', ');
      const aPhasesStr = phases.join(', ');
      if (bPhasesStr !== aPhasesStr) {
        changes.push({ field: '개발단계 목록', before: bPhasesStr, after: aPhasesStr });
      }
      if (beforeHide !== !!hideProjectName) {
        changes.push({
          field: '프로젝트명 노출 여부',
          before: beforeHide ? '숨김' : '노출',
          after: hideProjectName ? '숨김' : '노출',
        });
      }
      await logAdminActivity({
        session: auth.session,
        action: 'UPDATE',
        menuPath: 'Innovation > 파이프라인 > 개발단계 설정',
        targetKey: 'pipeline/phases',
        targetLabel: changes[0]?.field || '개발단계 설정',
        summary: buildUpdateSummary('Innovation > 파이프라인 > 개발단계 설정', changes),
        changes,
        request,
      });
    }

    return NextResponse.json({ message: '설정이 성공적으로 저장되었습니다.', phases, hideProjectName: !!hideProjectName });
  } catch (err: any) {
    console.error('API Pipeline phases update error:', err);
    return NextResponse.json({ error: '데이터를 저장하는데 실패했습니다.' }, { status: 500 });
  }
}
