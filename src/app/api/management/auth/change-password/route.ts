import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  encryptSession,
  getValidAdminSession,
  hashPassword,
  isSecureRequest,
  verifyPassword,
} from '@/lib/auth';
import { logAdminActivity } from '@/lib/auditLog';
import {
  ensurePasswordChangedAtColumn,
  ensureTokenVersionColumn,
  ensureMustChangePasswordColumn,
  validateAdminPasswordStrength,
} from '@/lib/passwordPolicy';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request: Request) {
  try {
    const session = await getValidAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: '인증 세션이 만료되었습니다. 다시 로그인해 주세요.' },
        { status: 401 }
      );
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(
      `admin:change-pw:${ip}:${session.username.toLowerCase()}`,
      8,
      15 * 60 * 1000
    );
    if (!limit.allowed) {
      return NextResponse.json(
        { error: '비밀번호 변경 시도 횟수를 초과했습니다. 15분 후 다시 시도해 주세요.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
      );
    }

    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: '현재 비밀번호와 새 비밀번호를 모두 입력해 주세요.' },
        { status: 400 }
      );
    }

    const strengthError = validateAdminPasswordStrength(newPassword);
    if (strengthError) {
      return NextResponse.json({ error: strengthError }, { status: 400 });
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { error: '현재 비밀번호와 다른 새 비밀번호를 입력해 주세요.' },
        { status: 400 }
      );
    }

    await Promise.all([
      ensurePasswordChangedAtColumn(),
      ensureTokenVersionColumn(),
      ensureMustChangePasswordColumn(),
    ]);

    const userRows = await query<any[]>('SELECT * FROM admin_users WHERE username = ?', [session.username]);
    if (userRows.length === 0) {
      return NextResponse.json({ error: '사용자를 찾을 수 없습니다.' }, { status: 404 });
    }

    const user = userRows[0];

    if (!verifyPassword(currentPassword, user.password)) {
      return NextResponse.json({ error: '현재 비밀번호가 일치하지 않습니다.' }, { status: 400 });
    }

    const newHashed = hashPassword(newPassword);
    const nextTokenVersion = Number(user.token_version || 1) + 1;
    await query(
      'UPDATE admin_users SET password = ?, password_changed_at = NOW(), must_change_password = 0, token_version = ? WHERE id = ?',
      [newHashed, nextTokenVersion, user.id]
    );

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

    // Re-issue current session cookie with incremented tokenVersion so other active sessions are immediately revoked
    const refreshedToken = encryptSession({
      username: session.username,
      name: session.name,
      role: session.role,
      expiresAt: Date.now() + 60 * 60 * 2000,
      tokenVersion: nextTokenVersion,
    });

    const response = NextResponse.json({ message: '비밀번호가 성공적으로 변경되었습니다.' });
    if (refreshedToken) {
      response.cookies.set('dasan-admin-session', refreshedToken, {
        path: '/',
        httpOnly: true,
        secure: isSecureRequest(request),
        maxAge: 60 * 60 * 2,
        sameSite: 'strict',
      });
    }

    return response;
  } catch (err: any) {
    console.error('API change-password POST error:', err);
    return NextResponse.json(
      { error: '비밀번호 변경 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
