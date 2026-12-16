import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  hashPassword,
  verifyPassword,
  needsPasswordRehash,
  encryptSession,
  getValidAdminSession,
  isSecureRequest,
} from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    const cleanUsername = typeof username === 'string' ? username.trim() : '';

    if (!cleanUsername || typeof password !== 'string' || !password) {
      return NextResponse.json(
        { error: '아이디와 비밀번호를 모두 입력해 주세요.' },
        { status: 400 }
      );
    }

    // Brute-force protection by IP + username
    const ip = getClientIp(request);
    const limit = checkRateLimit(`admin:login:${ip}:${cleanUsername.toLowerCase()}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: '로그인 시도 횟수를 초과했습니다. 15분 후 다시 시도해 주세요.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
      );
    }

    const users = await query('SELECT * FROM admin_users WHERE username = ?', [cleanUsername]);
    if (users.length === 0) {
      return NextResponse.json(
        { error: '아이디 또는 비밀번호가 잘못되었습니다.' },
        { status: 401 }
      );
    }

    const user = users[0];

    if (!verifyPassword(password, user.password)) {
      return NextResponse.json(
        { error: '아이디 또는 비밀번호가 잘못되었습니다.' },
        { status: 401 }
      );
    }

    // 90-day inactive lock check (excluding super_admin)
    if (user.role !== 'super_admin') {
      const now = new Date();
      const lastLogin = new Date(user.last_login_at || user.created_at);
      const diffDays = Math.floor((now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays >= 90) {
        return NextResponse.json(
          { error: '90일 장기 미접속으로 인해 계정이 잠겼습니다. 최고관리자에게 문의하세요.' },
          { status: 403 }
        );
      }
    }

    // Transparently upgrade legacy SHA-256 hashes to salted scrypt on successful login
    try {
      if (needsPasswordRehash(user.password)) {
        const upgradedHash = hashPassword(password);
        await query('UPDATE admin_users SET password = ?, last_login_at = NOW() WHERE id = ?', [
          upgradedHash,
          user.id,
        ]);
      } else {
        await query('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?', [user.id]);
      }
    } catch (e) {
      console.error('Failed to update last_login_at / password hash', e);
    }

    const sessionPayload = {
      username: user.username,
      name: user.name,
      role: user.role,
      expiresAt: Date.now() + 60 * 60 * 2000, // 2 hours
    };

    const token = encryptSession(sessionPayload);
    if (!token) {
      return NextResponse.json(
        { error: '세션 생성 중 오류가 발생했습니다.' },
        { status: 500 }
      );
    }

    const response = NextResponse.json({ success: true, message: '로그인 성공' });

    const secureCookie = isSecureRequest(request);
    response.cookies.set('dasan-admin-session', token, {
      path: '/',
      httpOnly: true,
      secure: secureCookie,
      maxAge: 60 * 60 * 2,
      sameSite: 'strict',
    });

    return response;
  } catch (err: any) {
    console.error('API Admin auth error:', err);
    return NextResponse.json(
      { error: '서버 인증 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const response = NextResponse.json({ success: true, message: '로그아웃 성공' });
  response.cookies.set('dasan-admin-session', '', {
    path: '/',
    httpOnly: true,
    secure: isSecureRequest(request),
    maxAge: 0,
    sameSite: 'strict',
  });
  return response;
}

export async function GET() {
  try {
    const payload = await getValidAdminSession();
    if (!payload) {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        username: payload.username,
        name: payload.name,
        role: payload.role,
      },
    });
  } catch (err) {
    console.error('Auth check error:', err);
    return NextResponse.json({ authenticated: false });
  }
}
