import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getValidAdminSession } from '@/lib/auth';
import { sanitizeUrl } from '@/lib/sanitize';
import { logAdminActivity, buildUpdateSummary, normalizeDisplayValue } from '@/lib/auditLog';
import { diffRecordFields } from '@/lib/auditDiff';

export const dynamic = 'force-dynamic';

// Helper function to verify user role (editor3 is specifically permitted for product management)
async function checkAuth(allowedRoles: string[], allowEditor3 = false) {
  const session = await getValidAdminSession();

  if (!session) {
    return { error: '인증 세션이 만료되었습니다. 다시 로그인해 주세요.', status: 401 };
  }

  if (session.username === 'mkkim') {
    return { error: '이 작업을 수행할 권한이 없습니다. (IR News 전용 계정)', status: 403 };
  }

  if (allowEditor3 && session.username === 'editor3') {
    return { session };
  }

  if (!allowedRoles.includes(session.role)) {
    return { error: `이 작업을 수행할 권한이 없습니다. (허용 권한: ${allowedRoles.map(r => r === 'super_admin' ? '최고관리자' : '콘텐츠관리자').join(', ')})`, status: 403 };
  }

  return { session };
}

export async function GET() {
  try {
    const products = await query('SELECT * FROM products ORDER BY name ASC');
    const formatted = products.map((p: any) => ({
      id: p.id,
      name: p.name,
      englishName: p.english_name || '',
      type: p.type,
      efficacy: p.efficacy,
      consonant: p.consonant,
      file_url: p.file_url || null,
      file_name: p.file_name || null,
      category: p.category || null,
      ingredient: p.ingredient || null,
      content: p.content || null,
      reference_drug: p.reference_drug || null,
      efficacy_detail: p.efficacy_detail || null,
      appearance: p.appearance || null,
      ingredient_detail: p.ingredient_detail || null,
      usage_capacity: p.usage_capacity || null,
      storage_method: p.storage_method || null,
      packaging_unit: p.packaging_unit || null,
      insurance_code: p.insurance_code || null,
      insurance_price: p.insurance_price || null,
      precautions: p.precautions || null,
      drug_info_url: p.drug_info_url || null
    }));
    return NextResponse.json(formatted, {
      headers: {
        'Cache-Control': 'no-store, max-age=0'
      }
    });
  } catch (err: any) {
    console.error('API Products fetch error:', err);
    return NextResponse.json(
      { error: '제품 목록을 가져오는데 실패했습니다.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await checkAuth(['super_admin', 'editor'], true);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error || '인증이 필요합니다.' }, { status: auth.status || 401 });
  }

  try {
    const { 
      name, englishName, type, efficacy, consonant, file_url, file_name,
      category, ingredient, content, reference_drug, efficacy_detail, appearance,
      ingredient_detail, usage_capacity, storage_method, packaging_unit,
      insurance_code, insurance_price, precautions, drug_info_url
    } = await request.json();

    if (!name || !type || !efficacy || !consonant) {
      return NextResponse.json(
        { error: '이름, 타입(전문/일반), 효능, 초성은 필수 항목입니다.' },
        { status: 400 }
      );
    }

    let safeDrugInfoUrl: string | null = null;
    if (drug_info_url && String(drug_info_url).trim()) {
      safeDrugInfoUrl = sanitizeUrl(String(drug_info_url), false);
      if (!safeDrugInfoUrl) {
        return NextResponse.json(
          { error: '허용되지 않는 의약품안전나라 URL 형식입니다. (http://, https:// 또는 / 경로만 허용)' },
          { status: 400 }
        );
      }
    }

    let safeFileUrl: string | null = null;
    if (file_url && String(file_url).trim()) {
      safeFileUrl = sanitizeUrl(String(file_url), false);
      if (!safeFileUrl) {
        return NextResponse.json(
          { error: '허용되지 않는 제품 파일/이미지 URL 형식입니다.' },
          { status: 400 }
        );
      }
    }

    const insertSql = `
      INSERT INTO products (
        name, english_name, type, efficacy, consonant, file_url, file_name,
        category, ingredient, content, reference_drug, efficacy_detail, appearance,
        ingredient_detail, usage_capacity, storage_method, packaging_unit,
        insurance_code, insurance_price, precautions, drug_info_url, updated_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const result = await query(insertSql, [
      name,
      englishName || '',
      type,
      efficacy,
      consonant,
      safeFileUrl,
      file_name || null,
      category || null,
      ingredient || null,
      content || null,
      reference_drug || null,
      efficacy_detail || null,
      appearance || null,
      ingredient_detail || null,
      usage_capacity || null,
      storage_method || null,
      packaging_unit || null,
      insurance_code || null,
      insurance_price !== undefined ? insurance_price : null,
      precautions || null,
      safeDrugInfoUrl,
      auth.session.name || auth.session.username || 'System'
    ]);

    await logAdminActivity({
      session: auth.session,
      action: 'CREATE',
      menuPath: 'Product > 완제의약품 > 제품검색',
      targetKey: `products:${result.insertId}`,
      targetLabel: String(name),
      summary: `Product > 완제의약품 > 제품검색 > 신규 제품 등록 (${normalizeDisplayValue(name)} / ${normalizeDisplayValue(type)})`,
      changes: [
        { field: '제품명', before: '', after: normalizeDisplayValue(name) },
        { field: '구분', before: '', after: normalizeDisplayValue(type) },
        { field: '효능', before: '', after: normalizeDisplayValue(efficacy) },
        ...(englishName ? [{ field: '영문명', before: '', after: normalizeDisplayValue(englishName) }] : []),
      ],
      request,
    });

    return NextResponse.json({
      message: '제품이 성공적으로 등록되었습니다.',
      id: result.insertId,
    });
  } catch (err: any) {
    console.error('API Product creation error:', err);
    return NextResponse.json(
      { error: '제품 등록 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = await checkAuth(['super_admin', 'editor'], true);
  if (auth.error || !auth.session) {
    return NextResponse.json({ error: auth.error || '인증이 필요합니다.' }, { status: auth.status || 401 });
  }

  try {
    const { 
      id, name, englishName, type, efficacy, consonant, file_url, file_name,
      category, ingredient, content, reference_drug, efficacy_detail, appearance,
      ingredient_detail, usage_capacity, storage_method, packaging_unit,
      insurance_code, insurance_price, precautions, drug_info_url
    } = await request.json();

    if (!id || !name || !type || !efficacy || !consonant) {
      return NextResponse.json(
        { error: 'ID 및 필수 입력 항목 누락' },
        { status: 400 }
      );
    }

    let safeDrugInfoUrl: string | null = null;
    if (drug_info_url && String(drug_info_url).trim()) {
      safeDrugInfoUrl = sanitizeUrl(String(drug_info_url), false);
      if (!safeDrugInfoUrl) {
        return NextResponse.json(
          { error: '허용되지 않는 의약품안전나라 URL 형식입니다. (http://, https:// 또는 / 경로만 허용)' },
          { status: 400 }
        );
      }
    }

    let safeFileUrl: string | null = null;
    if (file_url && String(file_url).trim()) {
      safeFileUrl = sanitizeUrl(String(file_url), false);
      if (!safeFileUrl) {
        return NextResponse.json(
          { error: '허용되지 않는 제품 파일/이미지 URL 형식입니다.' },
          { status: 400 }
        );
      }
    }

    const beforeRows = await query<any[]>('SELECT * FROM products WHERE id = ?', [id]);
    const beforeProduct = beforeRows[0] || {};

    const updateSql = `
      UPDATE products
      SET 
        name = ?, english_name = ?, type = ?, efficacy = ?, consonant = ?, file_url = ?, file_name = ?,
        category = ?, ingredient = ?, content = ?, reference_drug = ?, efficacy_detail = ?, appearance = ?,
        ingredient_detail = ?, usage_capacity = ?, storage_method = ?, packaging_unit = ?,
        insurance_code = ?, insurance_price = ?, precautions = ?, drug_info_url = ?, updated_by = ?
      WHERE id = ?
    `;
    await query(updateSql, [
      name,
      englishName || '',
      type,
      efficacy,
      consonant,
      safeFileUrl,
      file_name || null,
      category || null,
      ingredient || null,
      content || null,
      reference_drug || null,
      efficacy_detail || null,
      appearance || null,
      ingredient_detail || null,
      usage_capacity || null,
      storage_method || null,
      packaging_unit || null,
      insurance_code || null,
      insurance_price !== undefined ? insurance_price : null,
      precautions || null,
      safeDrugInfoUrl,
      auth.session.name || auth.session.username || 'System',
      id
    ]);

    const changes = diffRecordFields(
      {
        name: '제품명',
        english_name: '영문명',
        type: '구분',
        efficacy: '약효군',
        consonant: '초성',
        category: '분류',
        ingredient: '주성분',
        content: '함량',
        reference_drug: '대조약',
        efficacy_detail: '효능·효과',
        appearance: '성상',
        ingredient_detail: '성분 상세',
        usage_capacity: '용법·용량',
        storage_method: '저장방법',
        packaging_unit: '포장단위',
        insurance_code: '보험코드',
        insurance_price: '보험약가',
        precautions: '사용상 주의사항',
        drug_info_url: '의약품안전나라 링크',
        file_name: '첨부파일명',
        file_url: '제품 이미지/파일',
      },
      beforeProduct,
      {
        name,
        english_name: englishName || '',
        type,
        efficacy,
        consonant,
        category: category || null,
        ingredient: ingredient || null,
        content: content || null,
        reference_drug: reference_drug || null,
        efficacy_detail: efficacy_detail || null,
        appearance: appearance || null,
        ingredient_detail: ingredient_detail || null,
        usage_capacity: usage_capacity || null,
        storage_method: storage_method || null,
        packaging_unit: packaging_unit || null,
        insurance_code: insurance_code || null,
        insurance_price: insurance_price !== undefined ? insurance_price : null,
        precautions: precautions || null,
        drug_info_url: drug_info_url || null,
        file_name: file_name || null,
        file_url: file_url || null,
      }
    );

    await logAdminActivity({
      session: auth.session,
      action: 'UPDATE',
      menuPath: 'Product > 완제의약품 > 제품검색',
      targetKey: `products:${id}`,
      targetLabel: String(name),
      summary: buildUpdateSummary('Product > 완제의약품 > 제품검색', changes, normalizeDisplayValue(name, 60)),
      changes,
      request,
    });

    return NextResponse.json({ message: '제품 정보가 성공적으로 수정되었습니다.' });
  } catch (err: any) {
    console.error('API Product update error:', err);
    return NextResponse.json(
      { error: '제품 정보 수정 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await checkAuth(['super_admin']);
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '삭제할 제품의 ID가 필요합니다.' },
        { status: 400 }
      );
    }

    const beforeRows = await query<any[]>('SELECT name, type FROM products WHERE id = ?', [id]);
    const deletedName = beforeRows[0]?.name || `ID:${id}`;

    await query('DELETE FROM products WHERE id = ?', [id]);

    if (auth.session) {
      await logAdminActivity({
        session: auth.session,
        action: 'DELETE',
        menuPath: 'Product > 완제의약품 > 제품검색',
        targetKey: `products:${id}`,
        targetLabel: String(deletedName),
        summary: `Product > 완제의약품 > 제품검색 > 제품 삭제 (${normalizeDisplayValue(deletedName)})`,
        changes: [{ field: '삭제된 제품', before: normalizeDisplayValue(deletedName), after: '삭제됨' }],
        request,
      });
    }

    return NextResponse.json({ message: '제품이 성공적으로 삭제되었습니다.' });
  } catch (err: any) {
    console.error('API Product delete error:', err);
    return NextResponse.json(
      { error: '제품 삭제 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
