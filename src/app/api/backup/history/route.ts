import { NextResponse } from 'next/server';
import { getValidAdminSession } from '@/lib/auth';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const payload = await getValidAdminSession();
    if (!payload) {
      return NextResponse.json({ error: '인증 세션이 만료되었습니다. 다시 로그인해 주세요.' }, { status: 401 });
    }
    if (payload.role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden. Super admin only.' }, { status: 403 });
    }

    const rows = await query(`
      SELECT id, username, name, type, ip_address,
             DATE_ADD(created_at, INTERVAL 9 HOUR) as created_at
      FROM backup_logs
      ORDER BY id DESC
      LIMIT 20
    `);

    return NextResponse.json({ success: true, logs: rows });
  } catch (error: any) {
    console.error('Failed to fetch backup history:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
