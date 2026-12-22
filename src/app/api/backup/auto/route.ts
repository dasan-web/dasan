import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/auth';
import { extractRequestIp } from '@/lib/auditLog';
import {
  getAutoBackupSchedule,
  saveAutoBackupSchedule,
  listServerBackupFiles,
  runServerBackup,
  getBackupDir,
  getHostBackupPathLabel,
  getHostSourcePathLabel,
  isLinuxServerRuntime,
  isValidBackupFileName,
  readBackupFileLog,
  BACKUP_LOG_FILENAME,
} from '@/lib/autoBackup';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminAuth(['super_admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const downloadFile = searchParams.get('download')?.trim();
    const isLinuxServer = isLinuxServerRuntime();

    if (downloadFile) {
      if (!isLinuxServer) {
        return NextResponse.json(
          { error: '리눅스 서버 환경에서만 서버 백업 파일을 다운로드할 수 있습니다.' },
          { status: 400 }
        );
      }
      if (!isValidBackupFileName(downloadFile)) {
        return NextResponse.json({ error: '유효하지 않은 파일명입니다.' }, { status: 400 });
      }
      const backupDir = getBackupDir();
      const targetPath = path.join(/*turbopackIgnore: true*/ backupDir, downloadFile);
      if (!fs.existsSync(/*turbopackIgnore: true*/ targetPath)) {
        return NextResponse.json({ error: '파일을 찾을 수 없습니다.' }, { status: 404 });
      }

      const stat = fs.statSync(/*turbopackIgnore: true*/ targetPath);
      const nodeStream = fs.createReadStream(/*turbopackIgnore: true*/ targetPath);
      const webStream = Readable.toWeb(nodeStream) as ReadableStream;
      const contentType = downloadFile.endsWith('.zip')
        ? 'application/zip'
        : downloadFile.endsWith('.log')
        ? 'text/plain; charset=utf-8'
        : 'application/sql; charset=utf-8';

      return new NextResponse(webStream, {
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `attachment; filename="${downloadFile}"`,
          'Content-Length': String(stat.size),
          'Cache-Control': 'no-store',
        },
      });
    }

    const schedule = await getAutoBackupSchedule(true);
    const files = isLinuxServer ? listServerBackupFiles() : [];
    const logLines = isLinuxServer ? readBackupFileLog(100) : [];

    return NextResponse.json(
      {
        schedule,
        backupDir: isLinuxServer ? getBackupDir() : getHostBackupPathLabel(),
        hostPathHint: getHostBackupPathLabel(),
        sourcePathHint: getHostSourcePathLabel(),
        logFileName: BACKUP_LOG_FILENAME,
        logLines,
        files,
        isLinuxServer,
        isVercel: process.env.VERCEL === '1',
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err: any) {
    console.error('API backup/auto GET error:', err);
    return NextResponse.json(
      { error: '자동 백업 정보를 불러오는 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminAuth(['super_admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const saved = await saveAutoBackupSchedule({
      enabled: body.enabled,
      hour: body.hour,
      minute: body.minute,
      retentionDays: body.retentionDays,
      includeUploads: body.includeUploads,
      notifyEnabled: body.notifyEnabled,
      notifyEmail: body.notifyEmail,
    });

    return NextResponse.json({
      message: '자동 백업 스케줄 설정이 저장되었습니다.',
      schedule: saved,
    });
  } catch (err: any) {
    console.error('API backup/auto PUT error:', err);
    return NextResponse.json(
      { error: '자동 백업 설정 저장 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth(['super_admin']);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error || '권한이 없습니다.' }, { status: auth.status || 401 });
  }

  if (!isLinuxServerRuntime()) {
    return NextResponse.json(
      {
        error: `로컬 PC에는 백업 파일을 저장하지 않습니다. 리눅스 서버(192.168.20.85)에 배포된 관리자 페이지에서 실행 시 ${getHostBackupPathLabel()} 경로에 직접 저장됩니다.`,
      },
      { status: 400 }
    );
  }

  try {
    const ip = extractRequestIp(request);
    const result = await runServerBackup({
      trigger: 'manual',
      username: auth.session.username,
      name: auth.session.name,
      ipAddress: ip,
    });

    return NextResponse.json({
      message: result.emailSent
        ? '리눅스 서버에 DASAN 전체 백업이 저장되었고 알림 메일이 발송되었습니다.'
        : '리눅스 서버에 DASAN 전체 백업이 저장되었습니다.',
      result,
      files: listServerBackupFiles(),
      logLines: readBackupFileLog(100),
    });
  } catch (err: any) {
    console.error('API backup/auto POST error:', err);
    return NextResponse.json(
      {
        error: '서버 백업 저장 중 오류가 발생했습니다. 서버 백업 로그를 확인해 주세요.',
        logLines: readBackupFileLog(100),
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminAuth(['super_admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isLinuxServerRuntime()) {
    return NextResponse.json(
      { error: '리눅스 서버 환경에서만 서버 백업 파일을 삭제할 수 있습니다.' },
      { status: 400 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get('file')?.trim() || '';

    if (!isValidBackupFileName(fileName)) {
      return NextResponse.json({ error: '유효하지 않은 파일명입니다.' }, { status: 400 });
    }
    if (fileName === BACKUP_LOG_FILENAME) {
      return NextResponse.json({ error: '로그 파일은 삭제할 수 없습니다.' }, { status: 400 });
    }

    const backupDir = getBackupDir();
    const targetPath = path.join(/*turbopackIgnore: true*/ backupDir, fileName);
    if (!fs.existsSync(/*turbopackIgnore: true*/ targetPath)) {
      return NextResponse.json({ error: '삭제할 백업 파일이 존재하지 않습니다.' }, { status: 404 });
    }

    fs.unlinkSync(/*turbopackIgnore: true*/ targetPath);

    return NextResponse.json({
      message: '백업 파일이 삭제되었습니다.',
      files: listServerBackupFiles(),
    });
  } catch (err: any) {
    console.error('API backup/auto DELETE error:', err);
    return NextResponse.json(
      { error: '백업 파일 삭제 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
