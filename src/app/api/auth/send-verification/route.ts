import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import nodemailer from 'nodemailer';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json({ error: '유효한 이메일 주소를 입력해주세요.' }, { status: 400 });
    }

    const ip = getClientIp(request);
    const ipLimit = checkRateLimit(`otp:send:ip:${ip}`, 8, 10 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: '인증번호 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.' },
        { status: 429, headers: { 'Retry-After': String(ipLimit.retryAfterSec) } }
      );
    }

    const emailLimit = checkRateLimit(`otp:send:email:${rawEmail}`, 4, 10 * 60 * 1000);
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { error: '해당 이메일로 너무 많은 인증 요청이 발생했습니다. 잠시 후 다시 시도해주세요.' },
        { status: 429, headers: { 'Retry-After': String(emailLimit.retryAfterSec) } }
      );
    }

    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASSWORD?.trim();
    const smtpHost = (process.env.SMTP_HOST || 'smtp.mailplug.co.kr').trim();
    const smtpPort = parseInt((process.env.SMTP_PORT || '465').trim(), 10);

    if (!smtpUser || !smtpPass) {
      console.error('SMTP credentials are not configured in environment variables.');
      return NextResponse.json(
        { error: '메일 발송 서버 설정이 완료되지 않았습니다. 관리자에게 문의해주세요.' },
        { status: 503 }
      );
    }

    // Cryptographically secure 6-digit OTP
    const code = crypto.randomInt(100000, 1000000).toString();

    const insertSql = `
      INSERT INTO email_verifications (email, code, expires_at)
      VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))
    `;
    await query(insertSql, [rawEmail, code]);

    try {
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
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 15000,
      });

      await transporter.sendMail({
        from: `"다산제약" <${smtpUser}>`,
        to: rawEmail,
        subject: '[다산제약] 이메일 인증번호 안내',
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
            <h2 style="color: #2e7d32; border-bottom: 2px solid #2e7d32; padding-bottom: 10px;">이메일 인증번호 안내</h2>
            <p>안녕하세요.</p>
            <p>다산제약 본인 확인을 위한 이메일 인증번호입니다.</p>
            <div style="margin: 20px 0; padding: 20px; background-color: #f8f9fa; border-radius: 5px; text-align: center;">
              <span style="font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #333;">${code}</span>
            </div>
            <p style="color: #666; font-size: 14px;">본 인증번호는 5분 동안만 유효합니다.<br/>해당 인증번호를 입력 화면에 기입해 주세요.</p>
            <p style="margin-top: 30px; font-size: 12px; color: #999;">본 메일은 발신전용이며, 회신되지 않습니다.</p>
          </div>
        `,
      });

      return NextResponse.json({ success: true, message: '인증번호가 발송되었습니다.' });
    } catch (mailError: any) {
      console.error('SMTP verification email send failed:', {
        message: mailError?.message || String(mailError),
        code: mailError?.code,
        responseCode: mailError?.responseCode,
        response: mailError?.response,
      });
      // Never leak OTP code in HTTP response on SMTP failure
      return NextResponse.json(
        { error: '인증 메일 발송에 실패했습니다. 잠시 후 다시 시도해주세요.' },
        { status: 503 }
      );
    }
  } catch (error: any) {
    console.error('Failed to create verification record:', error);
    return NextResponse.json(
      { error: '인증번호 발송 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' },
      { status: 500 }
    );
  }
}
