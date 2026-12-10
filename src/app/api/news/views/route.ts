import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    const id = Number(idParam);

    if (!idParam || !Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: '유효한 게시글 ID가 필요합니다.' }, { status: 400 });
    }

    // Throttle repeated view increments per IP + post
    const ip = getClientIp(request);
    const limit = checkRateLimit(`news:views:${ip}:${id}`, 3, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ success: true, throttled: true });
    }

    await query('UPDATE news SET views = COALESCE(views, 0) + 1 WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('API News views update error:', err);
    return NextResponse.json({ error: '조회수 업데이트에 실패했습니다.' }, { status: 500 });
  }
}
