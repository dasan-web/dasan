import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireAdminAuth } from '@/lib/auth';
import nodemailer from 'nodemailer';
import {
  getBaseOrigin,
  generateSecureDownloadLink,
  renderAttachmentEmailRow,
  isAllowedDownloadUrl,
} from '@/lib/secureLink';
import { escapeHtml } from '@/lib/sanitize';

const ALLOWED_RESEND_DOMAINS = new Set(['dspharm.com']);

function parseAndValidateRecipients(raw: string): string[] | null {
  const list = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (list.length === 0 || list.length > 10) return null;

  for (const addr of list) {
    const match = addr.match(/^[^\s@]+@([^\s@]+)$/);
    if (!match) return null;
    if (!ALLOWED_RESEND_DOMAINS.has(match[1])) {
      return null;
    }
  }
  return list;
}

export async function POST(request: Request) {
  // Strictly restrict resend to super_admin and editor (blocks viewer, connect_editor, editor3)
  const auth = await requireAdminAuth(['super_admin', 'editor']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id, targetEmail } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: '재발송할 문의/지원서 ID가 필요합니다.' },
        { status: 400 }
      );
    }

    const rows = await query('SELECT * FROM inquiries WHERE id = ?', [id]);
    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: '해당 내역을 찾을 수 없습니다.' },
        { status: 404 }
      );
    }

    const inquiry = rows[0];
    const { name, email, phone, subject, content, file_url, file_name, created_at } = inquiry;

    const isCareer = subject.startsWith('[상시 채용지원]');
    const isCorruption = subject.startsWith('[부패신고 문의]');
    const isCiRequest = subject.startsWith('[CI 사용 신청]');
    const isSales = subject.startsWith('[영업 문의]') || subject.startsWith('[1:1 문의]');

    let recipients = '';
    if (typeof targetEmail === 'string' && targetEmail.trim()) {
      const validated = parseAndValidateRecipients(targetEmail);
      if (!validated) {
        return NextResponse.json(
          { error: '사내 이메일(@dspharm.com) 주소로만 재발송할 수 있습니다.' },
          { status: 400 }
        );
      }
      recipients = validated.join(', ');
    } else if (isCareer || isCorruption || isCiRequest) {
      recipients = 'insa@dspharm.com, jssong@dspharm.com';
    } else if (isSales) {
      recipients = 'dssale1996@dspharm.com, jssong@dspharm.com';
    } else {
      recipients = 'jssong@dspharm.com';
    }

    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASSWORD?.trim();
    const smtpHost = (process.env.SMTP_HOST || 'smtp.mailplug.co.kr').trim();
    const smtpPort = parseInt((process.env.SMTP_PORT || '465').trim(), 10);

    if (!smtpUser || !smtpPass) {
      return NextResponse.json(
        { error: 'SMTP 환경변수 설정이 누락되었습니다.' },
        { status: 500 }
      );
    }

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

    let fileAttachmentHtml = '';
    if (file_url && isAllowedDownloadUrl(file_url)) {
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

    const mailTitle = (
      isCareer
        ? `[다산제약 채용] [재발송] ${subject}`
        : `[문의 접수] [재발송] ${subject}`
    )
      .replace(/[\r\n]+/g, ' ')
      .trim()
      .slice(0, 200);
    const safeReplyTo = email ? String(email).replace(/[\r\n]+/g, '').trim() : undefined;

    const fromTitle = isCareer ? '다산제약 채용시스템' : '다산제약 홈페이지';

    await transporter.sendMail({
      from: `"${fromTitle}" <${smtpUser}>`,
      replyTo: safeReplyTo,
      to: recipients,
      subject: mailTitle,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; max-width: 650px; border: 1px solid #e2e8f0; padding: 24px; border-radius: 12px;">
          <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; color: #047857; padding: 10px 14px; border-radius: 8px; font-weight: bold; margin-bottom: 18px; font-size: 13px;">
            📢 본 메일은 관리자 대시보드에서 수동 재발송된 알림 메일입니다.
          </div>
          <h2 style="color: #047857; border-bottom: 2px solid #047857; padding-bottom: 12px; margin-top: 0;">
            ${isCareer ? '상시 입사지원서 접수 안내 (재발송)' : '고객 문의 접수 안내 (재발송)'}
          </h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <tr>
              <td style="width: 130px; font-weight: bold; padding: 8px 0; color: #475569;">작성자/지원자:</td>
              <td style="padding: 8px 0; color: #0f172a; font-weight: bold;">${escapeHtml(name)}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 8px 0; color: #475569;">연락처:</td>
              <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(phone || '미기재')}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 8px 0; color: #475569;">이메일:</td>
              <td style="padding: 8px 0; color: #0f172a;">${escapeHtml(email || '미기재')}</td>
            </tr>
            <tr>
              <td style="font-weight: bold; padding: 8px 0; color: #475569;">제목:</td>
              <td style="padding: 8px 0; color: #1565c0; font-weight: bold;">${escapeHtml(subject)}</td>
            </tr>
            ${fileAttachmentHtml}
            <tr>
              <td style="font-weight: bold; padding: 12px 0 6px; color: #475569; vertical-align: top;" colspan="2">
                ${isCareer ? '자기소개 및 주요 경력 / 내용:' : '문의 내용:'}
              </td>
            </tr>
            <tr>
              <td colspan="2" style="background-color: #f8fafc; padding: 16px; border-radius: 8px; white-space: pre-wrap; color: #334155; font-size: 14px; border: 1px solid #e2e8f0;">${escapeHtml(content || '(내용 없음)')}</td>
            </tr>
          </table>
          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
            • 원 접수 일시: ${new Date(created_at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}<br/>
            • 재발송 수신처: ${escapeHtml(recipients)}<br/>
            • 본 메일은 다산제약 공식 웹사이트 관리자 대시보드를 통해 발송되었습니다.
          </div>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message: '메일이 성공적으로 재발송되었습니다.',
      recipients,
    });
  } catch (error: any) {
    console.error('Email resend error:', error);
    return NextResponse.json(
      { error: '메일 재발송 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' },
      { status: 500 }
    );
  }
}
