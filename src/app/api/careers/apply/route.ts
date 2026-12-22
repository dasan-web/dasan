import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from '@/lib/db';
import { verifyEmailVerificationToken } from '@/lib/auth';
import nodemailer from 'nodemailer';
import {
  getBaseOrigin,
  generateSecureDownloadLink,
  renderAttachmentEmailRow,
  isAllowedDownloadUrl,
} from '@/lib/secureLink';
import { escapeHtml } from '@/lib/sanitize';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

function sanitizeMailHeader(val: unknown, maxLen = 200): string {
  return String(val ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const applyLimit = checkRateLimit(`careers:apply:${ip}`, 10, 15 * 60 * 1000);
    if (!applyLimit.allowed) {
      return NextResponse.json(
        { error: '지원서 접수 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' },
        { status: 429, headers: { 'Retry-After': String(applyLimit.retryAfterSec) } }
      );
    }
    const body = await request.json();
    const {
      name,
      email,
      phone,
      role = '생산직',
      careerType = '신입',
      location = '무관',
      memo = '',
      file_url = null,
      file_name = null,
      recaptchaToken,
    } = body;

    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: '성명, 이메일, 연락처는 필수 입력 항목입니다.' },
        { status: 400 }
      );
    }

    if (!recaptchaToken) {
      return NextResponse.json(
        { error: '자동가입 방지 체크(reCAPTCHA)가 누락되었습니다.' },
        { status: 400 }
      );
    }

    const secretKey = process.env.RECAPTCHA_SECRET_KEY?.trim();
    if (!secretKey) {
      console.error('RECAPTCHA_SECRET_KEY is not configured.');
      return NextResponse.json(
        { error: '보안 검증 설정이 완료되지 않았습니다. 관리자에게 문의해주세요.' },
        { status: 503 }
      );
    }

    const verifyBody = new URLSearchParams({
      secret: secretKey,
      response: recaptchaToken,
    });

    const verifyRes = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: verifyBody.toString(),
    });
    const verifyData = await verifyRes.json();

    if (!verifyData.success) {
      return NextResponse.json(
        { error: 'reCAPTCHA 인증에 실패했습니다. 다시 시도해주세요.' },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();

    // Verify email ownership strictly via signed HttpOnly cookie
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

    if (file_url && !isAllowedDownloadUrl(file_url)) {
      return NextResponse.json(
        { error: '허용되지 않은 첨부파일 경로입니다.' },
        { status: 400 }
      );
    }

    const subject = `[상시 채용지원] [${role}] ${name} (${careerType})`;
    const content = `
[상시 인재풀 입사지원서]
- 지원 직무: ${role}
- 경력 구분: ${careerType}
- 지원자 성명: ${name}
- 연락처: ${phone}
- 이메일: ${cleanEmail}
- 희망 근무지: ${location}
- 첨부 서류: ${file_name ? `${file_name}` : '미첨부'}

[자기소개 및 주요 경력]
${memo || '내용 없음'}
    `.trim();

    const insertSql = `
      INSERT INTO inquiries (name, email, phone, subject, content, password, file_url, file_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await query(insertSql, [
      name,
      cleanEmail,
      phone,
      subject,
      content,
      null,
      file_url || null,
      file_name || null,
    ]);

    try {
      const smtpUser = process.env.SMTP_USER?.trim();
      const smtpPass = process.env.SMTP_PASSWORD?.trim();
      const smtpHost = (process.env.SMTP_HOST || 'smtp.mailplug.co.kr').trim();
      const smtpPort = parseInt((process.env.SMTP_PORT || '465').trim(), 10);

      if (smtpUser && smtpPass) {
        const origin = getBaseOrigin(request);
        const secureDownloadUrl = file_url
          ? generateSecureDownloadLink(origin, file_url, file_name || '이력서첨부파일', 30)
          : null;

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
          connectionTimeout: 10000,
          greetingTimeout: 10000,
          socketTimeout: 10000,
        });

        const fileAttachmentHtml = secureDownloadUrl
          ? renderAttachmentEmailRow(secureDownloadUrl, file_name || '이력서첨부파일', new Date(), 30)
          : '';

        const safeMailSubject = sanitizeMailHeader(`[다산제약 채용] ${subject}`);
        const safeReplyTo = sanitizeMailHeader(cleanEmail, 120);

        await transporter.sendMail({
          from: `"다산제약 채용시스템" <${smtpUser}>`,
          replyTo: safeReplyTo,
          to: ['insa@dspharm.com', 'jssong@dspharm.com'],
          subject: safeMailSubject,
          html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 650px; border: 1px solid #e2e8f0; padding: 24px; border-radius: 12px;">
              <h2 style="color: #047857; border-bottom: 2px solid #047857; padding-bottom: 12px; margin-top: 0;">새로운 상시 입사지원서가 접수되었습니다.</h2>
              <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <tr>
                  <td style="width: 130px; font-weight: bold; padding: 8px 0; color: #475569;">지원 부문:</td>
                  <td style="padding: 8px 0; font-weight: bold; color: #0f172a;">${escapeHtml(role)} (${escapeHtml(careerType)})</td>
                </tr>
                <tr>
                  <td style="font-weight: bold; padding: 8px 0; color: #475569;">지원자 성명:</td>
                  <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(name)}</td>
                </tr>
                <tr>
                  <td style="font-weight: bold; padding: 8px 0; color: #475569;">연락처:</td>
                  <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(phone)}</td>
                </tr>
                <tr>
                  <td style="font-weight: bold; padding: 8px 0; color: #475569;">이메일:</td>
                  <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(cleanEmail)}</td>
                </tr>
                <tr>
                  <td style="font-weight: bold; padding: 8px 0; color: #475569;">희망 근무지:</td>
                  <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(location)}</td>
                </tr>
                ${fileAttachmentHtml}
                <tr>
                  <td style="font-weight: bold; padding: 12px 0 6px; color: #475569; vertical-align: top;" colspan="2">자기소개 및 주요 경력:</td>
                </tr>
                <tr>
                  <td colspan="2" style="background-color: #f8fafc; padding: 16px; border-radius: 8px; white-space: pre-wrap; color: #334155; font-size: 14px; border: 1px solid #e2e8f0;">${escapeHtml(memo || '(기재 내용 없음)')}</td>
                </tr>
              </table>
              <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
                본 메일은 다산제약 공식 웹사이트 인재채용 상시 접수 시스템을 통해 발송되었습니다.
              </div>
            </div>
          `,
        });

        if (cleanEmail.includes('@')) {
          await transporter.sendMail({
            from: `"다산제약 채용시스템" <${smtpUser}>`,
            to: cleanEmail,
            subject: '[다산제약] 상시 인재풀 입사지원서가 정상적으로 접수되었습니다.',
            html: `
              <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 650px; border: 1px solid #e2e8f0; padding: 24px; border-radius: 12px;">
                <h2 style="color: #047857; border-bottom: 2px solid #047857; padding-bottom: 12px; margin-top: 0;">상시 인재풀 입사지원 접수 완료</h2>
                <p style="font-size: 15px; color: #1e293b;">안녕하세요, <strong>${escapeHtml(name)}</strong>님.</p>
                <p style="font-size: 14px; color: #475569;">
                  다산제약 상시 인재풀에 소중한 지원서를 등록해 주셔서 감사드립니다.<br/>
                  제출해주신 지원서는 인재 데이터베이스에 안전하게 보관되며, 해당 직무의 채용 소요 발생 시 최우선으로 검토하여 기재해주신 연락처로 개별 안내를 드리겠습니다.
                </p>
                <table style="width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 14px;">
                  <tr>
                    <td style="width: 120px; font-weight: bold; padding: 8px 0; color: #64748b;">지원 부문:</td>
                    <td style="padding: 8px 0; font-weight: bold; color: #0f172a;">${escapeHtml(role)} (${escapeHtml(careerType)})</td>
                  </tr>
                  <tr>
                    <td style="width: 120px; font-weight: bold; padding: 8px 0; color: #64748b;">희망 근무지:</td>
                    <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(location)}</td>
                  </tr>
                  <tr>
                    <td style="width: 120px; font-weight: bold; padding: 8px 0; color: #64748b;">접수 일시:</td>
                    <td style="padding: 8px 0; color: #0f172a;">${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}</td>
                  </tr>
                </table>
                <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8;">
                  본 메일은 발신전용 메일이며 회신되지 않습니다. 채용 관련 문의는 <strong>insa@dspharm.com</strong>으로 문의해 주시기 바랍니다.
                </div>
              </div>
            `,
          });
        }
      } else {
        console.warn('SMTP credentials missing; skipped career notification emails.');
      }
    } catch (emailErr) {
      console.error('Career application notification email sending failed:', emailErr);
    }

    return NextResponse.json({
      success: true,
      message: '지원서가 정상적으로 접수되었습니다.',
    });
  } catch (error: any) {
    console.error('Career application submission error:', error);
    return NextResponse.json(
      { error: '지원서 접수 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' },
      { status: 500 }
    );
  }
}
