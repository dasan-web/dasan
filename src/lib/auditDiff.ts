import { FieldChange, normalizeDisplayValue } from '@/lib/auditLog';

const PAGE_KEY_MENU_PATHS: Record<string, string> = {
  'about/greeting': '회사소개 > 인사말',
  'about/intro': '회사소개 > 기업개요',
  'about/intro/competencies': '회사소개 > 기업개요 > 핵심역량',
  'about/intro/vision': '회사소개 > 기업개요 > 비전/미션',
  'about/intro/values': '회사소개 > 기업개요 > 핵심가치',
  'about/intro/philosophy': '회사소개 > 기업개요 > 경영철학',
  'about/intro/culture': '회사소개 > 기업개요 > 건강한 문화',
  'about/business-area': '회사소개 > 사업영역',
  'about/history': '회사소개 > 연혁',
  'about/ci': '회사소개 > CI',
  'about/facilities': '회사소개 > 글로벌 인프라',
  'about/location': '회사소개 > 찾아오시는 길',
  'about/esg/ethics': '회사소개 > ESG > 지속가능경영',
  'about/esg/environment': '회사소개 > ESG > 환경경영방침',
  'about/esg/safety': '회사소개 > ESG > 안전보건경영방침',
  'about/esg/anti-corruption': '회사소개 > ESG > 부패방지방침',
  'about/esg/code-of-ethics': '회사소개 > ESG > 윤리강령',
  'about/ir/announcement': '회사소개 > IR > 공시정보',
  'about/ir/financial': '회사소개 > IR > 재무정보',
  'rd/intro': 'Innovation > 연구소 소개',
  'rd/activities': 'Innovation > 연구 활동',
  'business/api': 'Product > API',
  'business/api/raw': 'Product > API',
  'business/api/intermediates': 'Product > API',
  'business/cdmo': 'CDMO',
  'business/cdmo/quality': 'CDMO > 서비스 품질',
  'business/cdmo/advantages': 'CDMO > 특장점',
  'business/cdmo/logistics': 'CDMO > 물류',
  'contact/careers/talent': 'Connect > 채용정보 > 인재상',
  'contact/careers/process': 'Connect > 채용정보 > 채용절차',
  'main/products': '메인페이지 섹션 관리 > PRODUCT LIST 쇼케이스',
  'header/eng': '메인페이지 섹션 관리 > 헤더 ENG 버튼',
  'pipeline/categories': 'Innovation > 파이프라인 > 분류 설정',
  'pipeline/phases': 'Innovation > 파이프라인 > 개발단계 설정',
};

const SEO_PAGE_LABELS: Record<string, string> = {
  'seo/main': '메인페이지',
  'seo/about': 'About Us 전체',
  'seo/about/intro': '기업개요',
  'seo/about/business-area': '사업영역',
  'seo/about/history': '연혁',
  'seo/about/ci': 'CI',
  'seo/about/facilities': '글로벌 인프라',
  'seo/about/location': '찾아오시는 길',
  'seo/about/esg/ethics': '윤리경영',
  'seo/about/esg/environment': '환경경영',
  'seo/about/esg/safety': '안전보건경영',
  'seo/about/ir/announcement': '공시정보',
  'seo/about/ir/financial': '재무정보',
  'seo/about/ir/news': 'IR News',
  'seo/business': 'Business 전체',
  'seo/business/finished/search': '제품검색',
  'seo/business/finished/pharmacy': '판매약국찾기',
  'seo/business/finished/news': '제품소식',
  'seo/business/api/raw': 'API',
  'seo/business/cdmo/quality': 'CDMO 서비스 품질',
  'seo/business/cdmo/advantages': 'CDMO 특장점',
  'seo/business/cdmo/logistics': 'CDMO 물류',
  'seo/rd': 'R&D 전체',
  'seo/rd/intro': '연구소 소개',
  'seo/rd/activities': '연구 활동',
  'seo/rd/pipeline': '파이프라인',
  'seo/contact': 'Contact 전체',
  'seo/contact/newsroom/press': '보도자료',
  'seo/contact/newsroom/media': '홍보자료실',
  'seo/contact/careers/talent': '인재상',
  'seo/contact/careers/process': '채용프로세스',
  'seo/contact/careers/jobs': '채용공고',
  'seo/contact/inquiry': '고객 문의',
  'seo/contact/inquiry/check': '문의 확인',
};

