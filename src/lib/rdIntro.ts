export interface RdIntroFeature {
  category: string;
  title: string;
  desc: string;
}

export interface RdIntroCard {
  title: string;
  desc: string;
  image?: string;
}

export interface RdIntroDivisionField {
  title: string;
  desc: string;
}

export interface RdIntroDivision {
  id: string;
  name: string;
  subTitle: string;
  leadDesc: string;
  detailDesc: string;
  image?: string;
  subFields: RdIntroDivisionField[];
}

export interface RdIntroData {
  // 1. Hero Vision
  heroTitle: string;
  heroSubtitle: string;
  heroImage?: string;

  // 2. Central Research Institute Overview
  centerTitle: string;
  centerDesc1: string;
  centerDesc2: string;
  centerHighlights: string[];
  features: RdIntroFeature[];

  // 3. 첨단 과학의 선도 (3 Cards)
  scienceSectionTitle: string;
  scienceSectionDesc: string;
  scienceCards: RdIntroCard[];

  // 4. 인재 육성 및 연구 인프라 (3 Cards)
  infraSectionTitle: string;
  infraSectionDesc: string;
  infraCards: RdIntroCard[];

  // 5. 함께 만드는 혁신 (제제연구소 & 합성연구소)
  synergySectionTitle: string;
  synergySectionDesc: string;
  divisions: RdIntroDivision[];
}

export const DEFAULT_RD_CENTER_HIGHLIGHTS: string[] = [
  '다산제약 중앙연구소는 축적된 R&D 노하우와 글로벌 수준의 품질 기준을 바탕으로, 국내를 넘어 세계 시장에서 신뢰받는 의약품을 연구합니다.',
  '50여 명의 석·박사급 연구 인력이 원료의약품(API) 합성부터 **Multi-Stra® DDS 플랫폼** 기반 완제의약품 개발까지 전 과정을 수행하며, 핵심 질환군의 개량신약과 차별화된 제형 연구에 집중하고 있습니다.',
  '글로벌 수준의 파일럿 설비와 최신 분석 인프라를 통해 연구의 완성도와 상업화 실행력을 높여갑니다.',
];

