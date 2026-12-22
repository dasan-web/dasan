import { NextResponse } from 'next/server';
import { getValidAdminSession } from '@/lib/auth';
import { query } from '@/lib/db';
import { logAdminActivity } from '@/lib/auditLog';
import fs from 'fs';
import path from 'path';
import { PassThrough } from 'stream';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { ZipArchive } = require('archiver');

    // 1. Verify active, non-expired super_admin session
    const payload = await getValidAdminSession();
    if (!payload) {
      return NextResponse.json({ error: '인증 세션이 만료되었습니다. 다시 로그인해 주세요.' }, { status: 401 });
    }
    if (payload.role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden. Super admin only.' }, { status: 403 });
    }

    const url = new URL(request.url);
    const type = url.searchParams.get('type') === 'db_only' ? 'db_only' : 'full';

    let ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'Unknown IP';
    if (ip === '::1' || ip === '127.0.0.1' || ip === 'Unknown IP') {
      const os = require('os');
      const interfaces = os.networkInterfaces();
      for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name] || []) {
          if (iface.family === 'IPv4' && !iface.internal) {
            ip = iface.address;
            break;
          }
        }
        if (ip !== '::1' && ip !== '127.0.0.1' && ip !== 'Unknown IP') break;
      }
    }

    try {
      await query(
        'INSERT INTO backup_logs (username, name, type, ip_address) VALUES (?, ?, ?, ?)',
        [payload.username, payload.name, type, ip]
      );
    } catch (logErr) {
      console.error('Failed to log backup attempt', logErr);
    }

    await logAdminActivity({
      session: payload,
      action: 'BACKUP',
      menuPath: '백업 설정',
      targetKey: `backup:${type}`,
      targetLabel: type === 'full' ? '전체 백업' : 'DB 전용 백업',
      summary: `백업 설정 > ${type === 'full' ? '전체 백업(데이터 + 첨부파일)' : 'DB 전용 백업'} 다운로드`,
      ipAddress: ip,
    });

    // 2. Fetch Data from all tables (allowlisted identifiers only)
    const tables = [
      'admin_activity_logs', 'admin_contents', 'admin_users', 'daily_visitors',
      'inquiries', 'news', 'pipeline', 'products', 'visitor_logs',
    ] as const;

    const dbData: Record<string, any[]> = {};

    for (const table of tables) {
      try {
        const rows = await query(`SELECT * FROM ${table}`);
        dbData[table] = rows;
      } catch (err) {
        console.error(`Failed to export table ${table}`, err);
      }
    }

    const dbJsonString = JSON.stringify(dbData, null, 2);

    // 3. Create zip stream
    const passThrough = new PassThrough();
    const archive = new ZipArchive({
      zlib: { level: 9 },
    });

    archive.on('error', function (err: any) {
      console.error('Archive error:', err);
      passThrough.end();
    });

    archive.pipe(passThrough);
    archive.append(dbJsonString, { name: 'database_backup.json' });

    if (type !== 'db_only') {
      const uploadsPath = path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', 'uploads');
      if (fs.existsSync(/*turbopackIgnore: true*/ uploadsPath)) {
        archive.directory(uploadsPath, 'uploads');
      }
    }

    archive.finalize();

    const readableStream = new ReadableStream({
      start(controller) {
        passThrough.on('data', (chunk) => controller.enqueue(chunk));
        passThrough.on('end', () => controller.close());
        passThrough.on('error', (err) => controller.error(err));
      },
    });

    const dateStr = new Date().toISOString().replace(/[:.]/g, '-');
    return new NextResponse(readableStream, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="dasan_backup_${dateStr}.zip"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: any) {
    console.error('Backup generation failed:', error);
    return NextResponse.json(
      { error: '백업 파일 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
