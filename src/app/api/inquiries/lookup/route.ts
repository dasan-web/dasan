import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyPassword } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const rawId = body?.inquiryId;
    const password = typeof body?.password === 'string' ? body.password : '';

    const idDigits = String(rawId ?? '').replace(/[^0-9]/g, '');
    const inquiryId = idDigits ? Number.parseInt(idDigits, 10) : NaN;

    if (!Number.isInteger(inquiryId) || inquiryId <= 0 || !password) {
      return NextResponse.json(
        { error: '접수번호와 비밀번호를 모두 입력해 주세요.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const ip = getClientIp(request);

    const ipLimit = checkRateLimit(`inquiry:lookup:ip:${ip}`, 10, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: '조회 시도 횟수를 초과했습니다. 15분 후 다시 시도해 주세요.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(ipLimit.retryAfterSec),
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    const idLimit = checkRateLimit(`inquiry:lookup:id:${ip}:${inquiryId}`, 5, 15 * 60 * 1000);
    if (!idLimit.allowed) {
      return NextResponse.json(
        { error: '해당 접수번호의 조회 시도 횟수를 초과했습니다. 15분 후 다시 시도해 주세요.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(idLimit.retryAfterSec),
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    // Lookup strictly by primary key (O(1) single scrypt verification, prevents full-table DoS & cross-report leakage)
    const rows = await query<any[]>(
      `SELECT id, name, email, phone, subject, content, password, file_url, file_name, created_at
       FROM inquiries
       WHERE id = ? AND LOWER(email) = 'anonymous@dspharm.com'
       LIMIT 1`,
      [inquiryId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: '접수번호 또는 비밀번호가 일치하지 않습니다.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const row = rows[0];
    if (!verifyPassword(password, row.password)) {
      return NextResponse.json(
        { error: '접수번호 또는 비밀번호가 일치하지 않습니다.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { password: _pw, ...safeRow } = row;
    return NextResponse.json([safeRow], {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err: any) {
    console.error('API Anonymous inquiry lookup error:', err);
    return NextResponse.json(
      { error: '익명 문의 조회 중 오류가 발생했습니다.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
