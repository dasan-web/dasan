import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getValidAdminSession, hashPassword, verifyPassword } from '@/lib/auth';
import { logAdminActivity } from '@/lib/auditLog';
import { ensurePasswordChangedAtColumn } from '@/lib/passwordPolicy';

export async function POST(request: Request) {
  try {
    const session = await getValidAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: '인증 세션이 만료되었습니다. 다시 로그인해 주세요.' },
        { status: 401 }
      );
    }

    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: '현재 비밀번호와 새 비밀번호를 모두 입력해 주세요.' },
        { status: 400 }
      );
    }

    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return NextResponse.json(
        { error: '새 비밀번호는 최소 8자 이상이어야 합니다.' },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { error: '현재 비밀번호와 다른 새 비밀번호를 입력해 주세요.' },
        { status: 400 }
      );
    }

    await ensurePasswordChangedAtColumn();

    const userRows = await query('SELECT * FROM admin_users WHERE username = ?', [session.username]);
    if (userRows.length === 0) {
      return NextResponse.json({ error: '사용자를 찾을 수 없습니다.' }, { status: 404 });
    }

    const user = userRows[0];

    if (!verifyPassword(currentPassword, user.password)) {
      return NextResponse.json({ error: '현재 비밀번호가 일치하지 않습니다.' }, { status: 400 });
    }

    const newHashed = hashPassword(newPassword);
    await query('UPDATE admin_users SET password = ?, password_changed_at = NOW() WHERE id = ?', [
      newHashed,
      user.id,
    ]);

    await logAdminActivity({
      session,
      action: 'UPDATE',
      menuPath: '관리자 계정 > 비밀번호 변경',
      targetKey: `admin_users:${session.username}`,
      targetLabel: `${session.name} (${session.username})`,
      summary: `관리자 계정 > 비밀번호 변경 (${session.name} 계정 비밀번호 변경)`,
      changes: [{ field: '비밀번호', before: '********', after: '******** (변경됨)' }],
      request,
    });

    return NextResponse.json({ message: '비밀번호가 성공적으로 변경되었습니다.' });
  } catch (err: any) {
    console.error('API change-password POST error:', err);
    return NextResponse.json(
      { error: '비밀번호 변경 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
