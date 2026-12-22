import crypto from 'crypto';
import { getSiteUrl } from '@/lib/siteUrl';
import { escapeHtml } from '@/lib/sanitize';

const globalForDownloadWarn = globalThis as unknown as { __dasanDownloadSecretWarned?: boolean };

function getDownloadKey(): Buffer {
  const dedicated =
    process.env.DOWNLOAD_TOKEN_SECRET?.trim() ||
    process.env.SESSION_SECRET?.trim();
  if (dedicated && dedicated.length >= 16) {
    return crypto.createHash('sha256').update(`dasan-download-v2:${dedicated}`).digest();
  }

  if (!globalForDownloadWarn.__dasanDownloadSecretWarned) {
    globalForDownloadWarn.__dasanDownloadSecretWarned = true;
    console.warn(
      '[SECURITY] DOWNLOAD_TOKEN_SECRET is not set. Set a strong random DOWNLOAD_TOKEN_SECRET (32+ bytes hex) in your environment.'
    );
  }

  const runtimeSecret = process.env.DB_PASSWORD?.trim() || process.env.CLOUDINARY_API_SECRET?.trim();
  if (runtimeSecret) {
    return crypto.createHash('sha256').update(`dasan-download-v2:${runtimeSecret}`).digest();
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('[SECURITY] Missing DOWNLOAD_TOKEN_SECRET in production environment.');
  }

  return crypto.createHash('sha256').update('dasan-dev-download-token').digest();
}

function getLegacyDownloadKey(): Buffer | null {
  const secret = process.env.DB_PASSWORD?.trim();
  if (!secret) return null;
  return crypto.createHash('sha256').update(secret).digest();
}

export interface SecureDownloadPayload {
  url: string;
  name: string;
  expiresAt: number; // timestamp in ms
}

/**
 * Validate that a file download URL points strictly to trusted storage (Cloudinary account or own site).
 * Prevents SSRF against internal network or cloud metadata endpoints.
 */
export function isAllowedDownloadUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();

  // Allow relative local upload paths if any legacy records exist
  if (trimmed.startsWith('/uploads/') && !trimmed.includes('..')) {
    return true;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password) return false;

  const hostname = parsed.hostname.toLowerCase();

  // 1. Allow Cloudinary storage for this account
  if (hostname === 'res.cloudinary.com') {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    if (cloudName) {
      return parsed.pathname.startsWith(`/${cloudName}/`);
    }
    return true;
  }

  // 2. Allow trusted public site origin's /uploads/ path only
  try {
    const siteHost = new URL(getSiteUrl()).hostname.toLowerCase();
    if (hostname === siteHost && parsed.pathname.startsWith('/uploads/')) {
      return true;
    }
  } catch {}

  return false;
}

/**
 * Return trusted base origin without trusting arbitrary Host / X-Forwarded-Host headers (prevents Host Header Injection).
 */
export function getBaseOrigin(request?: Request): string {
  if (process.env.NODE_ENV !== 'production' && request) {
    const host = request.headers.get('host');
    if (host && /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)) {
      return `http://${host}`;
    }
  }
  return getSiteUrl();
}

/**
 * Generate a 30-day security expiring download link using authenticated AES-256-GCM.
 */
export function generateSecureDownloadLink(
  origin: string,
  fileUrl: string,
  fileName: string,
  days = 30
): string {
  if (!isAllowedDownloadUrl(fileUrl)) {
    throw new Error('허용되지 않은 첨부파일 URL입니다.');
  }

  const expiresAt = Date.now() + days * 24 * 60 * 60 * 1000;
  const payload: SecureDownloadPayload = {
    url: fileUrl,
    name: fileName,
    expiresAt,
  };

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getDownloadKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const token = `v2_${iv.toString('hex')}_${authTag.toString('hex')}_${encrypted.toString('hex')}`;

  return `${origin}/api/download/secure?token=${encodeURIComponent(token)}`;
}

/**
 * Verify token, check expiration, and enforce URL allowlist.
 * Supports both new v2 (AES-256-GCM) and legacy 30-day links already sent in emails.
 */