export function getMenuPathForPageKey(pageKey: string): string {
  if (PAGE_KEY_MENU_PATHS[pageKey]) return PAGE_KEY_MENU_PATHS[pageKey];
  if (SEO_PAGE_LABELS[pageKey]) return `SEO 설정 관리 > ${SEO_PAGE_LABELS[pageKey]}`;
  if (pageKey.startsWith('seo/')) return `SEO 설정 관리 > ${pageKey.slice(4)}`;
  return pageKey;
}

export function getMenuPathForNewsCategory(category: string): string {
  switch (category) {
    case 'press':
      return 'Connect > 뉴스룸 > 보도자료';
    case 'media':
      return 'Connect > 뉴스룸 > 홍보자료실';
    case 'ir':
      return '회사소개 > IR > IR News';
    case 'jobs':
      return 'Connect > 채용정보 > 채용공고';
    case 'product':
      return 'Product > 완제의약품 > 제품소식';
    case 'announcement':
      return '회사소개 > IR > 공시정보';
    case 'financial':
      return '회사소개 > IR > 재무정보';
    default:
      return `게시판 > ${category || '기타'}`;
  }
}

function pushIfChanged(changes: FieldChange[], field: string, beforeRaw: unknown, afterRaw: unknown) {
  const before = normalizeDisplayValue(beforeRaw);
  const after = normalizeDisplayValue(afterRaw);
  if (before !== after) {
    changes.push({ field, before, after });
  }
}

const FACILITIES_LINE_LABELS = [
  '메인 소개글',
  '연구소 명칭',
  '연구소 소재지',
  '연구소 주요 연구 분야',
  '연구소 연구 인프라',
  '아산 제1공장 명칭',
  '아산 제1공장 소재지',
  '아산 제1공장 주요 생산 품목',
  '아산 제1공장 핵심 생산 설비',
  '아산 제1공장 연간 생산 능력',
  '아산 제2공장 명칭',
  '아산 제2공장 소재지',
  '아산 제2공장 주요 생산 기능',
  '아산 제2공장 핵심 생산 설비',
  '아산 제2공장 친환경 스마트 설비',
  '대표 비주얼 사진',
];

const CI_LINE_LABELS = [
  'CI 소개 문구',
  '심볼 설명',
  'DASAN GREEN 색상명',
  'DASAN GREEN RGB/HEX 표기',
  'DASAN GREEN HEX 코드',
  'DASAN GREEN 색상 설명',
  'DASAN CHARCOAL 색상명',
  'DASAN CHARCOAL RGB/HEX 표기',
  'DASAN CHARCOAL HEX 코드',
  'DASAN CHARCOAL 색상 설명',
  'Clear Space 이미지',
  'Primary Logo 설명',
  'Secondary Logo 설명',
  'Clear Space 설명',
  'DASAN LIGHT GREEN 색상명',
  'DASAN LIGHT GREEN RGB/HEX 표기',
  'DASAN LIGHT GREEN HEX 코드',
  'DASAN LIGHT GREEN 색상 설명',
  '보조 이미지',
];

const LOCATION_NAMES = [
  '서울 사무실',
  '수원 중앙연구소',
  '아산 제1공장',
  '아산 제2공장',
  '중국 선양연구소',
  '중국 안후이성 공장',
];

const LOCATION_FIELD_LABELS = [
  '사업장명',
  '주요 업무',
  '지도 좌표',
  '지도 표시명',
  '주소',
  '대표 전화',
  '지하철/철도 안내',
  '버스 안내',
];

