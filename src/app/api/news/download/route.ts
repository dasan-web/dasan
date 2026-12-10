import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import { query } from '@/lib/db';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function buildCloudinaryDownloadUrl(fileUrl: string): string | null {
  try {
    const parsed = new URL(fileUrl);
    if (parsed.hostname !== 'res.cloudinary.com') return null;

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

    const { file_url: fileUrl, file_name: fileName } = rows[0];
    const targetUrl = buildCloudinaryDownloadUrl(fileUrl) || fileUrl;

    const fileRes = await fetch(targetUrl);
    if (!fileRes.ok) {
      console.error('News attachment fetch failed:', fileRes.status, targetUrl);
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

    const cleanName = (fileName || 'attachment').replace(/[\r\n"]/g, '_');
    const asciiFallback = cleanName.replace(/[^\x20-\x7E]/g, '_') || 'attachment';
    const encodedName = encodeURIComponent(cleanName);

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': safeContentType,
        'Content-Disposition': `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodedName}`,
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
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
