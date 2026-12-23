import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getValidAdminSession, verifyEmailVerificationToken } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { validateAndUploadFile } from '@/lib/cloudinaryUpload';

export async function POST(request: Request) {
  try {
    const adminSession = await getValidAdminSession();
    const isAdmin = Boolean(
      adminSession &&
        (adminSession.role !== 'viewer' ||
          adminSession.username === 'mkkim' ||
          adminSession.username === 'editor3')
    );

    if (!isAdmin) {
      // Strictly require a server-signed verified email cookie for public uploads.
      // Anonymous corruption report attachments are uploaded server-side inside POST /api/inquiries
      // only after reCAPTCHA verification passes.
      const cookieStore = await cookies();
      const emailToken = cookieStore.get('dasan-email-verified')?.value;
      const verifiedEmail = verifyEmailVerificationToken(emailToken);

      if (!verifiedEmail) {
        return NextResponse.json(
          { error: '파일 업로드를 위해 먼저 이메일 인증을 완료해주세요.' },
          { status: 401 }
        );
      }

      const ip = getClientIp(request);
      const limit = checkRateLimit(`upload:public:${ip}`, 10, 15 * 60 * 1000);
      if (!limit.allowed) {
        return NextResponse.json(
          { error: '업로드 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' },
          { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
        );
      }
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: '파일이 업로드되지 않았습니다.' }, { status: 400 });
    }

    const uploaded = await validateAndUploadFile(file, { isAdmin });
    if (!uploaded.ok) {
      return NextResponse.json({ error: uploaded.error }, { status: uploaded.status });
    }

    return NextResponse.json({
      url: uploaded.url,
      name: uploaded.name,
    });
  } catch (err: any) {
    console.error('File upload error:', err);
    return NextResponse.json({ error: '파일 업로드 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
