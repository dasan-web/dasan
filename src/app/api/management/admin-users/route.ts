import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { query } from '@/lib/db';
import { decryptSession, hashPassword } from '@/lib/auth';
import { logAdminActivity, buildUpdateSummary, getRoleLabel, type FieldChange } from '@/lib/auditLog';
import { ensurePasswordChangedAtColumn, INACTIVE_LOCK_DAYS } from '@/lib/passwordPolicy';
import { clearLoginRateLimitForUsername } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

// Helper to check if the requester is a super_admin
async function checkSuperAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get('dasan-admin-session')?.value;
  const session = token ? decryptSession(token) : null;

  if (!session || !session.expiresAt || Date.now() > session.expiresAt) {
    return { error: '인증 세션이 만료되었습니다.', status: 401 };
  }

  if (session.role !== 'super_admin') {
    return { error: '이 작업을 수행할 권한이 없습니다. (최고관리자 전용)', status: 403 };
  }

  return { session };
}

export async function GET() {
  const auth = await checkSuperAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const users = await query<any[]>(
      `SELECT id, username, name, role, created_at, last_login_at,
              TIMESTAMPDIFF(DAY, COALESCE(last_login_at, created_at), NOW()) AS inactive_days
       FROM admin_users
       ORDER BY id ASC`
    );

    const enriched = users.map((user) => {
      const inactiveDays =
        typeof user.inactive_days === 'number'
          ? Math.max(0, user.inactive_days)
          : Math.max(
              0,
              Math.floor(
                (Date.now() - new Date(user.last_login_at || user.created_at).getTime()) /
                  (1000 * 60 * 60 * 24)
              )
            );
      const isLocked = user.role !== 'super_admin' && inactiveDays >= INACTIVE_LOCK_DAYS;
      return {
        ...user,
        inactive_days: inactiveDays,
        is_locked: isLocked,
      };
    });

    return NextResponse.json(enriched, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err: any) {
    console.error('API admin-users GET error:', err);
    return NextResponse.json({ error: '관리자 목록을 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await checkSuperAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { username, password, name, role } = await request.json();

    if (!username || !password || !name || !role) {
      return NextResponse.json({ error: '모든 필수 항목을 입력해 주세요.' }, { status: 400 });
    }

    // Check if username already exists
    const existing = await query('SELECT id FROM admin_users WHERE username = ?', [username]);
    if (existing.length > 0) {
      return NextResponse.json({ error: '이미 존재하는 로그인 ID입니다.' }, { status: 409 });
    }

    await ensurePasswordChangedAtColumn();

    const passwordHash = hashPassword(password);
    const result = await query<any>(
      'INSERT INTO admin_users (username, password, name, role, password_changed_at) VALUES (?, ?, ?, ?, NOW())',
      [username, passwordHash, name, role]
    );

    if (auth.session) {
      await logAdminActivity({
        session: auth.session,
        action: 'CREATE',
        menuPath: '관리자 계정 관리',
        targetKey: `admin_users:${result?.insertId || username}`,
        targetLabel: `${name} (${username})`,
        summary: `관리자 계정 관리 > 신규 관리자 등록 (${name} / ID: ${username} / 권한: ${getRoleLabel(role)})`,
        changes: [
          { field: '이름', before: '', after: String(name) },
          { field: '로그인 ID', before: '', after: String(username) },
          { field: '권한 등급', before: '', after: getRoleLabel(role) },
        ],
        request,
      });
    }

    return NextResponse.json({ message: '관리자 계정이 성공적으로 등록되었습니다.' });
  } catch (err: any) {
    console.error('API admin-users POST error:', err);
    return NextResponse.json({ error: '계정 등록 중 오류가 발생했습니다.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await checkSuperAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: '삭제할 계정 ID가 누락되었습니다.' }, { status: 400 });
    }

    // Prevent deleting the primary admin account or the current user
    const targetUser = await query('SELECT username, name, role FROM admin_users WHERE id = ?', [id]);
    if (targetUser.length === 0) {
      return NextResponse.json({ error: '존재하지 않는 계정입니다.' }, { status: 404 });
    }

    if (targetUser[0].username === 'admin') {
      return NextResponse.json({ error: '기본 최고관리자(admin) 계정은 삭제할 수 없습니다.' }, { status: 400 });
    }

    if (targetUser[0].username === auth.session?.username) {
      return NextResponse.json({ error: '자기 자신은 삭제할 수 없습니다.' }, { status: 400 });
    }

    await query('DELETE FROM admin_users WHERE id = ?', [id]);

    if (auth.session) {
      const deleted = targetUser[0];
      await logAdminActivity({
        session: auth.session,
        action: 'DELETE',
        menuPath: '관리자 계정 관리',
        targetKey: `admin_users:${id}`,
        targetLabel: `${deleted.name} (${deleted.username})`,
        summary: `관리자 계정 관리 > 계정 삭제 (${deleted.name} / ID: ${deleted.username} / 권한: ${getRoleLabel(deleted.role)})`,
        changes: [
          { field: '삭제된 계정', before: `${deleted.name} (${deleted.username}, ${getRoleLabel(deleted.role)})`, after: '삭제됨' },
        ],
        request,
      });
    }

    return NextResponse.json({ message: '계정이 성공적으로 삭제되었습니다.' });
  } catch (err: any) {
    console.error('API admin-users DELETE error:', err);
    return NextResponse.json({ error: '계정 삭제 중 오류가 발생했습니다.' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await checkSuperAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id, username, password, name, role } = await request.json();

    if (!id || !username || !name || !role) {
      return NextResponse.json({ error: 'ID 및 필수 항목을 확인해 주세요.' }, { status: 400 });
    }

    // Check if the username belongs to another existing user
    const existing = await query('SELECT id FROM admin_users WHERE username = ? AND id != ?', [username, id]);
    if (existing.length > 0) {
      return NextResponse.json({ error: '이미 존재하는 로그인 ID입니다.' }, { status: 409 });
    }

    // Prevent changing the role of primary 'admin' user from super_admin
    const targetUser = await query('SELECT username, name, role FROM admin_users WHERE id = ?', [id]);
    if (targetUser.length > 0 && targetUser[0].username === 'admin' && role !== 'super_admin') {
      return NextResponse.json({ error: '기본 최고관리자(admin)의 등급은 수정할 수 없습니다.' }, { status: 400 });
    }

    const beforeUser = targetUser[0] || {};
    const passwordChanged = Boolean(password && password.trim() !== '');

    if (passwordChanged) {
      await ensurePasswordChangedAtColumn();
      const passwordHash = hashPassword(password);
      await query(
        'UPDATE admin_users SET username = ?, password = ?, name = ?, role = ?, password_changed_at = NOW() WHERE id = ?',
        [username, passwordHash, name, role, id]
      );
    } else {
      await query(
        'UPDATE admin_users SET username = ?, name = ?, role = ? WHERE id = ?',
        [username, name, role, id]
      );
    }

    if (auth.session) {
      const changes: FieldChange[] = [];
      if (String(beforeUser.name || '') !== String(name)) {
        changes.push({ field: '이름', before: String(beforeUser.name || ''), after: String(name) });
      }
      if (String(beforeUser.username || '') !== String(username)) {
        changes.push({ field: '로그인 ID', before: String(beforeUser.username || ''), after: String(username) });
      }
      if (String(beforeUser.role || '') !== String(role)) {
        changes.push({
          field: '권한 등급',
          before: getRoleLabel(beforeUser.role),
          after: getRoleLabel(role),
        });
      }
      if (passwordChanged) {
        changes.push({ field: '비밀번호', before: '********', after: '******** (변경됨)' });
      }

      await logAdminActivity({
        session: auth.session,
        action: 'UPDATE',
        menuPath: '관리자 계정 관리',
        targetKey: `admin_users:${id}`,
        targetLabel: `${name} (${username})`,
        summary: buildUpdateSummary('관리자 계정 관리', changes, `${name}(${username})`),
        changes,
        request,
      });
    }

    return NextResponse.json({ message: '관리자 정보가 수정되었습니다.' });
  } catch (err: any) {
    console.error('API admin-users PUT error:', err);
    return NextResponse.json({ error: '계정 수정 중 오류가 발생했습니다.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await checkSuperAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await request.json();
    const id = body?.id;
    const action = body?.action || 'unlock';

    if (!id) {
      return NextResponse.json({ error: '대상 계정 ID가 누락되었습니다.' }, { status: 400 });
    }

    if (action !== 'unlock') {
      return NextResponse.json({ error: '지원하지 않는 작업입니다.' }, { status: 400 });
    }

    const rows = await query<any[]>(
      `SELECT id, username, name, role, last_login_at, created_at,
              TIMESTAMPDIFF(DAY, COALESCE(last_login_at, created_at), NOW()) AS inactive_days
       FROM admin_users
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: '존재하지 않는 계정입니다.' }, { status: 404 });
    }

    const target = rows[0];
    const inactiveDays =
      typeof target.inactive_days === 'number' ? Math.max(0, target.inactive_days) : 0;

    // Reset last_login_at to NOW() so the 90-day inactivity lock is cleared immediately
    await query('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?', [id]);
    // Also clear any temporary login brute-force rate limit for this username
    clearLoginRateLimitForUsername(target.username);

    if (auth.session) {
      const beforeStatus =
        target.role !== 'super_admin' && inactiveDays >= INACTIVE_LOCK_DAYS
          ? `잠김 (${inactiveDays}일 미접속)`
          : '정상';
      const changes: FieldChange[] = [
        { field: '계정 잠금 상태', before: beforeStatus, after: '정상 (잠금 해제)' },
      ];
      await logAdminActivity({
        session: auth.session,
        action: 'UPDATE',
        menuPath: '관리자 계정 관리',
        targetKey: `admin_users:${id}`,
        targetLabel: `${target.name} (${target.username})`,
        summary: `관리자 계정 관리 > 계정 잠금 해제 (${target.name} / ID: ${target.username})`,
        changes,
        request,
      });
    }

    return NextResponse.json({
      message: `${target.name}(${target.username}) 계정의 잠금이 해제되었습니다. 이제 정상 로그인할 수 있습니다.`,
    });
  } catch (err: any) {
    console.error('API admin-users PATCH error:', err);
    return NextResponse.json({ error: '계정 잠금 해제 중 오류가 발생했습니다.' }, { status: 500 });
  }
}

