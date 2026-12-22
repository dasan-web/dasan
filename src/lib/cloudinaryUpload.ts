import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const ADMIN_MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20MB for authenticated admins
export const PUBLIC_MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB for public inquiry/career forms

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
      return (
        buf.subarray(0, 6).toString('ascii') === 'GIF89a' ||
        buf.subarray(0, 6).toString('ascii') === 'GIF87a'
      );
    case '.webp':
      return (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case '.pdf':
      return buf.subarray(0, 4).toString('ascii') === '%PDF';
    case '.zip':
    case '.docx':
    case '.xlsx':
    case '.pptx':
    case '.hwpx':
      return buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07);
    case '.doc':
    case '.xls':
    case '.ppt':
    case '.hwp':
      return (
        (buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0) ||
        (buf[0] === 0x50 && buf[1] === 0x4b)
      );
    case '.txt': {
      const head = buf.subarray(0, 1024).toString('utf8').toLowerCase();
      return (
        !head.includes('<script') &&
        !head.includes('<svg') &&
        !head.includes('<!doctype html') &&
        !head.includes('<html')
      );
    }
    default:
      return false;
  }
}

function uploadBufferToCloudinary(
  buffer: Buffer,
  folder: string,
  filename: string,
  isImage: boolean
): Promise<any> {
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
}

export type UploadValidationResult =
  | { ok: true; url: string; name: string }
  | { ok: false; error: string; status: number };

/**
 * Validate extension, MIME type, size limit, and magic bytes before uploading to Cloudinary.
 */
export async function validateAndUploadFile(
  file: File,
  options: { isAdmin: boolean; maxBytes?: number; folder?: string }
): Promise<UploadValidationResult> {
  const maxBytes = options.maxBytes ?? (options.isAdmin ? ADMIN_MAX_UPLOAD_BYTES : PUBLIC_MAX_UPLOAD_BYTES);

  if (file.size <= 0 || file.size > maxBytes) {
    const maxMb = Math.floor(maxBytes / (1024 * 1024));
    return {
      ok: false,
      error: `파일 크기는 최대 ${maxMb}MB 이하만 업로드 가능합니다.`,
      status: 413,
    };
  }

  const originalName = (file.name || '').replace(/[\r\n]/g, '').trim();
  const lastDot = originalName.lastIndexOf('.');
  const ext = lastDot !== -1 ? originalName.slice(lastDot).toLowerCase() : '';

  if (!ext || BLOCKED_EXTENSIONS.has(ext) || !ALLOWED_EXTENSIONS.has(ext)) {
    return {
      ok: false,
      error: '허용되지 않는 파일 형식입니다. (이미지, PDF, Office/HWP, ZIP 파일만 가능)',
      status: 400,
    };
  }

  const mime = (file.type || '').toLowerCase();
  if (mime.includes('svg') || mime.includes('html') || mime.includes('javascript')) {
    return {
      ok: false,
      error: '보안상 허용되지 않는 파일 MIME 형식입니다.',
      status: 400,
    };
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  if (!hasValidMagicBytes(ext, buffer)) {
    return {
      ok: false,
      error: '파일 내용이 확장자와 일치하지 않거나 손상된 파일입니다.',
      status: 400,
    };
  }

  const isImage = IMAGE_EXTENSIONS.has(ext);
  const folder = options.folder ?? (options.isAdmin ? 'dasan' : 'dasan/attachments');
  const result = await uploadBufferToCloudinary(buffer, folder, originalName, isImage);

  return {
    ok: true,
    url: result.secure_url,
    name: originalName,
  };
}
