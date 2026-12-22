import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { query } from '@/lib/db';
import { isAllowedDownloadUrl } from '@/lib/secureLink';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function buildCloudinaryDownloadUrl(fileUrl: string): string | null {
  try {
    const parsed = new URL(fileUrl);
    if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'res.cloudinary.com') {
      return null;
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
    if (cloudName && !parsed.pathname.startsWith(`/${cloudName}/`)) {
      return null;
    }

    // Path format: /<cloud_name>/<resource_type>/upload/(v<version>/)?<public_id>
    const match = parsed.pathname.match(/^\/[^/]+\/(raw|image|video)\/upload\/(?:v\d+\/)?(.+)$/);
    if (!match) return null;

    const resourceType = match[1] as 'raw' | 'image' | 'video';
    const rawPath = decodeURIComponent(match[2]);

    if (resourceType === 'raw') {
      return cloudinary.utils.private_download_url(rawPath, '', {
        resource_type: 'raw',
        type: 'upload',
        attachment: true,
      });
    }

    const lastDot = rawPath.lastIndexOf('.');
    const publicId = lastDot !== -1 ? rawPath.slice(0, lastDot) : rawPath;
    const format = lastDot !== -1 ? rawPath.slice(lastDot + 1) : '';

    return cloudinary.utils.private_download_url(publicId, format, {
      resource_type: resourceType,
      type: 'upload',
      attachment: true,
    });
  } catch {
    return null;
  }
}

async function fetchAllowlistedAttachment(targetUrl: string): Promise<Response | null> {
  const firstRes = await fetch(targetUrl, { redirect: 'manual' });

  if ([301, 302, 303, 307, 308].includes(firstRes.status)) {
    const location = firstRes.headers.get('location');
    if (!location) return null;
    let resolvedRedirect: string;
    try {
      resolvedRedirect = new URL(location, targetUrl).toString();
    } catch {
      return null;
    }
    if (!isAllowedDownloadUrl(resolvedRedirect)) {
      return null;
    }
    return fetch(resolvedRedirect, { redirect: 'error' });
  }

  return firstRes;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    const id = idParam ? parseInt(idParam, 10) : NaN;

    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: '유효하지 않은 게시글 ID입니다.' }, { status: 400 });
    }

    const rows = await query<any[]>(
      'SELECT file_url, file_name FROM news WHERE id = ? LIMIT 1',
      [id]
    );

    if (!rows || rows.length === 0 || !rows[0].file_url) {
      return NextResponse.json({ error: '첨부파일을 찾을 수 없습니다.' }, { status: 404 });
    }

    const fileUrl = String(rows[0].file_url).trim();
    const fileName = rows[0].file_name ? String(rows[0].file_name) : 'attachment';

    // Strict SSRF allowlist check before any local disk read or outbound fetch
    if (!isAllowedDownloadUrl(fileUrl)) {
      return NextResponse.json(
        { error: '보안 정책상 허용되지 않는 첨부파일 경로입니다.' },
        { status: 403 }
      );
    }

    const cleanName = (fileName || 'attachment').replace(/[\r\n"]/g, '_');
    const asciiFallback = cleanName.replace(/[^\x20-\x7E]/g, '_') || 'attachment';
    const encodedName = encodeURIComponent(cleanName);

    const commonHeaders = {
      'Content-Disposition': `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodedName}`,
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    };

    // Handle legacy relative /uploads/... files strictly within public/uploads
    if (fileUrl.startsWith('/uploads/')) {
      const uploadsRoot = path.resolve(/*turbopackIgnore: true*/ process.cwd(), 'public', 'uploads');
      const relativeSub = fileUrl.slice('/uploads/'.length);
      const targetPath = path.resolve(/*turbopackIgnore: true*/ uploadsRoot, relativeSub);

      if (!targetPath.startsWith(uploadsRoot + path.sep) || !fs.existsSync(/*turbopackIgnore: true*/ targetPath)) {
        return NextResponse.json({ error: '첨부파일을 찾을 수 없습니다.' }, { status: 404 });
      }

      const fileBuf = fs.readFileSync(/*turbopackIgnore: true*/ targetPath);
      return new NextResponse(fileBuf, {
        status: 200,
        headers: {
          'Content-Type': 'application/octet-stream',
          ...commonHeaders,
        },
      });
    }

    const targetUrl = buildCloudinaryDownloadUrl(fileUrl) || fileUrl;
    const fileRes = await fetchAllowlistedAttachment(targetUrl);

    if (!fileRes) {
      return NextResponse.json(
        { error: '보안 정책상 허용되지 않는 리다이렉트 경로입니다.' },
        { status: 403 }
      );
    }

    if (!fileRes.ok) {
      console.error('News attachment fetch failed:', fileRes.status);
      return NextResponse.json(
        { error: '첨부파일을 불러오는데 실패했습니다.' },
        { status: 502 }
      );
    }

    const arrayBuffer = await fileRes.arrayBuffer();
    const rawContentType = (fileRes.headers.get('content-type') || 'application/octet-stream').toLowerCase();
    const safeContentType =
      rawContentType.includes('html') || rawContentType.includes('svg') || rawContentType.includes('javascript')
        ? 'application/octet-stream'
        : rawContentType;

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': safeContentType,
        ...commonHeaders,
      },
    });
  } catch (err: any) {
    console.error('News download error:', err);
    return NextResponse.json(
      { error: '첨부파일 다운로드 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