const JSON_KEY_LABELS: Record<string, string> = {
  title: '제목',
  mainTitle: '메인 제목',
  subTitle: '부제목',
  subtitle: '부제목',
  slogan: '슬로건',
  greeting: '인사말 문구',
  body: '본문',
  content: '내용',
  description: '설명',
  desc: '설명',
  intro: '소개글',
  summary: '요약',
  statement: '선언문',
  heroTitle: '상단 타이틀',
  heroSubtitle: '상단 부제목',
  heroDesc: '상단 설명',
  heroImage: '대표 비주얼 사진',
  imageUrl: '이미지',
  image: '이미지',
  signerTitle: '서명 직함',
  signerName: '서명 이름',
  sectionTitle: '섹션 제목',
  sectionDesc: '섹션 설명',
  historyTitle: '연혁 제목',
  historySubtitle: '연혁 부제목',
  historyEras: '연구 활동 연혁',
  eraTitle: '시대 구분',
  eraSubtitle: '시대 부제',
  events: '연도별 내역',
  year: '연도',
  details: '상세 항목',
  items: '항목',
  cards: '카드',
  sections: '섹션',
  steps: '단계',
  values: '핵심 가치',
  pillars: '핵심 축',
  certifications: '인증 내역',
  principles: '원칙',
  articles: '조항',
  code: '코드',
  name: '명칭',
  label: '라벨',
  num: '번호',
  link: '링크',
  url: 'URL',
  points: '세부 내용',
  bold: '강조 문구',
  text: '내용',
  badge: '배지',
  catchphrase: '캐치프레이즈',
  highlights: '핵심 포인트',
  features: '특징',
  stats: '주요 지표',
  value: '수치',
  unit: '단위',
};

function labelJsonKey(key: string): string {
  return JSON_KEY_LABELS[key] || key;
}

function diffJsonRecursive(
  beforeVal: unknown,
  afterVal: unknown,
  pathParts: string[],
  changes: FieldChange[],
  maxChanges = 50
) {
  if (changes.length >= maxChanges) return;
  if (beforeVal === afterVal) return;

  const isObj = (v: unknown): v is Record<string, unknown> =>
    v !== null && typeof v === 'object' && !Array.isArray(v);

  if (Array.isArray(beforeVal) || Array.isArray(afterVal)) {
    const aArr = Array.isArray(beforeVal) ? beforeVal : [];
    const bArr = Array.isArray(afterVal) ? afterVal : [];
    const maxLen = Math.max(aArr.length, bArr.length);
    for (let i = 0; i < maxLen; i++) {
      const aItem = aArr[i];
      const bItem = bArr[i];
      if (JSON.stringify(aItem) === JSON.stringify(bItem)) continue;

      const labelHint =
        (isObj(bItem) && typeof (bItem.title || bItem.eraTitle || bItem.year || bItem.name || bItem.subTitle) === 'string'
          ? String(bItem.title || bItem.eraTitle || bItem.year || bItem.name || bItem.subTitle)
          : isObj(aItem) && typeof (aItem.title || aItem.eraTitle || aItem.year || aItem.name || aItem.subTitle) === 'string'
          ? String(aItem.title || aItem.eraTitle || aItem.year || aItem.name || aItem.subTitle)
          : `#${i + 1}`);

      const segment = labelHint.startsWith('#') ? labelHint : `${labelHint}`;
      if (isObj(aItem) && isObj(bItem)) {
        diffJsonRecursive(aItem, bItem, [...pathParts, segment], changes, maxChanges);
      } else {
        const fieldName = [...pathParts, segment].join(' > ') || `항목 #${i + 1}`;
        pushIfChanged(
          changes,
          fieldName,
          typeof aItem === 'object' && aItem !== null ? JSON.stringify(aItem) : aItem,
          typeof bItem === 'object' && bItem !== null ? JSON.stringify(bItem) : bItem
        );
      }
    }
    return;
  }

  if (isObj(beforeVal) && isObj(afterVal)) {
    const keys = Array.from(new Set([...Object.keys(beforeVal), ...Object.keys(afterVal)]));
    for (const k of keys) {
      diffJsonRecursive(beforeVal[k], afterVal[k], [...pathParts, labelJsonKey(k)], changes, maxChanges);
    }
    return;
  }

  const fieldName = pathParts.join(' > ') || '내용';
  pushIfChanged(changes, fieldName, beforeVal, afterVal);
}

