import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdminAuth } from '@/lib/auth';
import {
  ensureAuditLogTable,
  formatKoreanDateTime,
  getRoleLabel,
  ACTION_LABELS,
  type AuditAction,
} from '@/lib/auditLog';

export const dynamic = 'force-dynamic';

/**
 * Parse YYYY-MM-DD into KST (Asia/Seoul, UTC+09:00) start/end epoch ms.
 */
function parseKstDateBoundary(dateStr: string | null, endOfDay: boolean): number | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const suffix = endOfDay ? 'T23:59:59.999+09:00' : 'T00:00:00.000+09:00';
  const ms = Date.parse(`${dateStr}${suffix}`);
  return Number.isNaN(ms) ? null : ms;
}

export async function GET(request: Request) {
  const auth = await requireAdminAuth(['super_admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    await ensureAuditLogTable();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(searchParams.get('limit') || '30', 10) || 30));
    const offset = (page - 1) * limit;

    const action = searchParams.get('action')?.trim() || '';
    const role = searchParams.get('role')?.trim() || '';
    const username = searchParams.get('username')?.trim() || '';
    const q = searchParams.get('q')?.trim() || '';
    const fromMs = parseKstDateBoundary(searchParams.get('from'), false);
    const toMs = parseKstDateBoundary(searchParams.get('to'), true);
    const exportType = searchParams.get('export')?.trim() || '';

    const whereClauses: string[] = ["role != 'super_admin'", "username != 'admin'"];
    const params: any[] = [];

    if (action && action !== 'ALL') {
      whereClauses.push('action = ?');
      params.push(action);
    }
    if (role && role !== 'ALL') {
      whereClauses.push('role = ?');
      params.push(role);
    }
    if (username && username !== 'ALL') {
      whereClauses.push('username = ?');
      params.push(username);
    }
    if (fromMs !== null) {
      whereClauses.push('event_time_ms >= ?');
      params.push(fromMs);
    }
    if (toMs !== null) {
      whereClauses.push('event_time_ms <= ?');
      params.push(toMs);
    }
    if (q) {
      whereClauses.push(
        '(menu_path LIKE ? OR summary LIKE ? OR name LIKE ? OR username LIKE ? OR target_label LIKE ? OR changes_json LIKE ?)'
      );
      const likeVal = `%${q}%`;
      params.push(likeVal, likeVal, likeVal, likeVal, likeVal, likeVal);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // CSV export mode (up to 2000 latest matching rows)
    if (exportType === 'csv') {
      const exportRows = await query<any[]>(
        `SELECT id, username, name, role, action, menu_path, target_label, summary, ip_address, event_time_ms
         FROM admin_activity_logs
         ${whereSql}
         ORDER BY event_time_ms DESC, id DESC
         LIMIT 2000`,
        params
      );

      const csvEscape = (v: unknown) => {
        let s = String(v ?? '');
        // Neutralize spreadsheet formula injection (=, +, -, @ with optional leading whitespace/tabs)
        if (/^[\t\r\n ]*[=+\-@]/.test(s)) {
          s = `'${s}`;
        }
        return `"${s.replace(/"/g, '""')}"`;
      };
      const header = ['일시', '이름', '로그인 ID', '권한 등급', '이벤트', '메뉴', '상세 내역', 'IP 주소'];
      const lines = [
        header.map(csvEscape).join(','),
        ...exportRows.map((row) =>
          [
            formatKoreanDateTime(Number(row.event_time_ms)),
            row.name,
            row.username,
            getRoleLabel(row.role),
            ACTION_LABELS[row.action as AuditAction] || row.action,
            row.menu_path,
            row.summary,
            row.ip_address || '',
          ]
            .map(csvEscape)
            .join(',')
        ),
      ];

      const csvContent = '\uFEFF' + lines.join('\r\n');
      const today = new Date().toISOString().slice(0, 10);
      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="admin_activity_logs_${today}.csv"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    const [countRows, rows, summaryRows, userRows] = await Promise.all([
      query<any[]>(`SELECT COUNT(*) AS total FROM admin_activity_logs ${whereSql}`, params),
      query<any[]>(
        `SELECT id, username, name, role, action, menu_path, target_key, target_label, summary, changes_json, ip_address, event_time_ms
         FROM admin_activity_logs
         ${whereSql}
         ORDER BY event_time_ms DESC, id DESC
         LIMIT ${limit} OFFSET ${offset}`,
        params
      ),
      query<any[]>(
        `SELECT action, COUNT(*) AS cnt FROM admin_activity_logs ${whereSql} GROUP BY action`,
        params
      ),
      query<any[]>(
        `SELECT username, MAX(name) AS name, MAX(role) AS role
         FROM admin_activity_logs
         WHERE role != 'super_admin' AND username != 'admin'
         GROUP BY username
         ORDER BY username ASC`
      ),
    ]);

    const total = Number(countRows[0]?.total || 0);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const actionCounts: Record<string, number> = {
      CREATE: 0,
      UPDATE: 0,
      DELETE: 0,
      LOGIN: 0,
      LOGOUT: 0,
      BACKUP: 0,
    };
    for (const s of summaryRows) {
      actionCounts[s.action] = Number(s.cnt || 0);
    }

    const logs = rows.map((row) => {
      let changes: Array<{ field: string; before: string; after: string }> = [];
      if (row.changes_json) {
        try {
          const parsed = JSON.parse(row.changes_json);
          if (Array.isArray(parsed)) changes = parsed;
        } catch {
          changes = [];
        }
      }
      const eventTimeMs = Number(row.event_time_ms);
      return {
        id: Number(row.id),
        username: row.username,
        name: row.name,
        role: row.role,
        roleLabel: getRoleLabel(row.role),
        action: row.action,
        actionLabel: ACTION_LABELS[row.action as AuditAction] || row.action,
        menuPath: row.menu_path,
        targetKey: row.target_key,
        targetLabel: row.target_label,
        summary: row.summary,
        changes,
        ipAddress: row.ip_address || '',
        eventTimeMs,
        formattedTime: formatKoreanDateTime(eventTimeMs),
      };
    });

    return NextResponse.json(
      {
        logs,
        total,
        page,
        limit,
        totalPages,
        actionCounts,
        users: userRows.map((u) => ({
          username: u.username,
          name: u.name,
          role: u.role,
          roleLabel: getRoleLabel(u.role),
        })),
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err: any) {
    console.error('API audit-logs GET error:', err);
    return NextResponse.json(
      { error: '활동 로그를 불러오는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