export function verifySecureDownloadToken(token: string): SecureDownloadPayload | { error: string } {
  try {
    if (!token) {
      return { error: '유효하지 않은 다운로드 링크입니다.' };
    }

    let payload: SecureDownloadPayload;

    if (token.startsWith('v2_')) {
      const parts = token.split('_');
      if (parts.length !== 4) {
        return { error: '유효하지 않은 다운로드 링크입니다.' };
      }
      const [, ivHex, authTagHex, encryptedHex] = parts;
      const iv = Buffer.from(ivHex, 'hex');
      const authTag = Buffer.from(authTagHex, 'hex');
      if (iv.length !== 12 || authTag.length !== 16) {
        return { error: '유효하지 않은 다운로드 링크입니다.' };
      }
      const decipher = crypto.createDecipheriv('aes-256-gcm', getDownloadKey(), iv);
      decipher.setAuthTag(authTag);
      const decrypted = Buffer.concat([
        decipher.update(Buffer.from(encryptedHex, 'hex')),
        decipher.final(),
      ]).toString('utf8');
      payload = JSON.parse(decrypted);
    } else if (token.includes('_')) {
      // Legacy CBC verification for previously emailed links within their 30-day window (requires runtime DB_PASSWORD)
      const legacyKey = getLegacyDownloadKey();
      if (!legacyKey) {
        return { error: '유효하지 않은 다운로드 링크입니다.' };
      }
      const parts = token.split('_');
      if (parts.length !== 2) {
        return { error: '유효하지 않은 다운로드 링크입니다.' };
      }
      const [ivHex, encryptedHex] = parts;
      if (!/^[0-9a-f]{32}$/i.test(ivHex) || !/^[0-9a-f]+$/i.test(encryptedHex) || encryptedHex.length % 32 !== 0) {
        return { error: '유효하지 않은 다운로드 링크입니다.' };
      }
      const iv = Buffer.from(ivHex, 'hex');
      const decipher = crypto.createDecipheriv('aes-256-cbc', legacyKey, iv);
      let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      payload = JSON.parse(decrypted);
    } else {
      return { error: '유효하지 않은 다운로드 링크입니다.' };
    }

    if (!payload || typeof payload.url !== 'string' || typeof payload.expiresAt !== 'number') {
      return { error: '유효하지 않은 다운로드 링크입니다.' };
    }

    if (Date.now() > payload.expiresAt) {
      return { error: '다운로드 유효기간(30일)이 만료된 보안 링크입니다.' };
    }

    if (!isAllowedDownloadUrl(payload.url)) {
      return { error: '보안 정책상 허용되지 않는 파일 경로입니다.' };
    }

    return payload;
  } catch {
    return { error: '다운로드 링크 검증에 실패했습니다.' };
  }
}

/**
 * Format a date range string for Korea timezone (Asia/Seoul)
 */
export function formatExpiryPeriod(startDate: Date = new Date(), days = 30) {
  const endDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);

  const formatDate = (d: Date) => {
    return d.toLocaleDateString('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).replace(/\. /g, '.').replace(/\.$/, '');
  };

  const formatDateTime = (d: Date) => {
    return d.toLocaleString('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  return {
    startStr: formatDate(startDate),
    endStr: formatDate(endDate),
    endDateTimeStr: formatDateTime(endDate),
    periodStr: `${formatDate(startDate)} ~ ${formatDate(endDate)} (${days}일간)`,
  };
}

/**
 * Render email HTML table row for secure attachment with clear 30-day validity explanation
 */
export function renderAttachmentEmailRow(
  secureDownloadUrl: string,
  fileName: string,
  sendDate: Date = new Date(),
  days = 30
): string {
  const { startStr, endStr, endDateTimeStr } = formatExpiryPeriod(sendDate, days);
  const safeName = escapeHtml(fileName || '첨부파일');
  const safeUrl = escapeHtml(secureDownloadUrl);

  return `
    <tr>
      <td style="font-weight: bold; padding: 12px 0 6px; color: #475569; vertical-align: top; width: 130px;">첨부파일:</td>
      <td style="padding: 10px 0;">
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px;">
          <div style="margin-bottom: 10px;">
            <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #047857; color: #ffffff !important; text-decoration: none; font-weight: bold; font-size: 13px; padding: 9px 18px; border-radius: 7px;">
              📎 ${safeName} 다운로드
            </a>
          </div>
          <div style="background-color: #fff1f2; border: 1px solid #fecdd3; border-radius: 8px; padding: 12px 14px; font-size: 12px; line-height: 1.6; color: #9f1239;">
            <div style="color: #be123c; font-size: 12px; font-weight: 600; margin-bottom: 6px;">
              • 다운로드 가능 기간: <span style="background-color: #ffe4e6; padding: 2px 6px; border-radius: 4px;">${startStr} ~ ${endStr} (${days}일간)</span><br/>
              • 링크 만료 예정 일시: ${endDateTimeStr} 까지
            </div>
            <div style="border-top: 1px dashed #fecdd3; padding-top: 6px; color: #475569; font-size: 11px; line-height: 1.5;">
              ※ 개인정보 보호 및 사내 보안 규정에 따라 <strong>메일 발송 시점부터 30일 경과 시 외부 다운로드 링크가 자동 만료</strong>됩니다.<br/>
              ※ 30일 이후 원본 파일 열람이 필요한 사내 담당자는 <strong>[관리자 대시보드]</strong>에 로그인하여 영구 보관된 원본 서류를 언제든지 확인 및 다운로드하실 수 있습니다.
            </div>
          </div>
        </div>
      </td>
    </tr>
  `;
}