function diffHistoryContent(beforeStr: string, afterStr: string, changes: FieldChange[]) {
  const bLines = beforeStr.replace(/\r\n/g, '\n').split('\n');
  const aLines = afterStr.replace(/\r\n/g, '\n').split('\n');

  const bHeader = (bLines[0] || '').split('|');
  const aHeader = (aLines[0] || '').split('|');
  pushIfChanged(changes, '메인 타이틀', bHeader[0] || '', aHeader[0] || '');
  pushIfChanged(changes, '소개글 설명', bHeader[1] || '', aHeader[1] || '');
  pushIfChanged(changes, '대표 비주얼 사진', bHeader[2] || '', aHeader[2] || '');

  const parseYears = (lines: string[]) => {
    const map = new Map<string, string>();
    const eras: string[] = [];
    for (let i = 1; i < lines.length; i++) {
      const t = lines[i].trim();
      if (!t) continue;
      if (t.startsWith('ERA:')) {
        eras.push(t.slice(4));
      } else if (t.startsWith('YEAR:')) {
        const rest = t.slice(5);
        const sep = rest.indexOf('|');
        const year = sep >= 0 ? rest.slice(0, sep).trim() : rest.trim();
        const detail = sep >= 0 ? rest.slice(sep + 1).trim() : '';
        if (year) map.set(year, detail);
      }
    }
    return { map, eras };
  };

  const bParsed = parseYears(bLines);
  const aParsed = parseYears(aLines);

  if (bParsed.eras.join(' / ') !== aParsed.eras.join(' / ')) {
    pushIfChanged(changes, '시대 구분(ERA)', bParsed.eras.join(', '), aParsed.eras.join(', '));
  }

  const allYears = Array.from(new Set([...aParsed.map.keys(), ...bParsed.map.keys()]));
  for (const year of allYears) {
    const bVal = bParsed.map.get(year) ?? '';
    const aVal = aParsed.map.get(year) ?? '';
    if (bVal !== aVal) {
      const label = year.endsWith('년') ? `${year} 연혁` : `${year}년 연혁`;
      pushIfChanged(changes, label, bVal, aVal);
    }
  }
}

