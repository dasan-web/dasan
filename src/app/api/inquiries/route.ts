import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from '@/lib/db';
import {
  requireAdminAuth,
  hashPassword,
  verifyEmailVerificationToken,
} from '@/lib/auth';
import nodemailer from 'nodemailer';
import {
  getBaseOrigin,
  generateSecureDownloadLink,
  renderAttachmentEmailRow,
  isAllowedDownloadUrl,
} from '@/lib/secureLink';
import { escapeHtml } from '@/lib/sanitize';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { logAdminActivity, normalizeDisplayValue } from '@/lib/auditLog';
import { validateAndUploadFile } from '@/lib/cloudinaryUpload';

const ANONYMOUS_EMAIL = 'anonymous@dspharm.com';
const MIN_CORRUPTION_PASSWORD_LEN = 8;

async function verifyRecaptcha(token: string): Promise<{ ok: boolean; error?: string; status?: number }> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY?.trim();
  if (!secretKey) {
    console.error('RECAPTCHA_SECRET_KEY is not configured.');
    return {
      ok: false,
      error: '보안 검증 설정이 완료되지 않았습니다. 관리자에게 문의해주세요.',
      status: 503,
    };
  }

  const body = new URLSearchParams({
    secret: secretKey,
    response: token,
  });

  const verifyRes = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const verifyData = await verifyRes.json();

  if (!verifyData.success) {
    return {
      ok: false,
      error: 'reCAPTCHA 인증에 실패했습니다. 다시 시도해주세요.',
      status: 400,
    };
  }
  return { ok: true };
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const submitLimit = checkRateLimit(`inquiries:submit:${ip}`, 10, 15 * 60 * 1000);
    if (!submitLimit.allowed) {
      return NextResponse.json(
        { error: '문의 접수 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' },
        { status: 429, headers: { 'Retry-After': String(submitLimit.retryAfterSec) } }
      );
    }

    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    let name = '';
    let email = '';
    let phone = '';
    let subject = '';
    let content = '';
    let inquiryType = '';
    let password = '';
    let recaptchaToken = '';
    let file_url: string | null = null;
    let file_name: string | null = null;
    let uploadedFile: File | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      name = String(formData.get('name') ?? '').trim();
      email = String(formData.get('email') ?? '').trim();
      phone = String(formData.get('phone') ?? '').trim();
      subject = String(formData.get('subject') ?? '').trim();
      content = String(formData.get('content') ?? '').trim();
      inquiryType = String(formData.get('inquiryType') ?? '').trim();
      password = String(formData.get('password') ?? '');
      recaptchaToken = String(formData.get('recaptchaToken') ?? '').trim();
      const rawUrl = formData.get('file_url');
      const rawFileName = formData.get('file_name');
      file_url = typeof rawUrl === 'string' && rawUrl.trim() ? rawUrl.trim() : null;
      file_name = typeof rawFileName === 'string' && rawFileName.trim() ? rawFileName.trim() : null;
      const fileField = formData.get('file');
      if (fileField instanceof File && fileField.size > 0) {
        uploadedFile = fileField;
      }
    } else {
      const body = await request.json();
      name = typeof body?.name === 'string' ? body.name.trim() : '';
      email = typeof body?.email === 'string' ? body.email.trim() : '';
      phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
      subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
      content = typeof body?.content === 'string' ? body.content.trim() : '';
      inquiryType = typeof body?.inquiryType === 'string' ? body.inquiryType.trim() : '';
      password = typeof body?.password === 'string' ? body.password : '';
      recaptchaToken = typeof body?.recaptchaToken === 'string' ? body.recaptchaToken.trim() : '';
      file_url = typeof body?.file_url === 'string' && body.file_url.trim() ? body.file_url.trim() : null;
      file_name = typeof body?.file_name === 'string' && body.file_name.trim() ? body.file_name.trim() : null;
    }

    if (!recaptchaToken) {
      return NextResponse.json(
        { error: '자동가입 방지 체크(reCAPTCHA)가 누락되었습니다.' },
        { status: 400 }
      );
    }

    const recaptcha = await verifyRecaptcha(recaptchaToken);
    if (!recaptcha.ok) {
      return NextResponse.json({ error: recaptcha.error }, { status: recaptcha.status || 400 });
    }

    const isCorruption = inquiryType === 'corruption';

    if (isCorruption) {
      if (!subject || !content) {
        return NextResponse.json(
          { error: '제목과 내용은 필수 입력 사항입니다.' },
          { status: 400 }
        );
      }
      if (!password || password.trim().length < MIN_CORRUPTION_PASSWORD_LEN) {
        return NextResponse.json(
          { error: `조회용 비밀번호는 ${MIN_CORRUPTION_PASSWORD_LEN}자 이상 입력해 주세요.` },
          { status: 400 }
        );
      }
    } else if (!name || !email || !subject || !content) {
      return NextResponse.json(
        { error: '이름, 이메일, 제목, 내용은 필수 입력 사항입니다.' },
        { status: 400 }
      );
    }

    const cleanName = isCorruption ? name || '익명' : name;
    const cleanEmail = isCorruption ? ANONYMOUS_EMAIL : email.toLowerCase();

    // Non-corruption inquiries must NEVER use the anonymous address and must always pass email verification
    if (!isCorruption) {
      if (cleanEmail === ANONYMOUS_EMAIL) {
        return NextResponse.json(
          { error: '일반 문의에는 익명 이메일 주소를 사용할 수 없습니다.' },
          { status: 400 }
        );
      }

      const cookieStore = await cookies();
      const verifiedCookie = verifyEmailVerificationToken(
        cookieStore.get('dasan-email-verified')?.value,
        cleanEmail
      );
      if (!verifiedCookie) {
        return NextResponse.json(
          { error: '이메일 인증이 완료되지 않았거나 만료되었습니다. 먼저 이메일 인증을 진행해주세요.' },
          { status: 403 }
        );
      }
    }

    // Upload attached file server-side ONLY after reCAPTCHA + auth + validation have all succeeded
    if (uploadedFile) {
      const uploaded = await validateAndUploadFile(uploadedFile, { isAdmin: false });
      if (!uploaded.ok) {
        return NextResponse.json({ error: uploaded.error }, { status: uploaded.status });
      }
      file_url = uploaded.url;
      file_name = uploaded.name;
    } else if (file_url && !isAllowedDownloadUrl(file_url)) {
      return NextResponse.json(
        { error: '허용되지 않은 첨부파일 경로입니다.' },
        { status: 400 }
      );
    }

    let typePrefix = '[1:1 문의]';
    if (inquiryType === 'product') {
      typePrefix = '[제품 문의]';
    } else if (inquiryType === 'sales') {
      typePrefix = '[영업 문의]';
    } else if (inquiryType === 'ci') {
      typePrefix = '[CI 사용 신청]';
    } else if (isCorruption) {
      typePrefix = '[부패신고 문의]';
    }

    const prefixedSubject = `${typePrefix} ${subject}`;
    const hashedPassword = isCorruption ? hashPassword(password) : null;

    const insertSql = `
      INSERT INTO inquiries (name, email, phone, subject, content, password, file_url, file_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const result = await query(insertSql, [
      cleanName,
      cleanEmail,
      phone || null,
      prefixedSubject,
      content,
      hashedPassword,
      file_url || null,
      file_name || null,
    ]);

    // Send email notification dynamically based on SMTP environment variables
    try {
      const smtpUser = process.env.SMTP_USER?.trim();
      const smtpPass = process.env.SMTP_PASSWORD?.trim();
      const smtpHost = (process.env.SMTP_HOST || 'smtp.mailplug.co.kr').trim();
      const smtpPort = parseInt((process.env.SMTP_PORT || '465').trim(), 10);

      if (smtpUser && smtpPass) {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
          disableFileAccess: true,
          disableUrlAccess: true,
        });

        let recipients = 'jssong@dspharm.com';
        if (typePrefix === '[1:1 문의]') {
          recipients = 'dssale1996@dspharm.com, jssong@dspharm.com';
        } else if (typePrefix === '[부패신고 문의]' || typePrefix === '[CI 사용 신청]') {
          recipients = 'insa@dspharm.com, jssong@dspharm.com';
        }

        let fileAttachmentHtml = '';
        if (file_url) {
          const origin = getBaseOrigin(request);
          const secureDownloadUrl = generateSecureDownloadLink(
            origin,
            file_url,
            file_name || '첨부파일',
            30
          );
          fileAttachmentHtml = renderAttachmentEmailRow(
            secureDownloadUrl,
            file_name || '첨부파일',
            new Date(),
            30
          );
        }

        const safeMailSubject = `[문의 접수] ${prefixedSubject}`.replace(/[\r\n]+/g, ' ').trim().slice(0, 200);
        const safeReplyTo = cleanEmail.replace(/[\r\n]+/g, '').trim();

        await transporter.sendMail({
          from: `"다산제약 홈페이지" <${smtpUser}>`,
          replyTo: safeReplyTo,
          to: recipients,
          subject: safeMailSubject,
          html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
              <h2 style="color: #2e7d32; border-bottom: 2px solid #2e7d32; padding-bottom: 10px;">${typePrefix === '[CI 사용 신청]' ? '새로운 CI 사용 신청이 접수되었습니다.' : '새로운 문의가 접수되었습니다.'}</h2>
              <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <tr>
                  <td style="width: 120px; font-weight: bold; padding: 8px 0;">접수번호:</td>
                  <td style="padding: 8px 0; font-weight: bold;">#${escapeHtml(result.insertId)}</td>
                </tr>
                <tr>
                  <td style="width: 120px; font-weight: bold; padding: 8px 0;">작성자:</td>
                  <td style="padding: 8px 0;">${escapeHtml(cleanName)}</td>
                </tr>
                <tr>
                  <td style="font-weight: bold; padding: 8px 0;">이메일:</td>
                  <td style="padding: 8px 0;">${escapeHtml(cleanEmail)}</td>
                </tr>
                <tr>
                  <td style="font-weight: bold; padding: 8px 0;">연락처:</td>
                  <td style="padding: 8px 0;">${escapeHtml(phone || '미기재')}</td>
                </tr>
                <tr>
                  <td style="font-weight: bold; padding: 8px 0;">제목:</td>
                  <td style="padding: 8px 0; font-weight: bold; color: #1565c0;">${escapeHtml(prefixedSubject)}</td>
                </tr>
                ${fileAttachmentHtml}
              </table>
              <div style="margin-top: 20px; background-color: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 4px solid #2e7d32; white-space: pre-wrap;">
                ${escapeHtml(content)}
              </div>
              <p style="margin-top: 25px; font-size: 11px; color: #999; text-align: center;">이 메일은 다산제약 홈페이지 시스템에서 자동으로 발송되었습니다.</p>
            </div>
          `,
        });
      } else {
        console.warn('SMTP credentials missing; skipped inquiry notification email.');
      }
    } catch (mailErr) {
      console.error('SMTP notification send failed:', mailErr);
    }

    return NextResponse.json({
      message:
        inquiryType === 'ci'
          ? 'CI 사용 신청이 정상적으로 접수되었습니다. 담당 부서 검토 및 승인 후 안내드리겠습니다.'
          : '문의사항이 성공적으로 등록되었습니다.',
      id: result.insertId,
    });
  } catch (err: any) {
    console.error('API Inquiry submission error:', err);
    return NextResponse.json(
      { error: '서버 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email')?.trim().toLowerCase();
    const admin = searchParams.get('admin');

    if (admin === 'true') {
      const auth = await requireAdminAuth(['super_admin', 'editor', 'viewer']);
      if (auth.error) {
        return NextResponse.json({ error: auth.error }, { status: auth.status });
      }

      const selectSql = `
        SELECT id, name, email, phone, subject, content, file_url, file_name, created_at
        FROM inquiries
        ORDER BY created_at DESC
      `;
      const inquiries = await query(selectSql);
      return NextResponse.json(inquiries, { headers: { 'Cache-Control': 'no-store' } });
    }

    if (!email) {
      return NextResponse.json(
        { error: '이메일 주소를 입력해 주세요.' },
        { status: 400 }
      );
    }

    // Disallow query-string password lookups for anonymous reports (use POST /api/inquiries/lookup instead)
    if (email === ANONYMOUS_EMAIL) {
      return NextResponse.json(
        { error: '익명 부패신고 조회는 보안 조회(접수번호 + 비밀번호)를 이용해 주세요.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Prevent unauthenticated PII / IDOR disclosure: require verified email ownership cookie
    const cookieStore = await cookies();
    const verified = verifyEmailVerificationToken(
      cookieStore.get('dasan-email-verified')?.value,
      email
    );
    if (!verified) {
      return NextResponse.json(
        {
          error: '개인정보 보호를 위해 이메일 인증을 완료한 후 문의 내역을 조회하실 수 있습니다.',
          requiresVerification: true,
        },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const selectSql = `
      SELECT id, name, email, phone, subject, content, file_url, file_name, created_at
      FROM inquiries
      WHERE LOWER(email) = ?
      ORDER BY created_at DESC
    `;
    const inquiries = await query(selectSql, [email]);
    return NextResponse.json(inquiries, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err: any) {
    console.error('API Inquiry fetch error:', err);
    return NextResponse.json(
      { error: '문의 내역을 조회하는 중 오류가 발생했습니다.' },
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
        { error: '삭제할 문의사항의 ID가 필요합니다.' },
        { status: 400 }
      );
    }

    const beforeRows = await query<any[]>('SELECT name, subject FROM inquiries WHERE id = ?', [id]);
    const deleted = beforeRows[0] || {};
    const deletedLabel = deleted.subject || `ID:${id}`;

    await query('DELETE FROM inquiries WHERE id = ?', [id]);

    if (auth.session) {
      await logAdminActivity({
        session: auth.session,
        action: 'DELETE',
        menuPath: '1:1 문의 / 접수 관리',
        targetKey: `inquiries:${id}`,
        targetLabel: String(deletedLabel),
        summary: `1:1 문의 / 접수 관리 > 문의 삭제 (${normalizeDisplayValue(deletedLabel)}${deleted.name ? ` / 작성자: ${deleted.name}` : ''})`,
        changes: [{ field: '삭제된 문의', before: normalizeDisplayValue(deletedLabel), after: '삭제됨' }],
        request,
      });
    }

    return NextResponse.json({ message: '문의사항이 성공적으로 삭제되었습니다.' });
  } catch (err: any) {
    console.error('API Inquiry delete error:', err);
    return NextResponse.json(
      { error: '문의사항 삭제 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
