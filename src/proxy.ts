import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const isVercel = process.env.VERCEL === '1';
  const { pathname } = request.nextUrl;

  if (isVercel) {
    if (pathname.startsWith('/api/management') || pathname.startsWith('/api/backup')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (pathname.startsWith('/management')) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/management/:path*',
    '/api/management/:path*',
    '/api/backup/:path*',
    '/api/backup',
  ],
};