export function diffAdminContent(
  pageKey: string,
  beforeContent: string,
  afterContent: string,
  beforeHidden?: number | null,
  afterHidden?: number | null
): FieldChange[] {
  const changes: FieldChange[] = [];

  // Visibility change check (used for main/products, header/eng, and hidden menu toggle)
  if (
    typeof beforeHidden === 'number' &&
    typeof afterHidden === 'number' &&
    beforeHidden !== afterHidden
  ) {
    changes.push({
      field: '노출 상태',
      before: beforeHidden === 1 ? '숨김' : '노출',
      after: afterHidden === 1 ? '숨김' : '노출',
    });
  }

  const bNorm = (beforeContent || '').replace(/\r\n/g, '\n');
  const aNorm = (afterContent || '').replace(/\r\n/g, '\n');

  if (bNorm === aNorm) {
    return changes;
  }

  // 1. Global Infrastructure (about/facilities)
  if (pageKey === 'about/facilities') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    const maxLen = Math.max(bLines.length, aLines.length, FACILITIES_LINE_LABELS.length);
    for (let i = 0; i < maxLen; i++) {
      const label = FACILITIES_LINE_LABELS[i] || `항목 ${i + 1}`;
      pushIfChanged(changes, label, bLines[i] || '', aLines[i] || '');
    }
    return changes;
  }

  // 2. History (about/history)
  if (pageKey === 'about/history') {
    diffHistoryContent(bNorm, aNorm, changes);
    return changes;
  }

  // 3. CI (about/ci)
  if (pageKey === 'about/ci') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    const maxLen = Math.max(bLines.length, aLines.length);
    for (let i = 0; i < maxLen; i++) {
      const label = CI_LINE_LABELS[i] || `항목 ${i + 1}`;
      pushIfChanged(changes, label, bLines[i] || '', aLines[i] || '');
    }
    return changes;
  }

  // 4. Location (about/location)
  if (pageKey === 'about/location') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    const maxLen = Math.max(bLines.length, aLines.length);
    for (let i = 0; i < maxLen; i++) {
      let label: string;
      if (i === 48) {
        label = '대표 비주얼 사진';
      } else {
        const locIdx = Math.floor(i / 8);
        const fieldIdx = i % 8;
        const locName = LOCATION_NAMES[locIdx] || `사업장 ${locIdx + 1}`;
        const fieldName = LOCATION_FIELD_LABELS[fieldIdx] || `항목 ${fieldIdx + 1}`;
        label = `${locName} ${fieldName}`;
      }
      pushIfChanged(changes, label, bLines[i] || '', aLines[i] || '');
    }
    return changes;
  }

  // 5. Business Area (about/business-area)
  if (pageKey === 'about/business-area') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    const bIntro = (bLines[0] || '').split('|');
    const aIntro = (aLines[0] || '').split('|');
    pushIfChanged(changes, '메인 소개글', bIntro[0] || '', aIntro[0] || '');
    pushIfChanged(changes, '대표 비주얼 사진', bIntro[1] || '', aIntro[1] || '');

    const subLabels = ['제목', '설명', '대표 이미지', '이동 링크'];
    for (let i = 1; i <= 4; i++) {
      const bp = (bLines[i] || '').split('|');
      const ap = (aLines[i] || '').split('|');
      for (let j = 0; j < 4; j++) {
        pushIfChanged(changes, `사업영역 ${i} ${subLabels[j]}`, bp[j] || '', ap[j] || '');
      }
    }
    return changes;
  }

  // 6. SEO pages (seo/*)
  if (pageKey.startsWith('seo/')) {
    const bp = bNorm.split('|');
    const ap = aNorm.split('|');
    pushIfChanged(changes, '페이지 제목(Title)', bp[0] || '', ap[0] || '');
    pushIfChanged(changes, '메타 키워드(Keywords)', bp[1] || '', ap[1] || '');
    pushIfChanged(changes, '메타 설명(Description)', bp[2] || '', ap[2] || '');
    return changes;
  }

  // 7. Company Intro (about/intro & sub-tabs)
  if (pageKey === 'about/intro') {
    const bp = bNorm.split('|');
    const ap = aNorm.split('|');
    pushIfChanged(changes, '소개글 제목', bp[0] || '', ap[0] || '');
    pushIfChanged(changes, '소개글 본문', bp.slice(1).join('|'), ap.slice(1).join('|'));
    return changes;
  }

  if (pageKey === 'about/intro/competencies') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    const maxLen = Math.max(bLines.length, aLines.length);
    for (let i = 0; i < maxLen; i++) {
      const bp = (bLines[i] || '').split('|');
      const ap = (aLines[i] || '').split('|');
      pushIfChanged(changes, `핵심역량 #${i + 1} 제목`, bp[0] || '', ap[0] || '');
      pushIfChanged(changes, `핵심역량 #${i + 1} 설명`, bp[1] || '', ap[1] || '');
    }
    return changes;
  }

  if (pageKey === 'about/intro/vision') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    const bm = (bLines[0] || '').split('|');
    const am = (aLines[0] || '').split('|');
    const bv = (bLines[1] || '').split('|');
    const av = (aLines[1] || '').split('|');
    pushIfChanged(changes, '미션 제목', bm[0] || '', am[0] || '');
    pushIfChanged(changes, '미션 설명', bm[1] || '', am[1] || '');
    pushIfChanged(changes, '비전 제목', bv[0] || '', av[0] || '');
    pushIfChanged(changes, '비전 설명', bv[1] || '', av[1] || '');
    return changes;
  }

  if (pageKey === 'about/intro/values') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    const maxLen = Math.max(bLines.length, aLines.length);
    for (let i = 0; i < maxLen; i++) {
      const bp = (bLines[i] || '').split('|');
      const ap = (aLines[i] || '').split('|');
      pushIfChanged(changes, `핵심가치 #${i + 1} 영문명`, bp[0] || '', ap[0] || '');
      pushIfChanged(changes, `핵심가치 #${i + 1} 부제`, bp[1] || '', ap[1] || '');
      pushIfChanged(changes, `핵심가치 #${i + 1} 설명`, bp[2] || '', ap[2] || '');
    }
    return changes;
  }

  if (pageKey === 'about/intro/philosophy') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    pushIfChanged(changes, '경영철학 대표 문구', (bLines[0] || '').split('|')[0] || '', (aLines[0] || '').split('|')[0] || '');
    const maxLen = Math.max(bLines.length, aLines.length);
    for (let i = 1; i < maxLen; i++) {
      const bp = (bLines[i] || '').split('|');
      const ap = (aLines[i] || '').split('|');
      pushIfChanged(changes, `경영철학 #${i} 제목`, bp[0] || '', ap[0] || '');
      pushIfChanged(changes, `경영철학 #${i} 설명`, bp[1] || '', ap[1] || '');
    }
    return changes;
  }

  if (pageKey === 'about/intro/culture') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    pushIfChanged(changes, '문화 메인 제목', bLines[0] || '', aLines[0] || '');
    pushIfChanged(changes, '문화 소개 문구', bLines[1] || '', aLines[1] || '');
    const maxLen = Math.max(bLines.length, aLines.length);
    for (let i = 2; i < maxLen; i++) {
      const bp = (bLines[i] || '').split('|');
      const ap = (aLines[i] || '').split('|');
      pushIfChanged(changes, `문화 항목 #${i - 1} 제목`, bp[0] || '', ap[0] || '');
      pushIfChanged(changes, `문화 항목 #${i - 1} 설명`, bp[1] || '', ap[1] || '');
    }
    return changes;
  }

  // 8. IR Announcement & Financial
  if (pageKey === 'about/ir/announcement') {
    const bp = bNorm.split('|');
    const ap = aNorm.split('|');
    pushIfChanged(changes, '공시정보 제목', bp[0] || '', ap[0] || '');
    pushIfChanged(changes, '공시정보 설명', bp[1] || '', ap[1] || '');
    pushIfChanged(changes, 'DART 공시 링크', bp[2] || '', ap[2] || '');
    return changes;
  }

  if (pageKey === 'about/ir/financial') {
    const bLines = bNorm.split('\n');
    const aLines = aNorm.split('\n');
    pushIfChanged(changes, '재무정보 제목', bLines[0] || '', aLines[0] || '');
    pushIfChanged(changes, '재무정보 설명', bLines[1] || '', aLines[1] || '');
    pushIfChanged(changes, '기준 연도 헤더', bLines[2] || '', aLines[2] || '');
    const maxLen = Math.max(bLines.length, aLines.length);
    for (let i = 3; i < maxLen; i++) {
      const bl = bLines[i] || '';
      const al = aLines[i] || '';
      if (bl !== al) {
        const metricName = (al.split('|')[0] || bl.split('|')[0] || `재무 항목 ${i - 2}`).trim();
        pushIfChanged(changes, `${metricName} 수치`, bl, al);
      }
    }
    return changes;
  }

  // 9. JSON-structured pages (ESG, R&D, API, CDMO, Greeting JSON, Talent, Career Process)
  const trimmedAfter = aNorm.trim();
  const trimmedBefore = bNorm.trim();
  if (trimmedAfter.startsWith('{') || trimmedBefore.startsWith('{')) {
    try {
      const bObj = trimmedBefore.startsWith('{') ? JSON.parse(trimmedBefore) : {};
      const aObj = trimmedAfter.startsWith('{') ? JSON.parse(trimmedAfter) : {};
      diffJsonRecursive(bObj, aObj, [], changes);
      if (changes.length > 0) return changes;
    } catch {
      // fall through to generic diff
    }
  }

  // 10. Greeting pipe format fallback ("Title|HTML" or "Title|ImageUrl|HTML")
  if (pageKey === 'about/greeting') {
    const splitGreeting = (raw: string) => {
      const parts = raw.split('|');
      const title = parts[0] || '';
      const maybeImg = parts.length >= 3 ? (parts[1] || '').trim() : '';
      const hasImg = Boolean(maybeImg && (maybeImg.startsWith('/') || /^https?:\/\//i.test(maybeImg)));
      return {
        title,
        image: hasImg ? maybeImg : '/images/greeting_factory.jpg (기본)',
        body: hasImg ? parts.slice(2).join('|') : parts.slice(1).join('|'),
      };
    };
    const b = splitGreeting(bNorm);
    const a = splitGreeting(aNorm);
    pushIfChanged(changes, '제목', b.title, a.title);
    pushIfChanged(changes, '대표 사진', b.image, a.image);
    pushIfChanged(changes, '본문', b.body, a.body);
    return changes;
  }

  // Fallback generic content diff
  pushIfChanged(changes, '콘텐츠 내용', bNorm, aNorm);
  return changes;
}

export function diffRecordFields(
  fieldLabels: Record<string, string>,
  beforeObj: Record<string, unknown>,
  afterObj: Record<string, unknown>
): FieldChange[] {
  const changes: FieldChange[] = [];
  for (const [key, label] of Object.entries(fieldLabels)) {
    pushIfChanged(changes, label, beforeObj[key], afterObj[key]);
  }
  return changes;
}
