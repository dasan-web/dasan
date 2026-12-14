import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { createEmailVerificationToken, isSecureRequest } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const code = typeof body?.code === 'string' ? body.code.trim() : '';

    if (!rawEmail || !code) {
      return NextResponse.json({ error: '이메일과 인증번호를 모두 입력해주세요.' }, { status: 400 });
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`otp:verify:${ip}:${rawEmail}`, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: '인증 시도 횟수를 초과했습니다. 15분 후 다시 시도하거나 새 인증번호를 요청해주세요.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
      );
    }

    const checkSql = `
      SELECT id, (expires_at > NOW()) as is_valid FROM email_verifications
      WHERE LOWER(email) = ? AND code = ? AND is_verified = 0
      ORDER BY id DESC LIMIT 1
    `;
    const rows = await query<any[]>(checkSql, [rawEmail, code]);

    if (rows.length === 0) {
      return NextResponse.json({ error: '인증번호가 일치하지 않거나 유효하지 않습니다.' }, { status: 400 });
    }

    const verification = rows[0];

    if (!verification.is_valid) {
      return NextResponse.json({ error: '인증번호가 만료되었습니다. 다시 요청해주세요.' }, { status: 400 });
    }

    await query('UPDATE email_verifications SET is_verified = 1 WHERE id = ?', [verification.id]);

    const verificationToken = createEmailVerificationToken(rawEmail, 30 * 60 * 1000);
    const response = NextResponse.json({
      success: true,
      message: '이메일 인증이 완료되었습니다.',
    });

    response.cookies.set('dasan-email-verified', verificationToken, {
      path: '/',
      httpOnly: true,
      secure: isSecureRequest(request),
      sameSite: 'lax',
      maxAge: 30 * 60, // 30 minutes
    });

    return response;
  } catch (error: any) {
    console.error('Failed to verify code:', error);
    return NextResponse.json({ error: '인증 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
