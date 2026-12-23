import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getValidAdminSession, hashPassword } from '@/lib/auth';
import { logAdminActivity, buildUpdateSummary, getRoleLabel, type FieldChange } from '@/lib/auditLog';
import {
  ALLOWED_ADMIN_ROLES,
  VALID_ADMIN_USERNAME_RE,
  ensurePasswordChangedAtColumn,
  ensureTokenVersionColumn,
  ensureMustChangePasswordColumn,
  validateAdminPasswordStrength,
  INACTIVE_LOCK_DAYS,
} from '@/lib/passwordPolicy';
import { clearLoginRateLimitForUsername } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

// Helper to check if the requester is an active, non-revoked super_admin
async function checkSuperAdmin() {
  const session = await getValidAdminSession();

  if (!session) {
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
    await ensureMustChangePasswordColumn();
    const users = await query<any[]>(
      `SELECT id, username, name, role, created_at, last_login_at,
              COALESCE(must_change_password, 0) AS must_change_password,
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
        must_change_password: Number(user.must_change_password || 0) === 1,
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
    const { username, password, name, role, mustChangePassword } = await request.json();
    const cleanUsername = typeof username === 'string' ? username.trim() : '';
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanRole = typeof role === 'string' ? role.trim() : '';
    const mustChangeFlag = typeof mustChangePassword === 'boolean' ? (mustChangePassword ? 1 : 0) : 1;

    if (!cleanUsername || !password || !cleanName || !cleanRole) {
      return NextResponse.json({ error: '모든 필수 항목을 입력해 주세요.' }, { status: 400 });
    }

    if (!VALID_ADMIN_USERNAME_RE.test(cleanUsername)) {
      return NextResponse.json(
        { error: '로그인 ID는 2~50자의 영문, 숫자, ., _, - 문자만 사용할 수 있습니다.' },
        { status: 400 }
      );
    }

    if (cleanName.length > 50) {
      return NextResponse.json({ error: '이름은 50자 이하로 입력해 주세요.' }, { status: 400 });
    }

    if (!ALLOWED_ADMIN_ROLES.has(cleanRole)) {
      return NextResponse.json({ error: '유효하지 않은 권한 등급입니다.' }, { status: 400 });
    }

    const strengthError = validateAdminPasswordStrength(password);
    if (strengthError) {
      return NextResponse.json({ error: strengthError }, { status: 400 });
    }

    // Check if username already exists
    const existing = await query('SELECT id FROM admin_users WHERE username = ?', [cleanUsername]);
    if (existing.length > 0) {
      return NextResponse.json({ error: '이미 존재하는 로그인 ID입니다.' }, { status: 409 });
    }

    await Promise.all([
      ensurePasswordChangedAtColumn(),
      ensureTokenVersionColumn(),
      ensureMustChangePasswordColumn(),
    ]);

    const passwordHash = hashPassword(password);
    const result = await query<any>(
      'INSERT INTO admin_users (username, password, name, role, password_changed_at, token_version, must_change_password) VALUES (?, ?, ?, ?, NOW(), 1, ?)',
      [cleanUsername, passwordHash, cleanName, cleanRole, mustChangeFlag]
    );

    if (auth.session) {
      await logAdminActivity({
        session: auth.session,
        action: 'CREATE',
        menuPath: '관리자 계정 관리',
        targetKey: `admin_users:${result?.insertId || cleanUsername}`,
        targetLabel: `${cleanName} (${cleanUsername})`,
        summary: `관리자 계정 관리 > 신규 관리자 등록 (${cleanName} / ID: ${cleanUsername} / 권한: ${getRoleLabel(cleanRole)})`,
        changes: [
          { field: '이름', before: '', after: cleanName },
          { field: '로그인 ID', before: '', after: cleanUsername },
          { field: '권한 등급', before: '', after: getRoleLabel(cleanRole) },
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
    const { id, username, password, name, role, mustChangePassword } = await request.json();
    const cleanUsername = typeof username === 'string' ? username.trim() : '';
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanRole = typeof role === 'string' ? role.trim() : '';

    if (!id || !cleanUsername || !cleanName || !cleanRole) {
      return NextResponse.json({ error: 'ID 및 필수 항목을 확인해 주세요.' }, { status: 400 });
    }

    if (!VALID_ADMIN_USERNAME_RE.test(cleanUsername)) {
      return NextResponse.json(
        { error: '로그인 ID는 2~50자의 영문, 숫자, ., _, - 문자만 사용할 수 있습니다.' },
        { status: 400 }
      );
    }

    if (cleanName.length > 50) {
      return NextResponse.json({ error: '이름은 50자 이하로 입력해 주세요.' }, { status: 400 });
    }

    if (!ALLOWED_ADMIN_ROLES.has(cleanRole)) {
      return NextResponse.json({ error: '유효하지 않은 권한 등급입니다.' }, { status: 400 });
    }

    // Check if the username belongs to another existing user
    const existing = await query('SELECT id FROM admin_users WHERE username = ? AND id != ?', [cleanUsername, id]);
    if (existing.length > 0) {
      return NextResponse.json({ error: '이미 존재하는 로그인 ID입니다.' }, { status: 409 });
    }

    // Prevent changing the role of primary 'admin' user from super_admin
    const targetUser = await query('SELECT username, name, role FROM admin_users WHERE id = ?', [id]);
    if (targetUser.length === 0) {
      return NextResponse.json({ error: '존재하지 않는 계정입니다.' }, { status: 404 });
    }
    if (targetUser[0].username === 'admin' && cleanRole !== 'super_admin') {
      return NextResponse.json({ error: '기본 최고관리자(admin)의 등급은 수정할 수 없습니다.' }, { status: 400 });
    }

    const beforeUser = targetUser[0] || {};
    const passwordChanged = Boolean(password && String(password).trim() !== '');

    if (passwordChanged) {
      const strengthError = validateAdminPasswordStrength(password);
      if (strengthError) {
        return NextResponse.json({ error: strengthError }, { status: 400 });
      }
    }

    await Promise.all([
      ensurePasswordChangedAtColumn(),
      ensureTokenVersionColumn(),
      ensureMustChangePasswordColumn(),
    ]);

    const shouldRevokeSessions =
      passwordChanged ||
      String(beforeUser.role || '') !== cleanRole ||
      String(beforeUser.username || '') !== cleanUsername;

    const isEditingSelf = String(beforeUser.username || '') === String(auth.session?.username || '');
    const hasExplicitMustChange = typeof mustChangePassword === 'boolean';
    const nextMustChangeFlag = hasExplicitMustChange
      ? mustChangePassword
        ? 1
        : 0
      : passwordChanged && !isEditingSelf
      ? 1
      : null;

    if (passwordChanged) {
      const passwordHash = hashPassword(password);
      await query(
        'UPDATE admin_users SET username = ?, password = ?, name = ?, role = ?, password_changed_at = NOW(), token_version = COALESCE(token_version, 1) + 1, must_change_password = ? WHERE id = ?',
        [cleanUsername, passwordHash, cleanName, cleanRole, nextMustChangeFlag ?? 0, id]
      );
    } else if (shouldRevokeSessions) {
      if (nextMustChangeFlag !== null) {
        await query(
          'UPDATE admin_users SET username = ?, name = ?, role = ?, token_version = COALESCE(token_version, 1) + 1, must_change_password = ? WHERE id = ?',
          [cleanUsername, cleanName, cleanRole, nextMustChangeFlag, id]
        );
      } else {
        await query(
          'UPDATE admin_users SET username = ?, name = ?, role = ?, token_version = COALESCE(token_version, 1) + 1 WHERE id = ?',
          [cleanUsername, cleanName, cleanRole, id]
        );
      }
    } else if (nextMustChangeFlag !== null) {
      await query(
        'UPDATE admin_users SET username = ?, name = ?, role = ?, must_change_password = ? WHERE id = ?',
        [cleanUsername, cleanName, cleanRole, nextMustChangeFlag, id]
      );
    } else {
      await query(
        'UPDATE admin_users SET username = ?, name = ?, role = ? WHERE id = ?',
        [cleanUsername, cleanName, cleanRole, id]
      );
    }

    if (auth.session) {
      const changes: FieldChange[] = [];
      if (String(beforeUser.name || '') !== cleanName) {
        changes.push({ field: '이름', before: String(beforeUser.name || ''), after: cleanName });
      }
      if (String(beforeUser.username || '') !== cleanUsername) {
        changes.push({ field: '로그인 ID', before: String(beforeUser.username || ''), after: cleanUsername });
      }
      if (String(beforeUser.role || '') !== cleanRole) {
        changes.push({
          field: '권한 등급',
          before: getRoleLabel(beforeUser.role),
          after: getRoleLabel(cleanRole),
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
        targetLabel: `${cleanName} (${cleanUsername})`,
        summary: buildUpdateSummary('관리자 계정 관리', changes, `${cleanName}(${cleanUsername})`),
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

