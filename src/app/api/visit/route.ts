import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const rawPage = typeof body?.page === 'string' ? body.page.trim() : '';

    // Validate page path strictly: must start with single '/' and exclude control chars
    if (!rawPage || !rawPage.startsWith('/') || rawPage.startsWith('//')) {
      return NextResponse.json({ error: 'Valid relative page path is required.' }, { status: 400 });
    }
    const cleanPage = rawPage.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 150);

    const resolvedIp = getClientIp(request);
    const ip = resolvedIp === 'unknown' ? '127.0.0.1' : resolvedIp;

    // Rate-limit total visit writes per IP and deduplicate repeated hits on the same page
    const burstLimit = checkRateLimit(`visit:ip:${ip}`, 60, 10 * 60 * 1000);
    if (!burstLimit.allowed) {
      return NextResponse.json({ success: true, throttled: true });
    }
    const pageLimit = checkRateLimit(`visit:page:${ip}:${cleanPage}`, 1, 60 * 1000);
    if (!pageLimit.allowed) {
      return NextResponse.json({ success: true, deduplicated: true });
    }

    // Resolve Device/User-Agent
    const userAgent = request.headers.get('user-agent') || 'Unknown Device';
    let device = 'PC / Browser';
    if (/mobile/i.test(userAgent)) {
      device = 'Mobile / Browser';
      if (/iphone/i.test(userAgent)) device = 'iPhone / Safari';
      else if (/android/i.test(userAgent)) device = 'Android / Chrome';
    } else if (/macintosh/i.test(userAgent)) {
      device = 'macOS / Browser';
      if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) device = 'macOS / Safari';
    } else if (/windows/i.test(userAgent)) {
      device = 'Windows / Browser';
      if (/chrome/i.test(userAgent)) device = 'Windows / Chrome';
      else if (/edge/i.test(userAgent)) device = 'Windows / Edge';
    }

    // Insert log into database
    await query(
      'INSERT INTO visitor_logs (ip, device, page) VALUES (?, ?, ?)',
      [ip.slice(0, 50), device.slice(0, 150), cleanPage]
    );

    try {
      const countRes = await query(
        'SELECT COUNT(DISTINCT ip) AS count FROM visitor_logs WHERE DATE(created_at) = CURDATE()'
      );
      const todayCount = countRes[0]?.count || 0;

      await query(
        'INSERT INTO daily_visitors (visit_date, visitor_count) VALUES (CURDATE(), ?) ON DUPLICATE KEY UPDATE visitor_count = ?',
        [todayCount, todayCount]
      );
    } catch (dbErr) {
      console.error('Failed to update daily_visitors stats:', dbErr);
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('API Visit Log Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