export const DEFAULT_RD_INTRO_DATA: RdIntroData = {
  heroTitle: '다산제약은 세계 무대에서 인정받는 연구 중심 기업으로 나아갑니다.',
  heroSubtitle: '차별화된 R&D 파이프라인과 글로벌 네트워크를 기반으로 세계 시장과 함께 성장하는 연구 파트너가 되겠습니다.',
  heroImage: '/poster_rd.jpg',

  centerTitle: '중앙연구소',
  centerDesc1: '',
  centerDesc2: '',
  centerHighlights: DEFAULT_RD_CENTER_HIGHLIGHTS,

  features: [
    {
      category: 'Research Power',
      title: '50여 명 이상의 석·박사 연구진',
      desc: '신약 발굴부터 임상시험까지\n의약품 전 주기 개발'
    },
    {
      category: 'DDS Platform',
      title: 'Multi-Stra® 플랫폼',
      desc: '원료부터 DDS 완제품'
    },
    {
      category: 'Pilot Facility',
      title: '30L Pilot & GPCG',
      desc: '다목적 합성 & 코팅 설비'
    },
    {
      category: 'Analytics',
      title: 'LC-MS/MS & DSC',
      desc: '정밀 용출·입도 분석'
    }
  ],

  scienceSectionTitle: '첨단 과학의 선도',
  scienceSectionDesc: '다산제약만의 독자적인 제제 기술과 첨단 장비를 통해 고부가가치 개량신약 및 원료의약품을 개발합니다.',
  scienceCards: [
    {
      title: '약물의 용해도와 방출 속도를 조절하는 제제 기술 개발',
      desc: 'Multi-Stra® 기반 서방형·복합제 제제 설계 및 방출제어 기술',
      image: '/core_business_api.jpg'
    },
    {
      title: '유기합성 기반 고순도 원료의약품(API) 및 신규염 개발',
      desc: '특허 회피 및 불순물 억제를 고려한 차별화된 합성공정 설계',
      image: '/core_business_cmo.jpg'
    },
    {
      title: '첨단 분석 시스템을 통한 과학적 품질 검증 및 최적화',
      desc: 'LC-MS/MS, DSC, 입도 및 자동 용출시험을 통한 엄격한 평가',
      image: '/core_business_finished.png'
    }
  ],

  infraSectionTitle: '인재 육성 및 연구 인프라',
  infraSectionDesc: '석·박사급 전문 인재 육성과 첨단 파일럿 시설 투자를 통해 미래 바이오 제약 산업을 이끌어갈 역량을 강화합니다.',
  infraCards: [
    {
      title: '국내외 석학 초빙 및 학술 연구를 통한 역량 강화',
      desc: '50여 명 연구진의 지속적인 전문 교육 및 세미나 역량 지원',
      image: '/rd_talent_seminar.jpg'
    },
    {
      title: '글로벌 연수 및 오픈 이노베이션을 통한 경쟁력 확보',
      desc: '글로벌 규격 R&D 및 국내외 제약 바이오 파트너십 구축',
      image: '/rd_talent_global.jpg'
    },
    {
      title: '첨단 파일럿 연구 시설 및 합성 생산 인프라',
      desc: 'Pilot 다목적 반응기 및 첨단 제제 생산 설비 완비',
      image: '/rd_infra_pilot.jpg'
    }
  ],

  synergySectionTitle: '함께 만드는 혁신',
  synergySectionDesc: '제제연구소와 합성연구소의 유기적인 협력을 바탕으로 후보물질 도출부터 고부가가치 의약품 상용화까지 독보적인 연구 시너지를 창출합니다.',
  divisions: [
    {
      id: 'A',
      name: '제제연구',
      subTitle: 'FORMULATION DIVISION',
      leadDesc: '제제연구소는 약물의 물성과 체내 동태(PK)에 대한 깊은 이해를 바탕으로, 기존 의약품의 한계를 극복하는 차세대 제형과 고도화된 약물전달시스템(DDS)을 연구합니다.',
      detailDesc: '당사의 핵심 제제 기술이 집약된 **Multi-Stra® 플랫폼**은 약물별 맞춤형 방출 제어와 생체이용률 개선을 실현하며, 고난도 다층정 및 서방화 기술을 접목해 복약 순응도를 개선한 개량신약과 신규 복합제를 창출합니다.\n\nGlatt Multilab® GPCG 코팅기, HATA 다층정 타정기 등 선진 공정 설비로 연구실(Lab) 단계부터 대량 상업생산까지 일관된 공정 재현성을 구현하며, HPLC, GC, DSC, 입도분석기 및 자동 용출 시스템(Automated Dissolution) 등 자체 분석 인프라를 통해 최적의 제제 품질을 보증합니다.',
      image: '/core_business_api.jpg',
      subFields: []
    },
    {
      id: 'B',
      name: '합성연구',
      subTitle: 'SYNTHESIS DIVISION',
      leadDesc: '합성연구소는 정밀 유기합성 및 공정 화학 역량을 기반으로, 신약 후보물질부터 고부가가치 원료의약품(API)까지 혁신적인 합성 솔루션을 창출합니다.',
      detailDesc: '초기 합성 경로 탐색부터 공정 최적화 및 기술 이전에 이르는 전 주기 프로세스 디자인을 수행하며, 신규염(Salt), 결정형(Polymorph) 변경 및 Prodrug 설계를 통해 독자적인 지식재산권을 확보하고 약물의 물리·화학적 안정성을 극대화합니다.\n\n20L~50L Pilot-scale 다목적 반응 설비를 활용해 상업생산까지의 안정적인 공정 전환을 구현하며, 합성 단계별 부산물 및 유전독성 불순물을 정밀 제어하여 글로벌 규제 기준을 충족하는 고순도 API를 개발합니다.',
      image: '/rd_synthesis_lab.jpg',
      subFields: []
    }
  ]
};

