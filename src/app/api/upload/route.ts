import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { v2 as cloudinary } from 'cloudinary';
import { getValidAdminSession, verifyEmailVerificationToken } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ADMIN_MAX_BYTES = 20 * 1024 * 1024; // 20MB for authenticated admins
const PUBLIC_MAX_BYTES = 5 * 1024 * 1024; // 5MB for public inquiry/career forms

const ALLOWED_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif',
  '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
  '.hwp', '.hwpx', '.txt', '.zip',
]);

const BLOCKED_EXTENSIONS = new Set([
  '.svg', '.html', '.htm', '.xhtml', '.js', '.mjs', '.cjs',
  '.php', '.exe', '.dll', '.bat', '.cmd', '.sh', '.ps1', '.xml',
]);

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

function hasValidMagicBytes(ext: string, buf: Buffer): boolean {
  if (buf.length < 4) return ext === '.txt';

  switch (ext) {
    case '.png':
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    case '.jpg':
    case '.jpeg':
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case '.gif':
      return buf.subarray(0, 6).toString('ascii') === 'GIF89a' || buf.subarray(0, 6).toString('ascii') === 'GIF87a';
    case '.webp':
      return buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP';
    case '.pdf':
      return buf.subarray(0, 4).toString('ascii') === '%PDF';
    case '.zip':
    case '.docx':
    case '.xlsx':
    case '.pptx':
    case '.hwpx':
      // ZIP / OOXML / HWPX archive signature (PK..)
      return buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07);
    case '.doc':
    case '.xls':
    case '.ppt':
    case '.hwp':
      // Legacy OLE2 Compound Document or HWP XML/ZIP
      return (
        (buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0) ||
        (buf[0] === 0x50 && buf[1] === 0x4b)
      );
    case '.txt': {
      // Reject HTML/SVG payloads masquerading as plain text
      const head = buf.subarray(0, 1024).toString('utf8').toLowerCase();
      return !head.includes('<script') && !head.includes('<svg') && !head.includes('<!doctype html') && !head.includes('<html');
    }
    default:
      return false;
  }
}

const uploadToCloudinary = (
  buffer: Buffer,
  folder: string,
  filename: string,
  isImage: boolean
): Promise<any> => {
  return new Promise((resolve, reject) => {
    const lastDotIndex = filename.lastIndexOf('.');
    const ext = lastDotIndex !== -1 ? filename.slice(lastDotIndex).toLowerCase() : '';
    const base = lastDotIndex !== -1 ? filename.slice(0, lastDotIndex) : filename;
    const cleanBase = base.replace(/[^a-zA-Z0-9가-힣ㄱ-ㅎㅏ-ㅣ._-]/g, '_').slice(0, 80) || 'file';
    const uniquePublicId = `${cleanBase}_${Date.now()}${isImage ? '' : ext}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: isImage ? 'image' : 'raw',
        use_filename: false,
        unique_filename: false,
        public_id: uniquePublicId,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

export async function POST(request: Request) {
  try {
    const adminSession = await getValidAdminSession();
    const isAdmin = Boolean(adminSession && adminSession.role !== 'viewer');

    if (!isAdmin) {
      // Public uploads must come from either a verified email session or the anonymous corruption report form
      const cookieStore = await cookies();
      const emailToken = cookieStore.get('dasan-email-verified')?.value;
      const verifiedEmail = verifyEmailVerificationToken(emailToken);
      const isCorruptionUpload = request.headers.get('x-upload-context') === 'corruption-inquiry';

      if (!verifiedEmail && !isCorruptionUpload) {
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

    const maxBytes = isAdmin ? ADMIN_MAX_BYTES : PUBLIC_MAX_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
      const maxMb = Math.floor(maxBytes / (1024 * 1024));
      return NextResponse.json(
        { error: `파일 크기는 최대 ${maxMb}MB 이하만 업로드 가능합니다.` },
        { status: 413 }
      );
    }

    const originalName = (file.name || '').replace(/[\r\n]/g, '').trim();
    const lastDot = originalName.lastIndexOf('.');
    const ext = lastDot !== -1 ? originalName.slice(lastDot).toLowerCase() : '';

    if (!ext || BLOCKED_EXTENSIONS.has(ext) || !ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: '허용되지 않는 파일 형식입니다. (이미지, PDF, Office/HWP, ZIP 파일만 가능)' },
        { status: 400 }
      );
    }

    const mime = (file.type || '').toLowerCase();
    if (mime.includes('svg') || mime.includes('html') || mime.includes('javascript')) {
      return NextResponse.json(
        { error: '보안상 허용되지 않는 파일 MIME 형식입니다.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!hasValidMagicBytes(ext, buffer)) {
      return NextResponse.json(
        { error: '파일 내용이 확장자와 일치하지 않거나 손상된 파일입니다.' },
        { status: 400 }
      );
    }

    const isImage = IMAGE_EXTENSIONS.has(ext);
    const folder = isAdmin ? 'dasan' : 'dasan/attachments';
    const result = await uploadToCloudinary(buffer, folder, originalName, isImage);

    return NextResponse.json({
      url: result.secure_url,
      name: originalName,
    });
  } catch (err: any) {
    console.error('File upload error:', err);
    return NextResponse.json({ error: '파일 업로드 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