export function parseRdIntroData(raw: string | null | undefined): RdIntroData {
  if (!raw || !raw.trim()) {
    return JSON.parse(JSON.stringify(DEFAULT_RD_INTRO_DATA));
  }

  const trimmed = raw.trim();

  // 1. JSON parsing
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      return {
        heroTitle: typeof parsed.heroTitle === 'string' ? parsed.heroTitle : DEFAULT_RD_INTRO_DATA.heroTitle,
        heroSubtitle: typeof parsed.heroSubtitle === 'string' ? parsed.heroSubtitle : DEFAULT_RD_INTRO_DATA.heroSubtitle,
        heroImage: typeof parsed.heroImage === 'string' && parsed.heroImage.trim()
          ? parsed.heroImage.trim()
          : DEFAULT_RD_INTRO_DATA.heroImage,
        centerTitle: typeof parsed.centerTitle === 'string' ? parsed.centerTitle : DEFAULT_RD_INTRO_DATA.centerTitle,
        centerDesc1: typeof parsed.centerDesc1 === 'string' ? parsed.centerDesc1 : DEFAULT_RD_INTRO_DATA.centerDesc1,
        centerDesc2: typeof parsed.centerDesc2 === 'string' ? parsed.centerDesc2 : DEFAULT_RD_INTRO_DATA.centerDesc2,
        centerHighlights: Array.isArray(parsed.centerHighlights)
          ? parsed.centerHighlights.map((item: any) => String(item))
          : [...DEFAULT_RD_CENTER_HIGHLIGHTS],
        features: Array.isArray(parsed.features) && parsed.features.length > 0
          ? parsed.features
          : DEFAULT_RD_INTRO_DATA.features,
        scienceSectionTitle: parsed.scienceSectionTitle || DEFAULT_RD_INTRO_DATA.scienceSectionTitle,
        scienceSectionDesc: parsed.scienceSectionDesc || DEFAULT_RD_INTRO_DATA.scienceSectionDesc,
        scienceCards: Array.isArray(parsed.scienceCards) && parsed.scienceCards.length > 0
          ? parsed.scienceCards
          : DEFAULT_RD_INTRO_DATA.scienceCards,
        infraSectionTitle: parsed.infraSectionTitle || DEFAULT_RD_INTRO_DATA.infraSectionTitle,
        infraSectionDesc: parsed.infraSectionDesc || DEFAULT_RD_INTRO_DATA.infraSectionDesc,
        infraCards: Array.isArray(parsed.infraCards) && parsed.infraCards.length > 0
          ? parsed.infraCards
          : DEFAULT_RD_INTRO_DATA.infraCards,
        synergySectionTitle: parsed.synergySectionTitle || DEFAULT_RD_INTRO_DATA.synergySectionTitle,
        synergySectionDesc: parsed.synergySectionDesc || DEFAULT_RD_INTRO_DATA.synergySectionDesc,
        divisions: Array.isArray(parsed.divisions) && parsed.divisions.length > 0
          ? parsed.divisions.map((d: any) => ({
              ...d,
              image: typeof d.image === 'string' && d.image.trim()
                ? d.image.trim()
                : (d.id === 'A' ? '/core_business_api.jpg' : '/rd_synthesis_lab.jpg'),
              subFields: Array.isArray(d.subFields)
                ? d.subFields.map((f: any) => ({
                    ...f,
                    title: typeof f.title === 'string' ? f.title.replace(/^0([1-9]\.)/, '$1') : f.title
                  }))
                : d.subFields
            }))
          : DEFAULT_RD_INTRO_DATA.divisions
      };
    } catch (e) {
      // Fall through to plain text parsing
    }
  }

  // 2. Plain text parsing (Legacy DB format)
  const result: RdIntroData = JSON.parse(JSON.stringify(DEFAULT_RD_INTRO_DATA));
  
  // Check if text has multiple paragraphs separated by \n\n
  const paragraphs = trimmed.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  
  if (paragraphs.length >= 2) {
    // First paragraph might contain a title on line 1
    const p0Lines = paragraphs[0].split('\n').map(l => l.trim()).filter(Boolean);
    if (p0Lines.length > 1 && (p0Lines[0].includes('중앙연구소') || p0Lines[0].includes('연구소'))) {
      result.centerTitle = p0Lines[0].replace(/^[#\-\*\s]+/, '').trim();
      result.centerDesc1 = p0Lines.slice(1).join('\n');
    } else {
      result.centerDesc1 = paragraphs[0];
    }

    result.centerDesc2 = paragraphs[1];
  } else if (paragraphs.length === 1) {
    const lines = paragraphs[0].split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length > 1 && (lines[0].includes('중앙연구소') || lines[0].includes('연구소'))) {
      result.centerTitle = lines[0].replace(/^[#\-\*\s]+/, '').trim();
      result.centerDesc1 = lines.slice(1).join('\n');
    } else {
      result.centerDesc1 = paragraphs[0];
    }
  }

  return result;
}

export function serializeRdIntroData(data: RdIntroData): string {
  return JSON.stringify(data, null, 2);
}
