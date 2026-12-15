export interface RdActivitiesTechItem {
  id: string;
  title: string;
  shortTitle: string;
  subTitle: string;
  image: string;
  imageAlt: string;
  desc: string;
  tags: string[];
  badgeColor: string;
}

export interface RdHistoryEvent {
  year: string;
  details: string[];
}

export interface RdHistoryEra {
  eraTitle: string;
  eraSubtitle: string;
  events: RdHistoryEvent[];
}

export interface RdActivitiesData {
  heroTitle: string;
  heroImage?: string;
  platformTitle: string;
  platformDesc: string;
  platformBullets: string[];
  techList: RdActivitiesTechItem[];
  historyTitle: string;
  historySubtitle: string;
  historyEras: RdHistoryEra[];
}

export const DEFAULT_RD_PLATFORM_BULLETS: string[] = [
  '**가용화·서방화 제제 연구:** 난용성 약물의 생체이용률 개선 및 방출제어 기술 적용',
  '**복합제·특수 제형 개발:** 만성질환 다제 복합제, 고미 차폐 입자, 건조시럽 제제화',
  '**핵심 특허 및 허가:** 원료 제조공정·결정형 및 완제 조성물 특허 등록과 식약처 품목허가 입증',
];

export const DEFAULT_RD_HISTORY_ERAS: RdHistoryEra[] = [
  {
    eraTitle: '2023 ~ 2026',
    eraSubtitle: '혁신 도약기',
    events: [
      {
        year: '2026',
        details: [
          '2026.11 리피웰정 145mg(페노피브레이트, 이상지질혈증 치료제) 품목허가 완료',
          '2026.10 프리투스건조시럽(프란루카스트수화물, 소아용 호흡기 치료제) 품목허가 완료',
          '2026.03 생체 이용률이 개선된 페노피브레이트 약학 조성물 특허 등록 (등록번호 10-2940722)',
          '2026.02 글루타치온이 포집된 이중 캡슐 구조체 및 제조방법 특허 등록 (등록번호 10-2932491)',
        ],
      },
      {
        year: '2025',
        details: [
          '2025.12 사쿠비트릴·발사르탄 헤미칼슘 이나트륨 수화물 혼합 공결정 제조방법 특허 등록 (등록번호 10-2905791)',
          '2025.09 고순도 무정형 테고프라잔 제조방법 특허 등록 (등록번호 10-2866076)',
          '2025.06 펠루비프로펜(소염진통제) 생물학적 동등성 입증 완료',
        ],
      },
      {
        year: '2024',
        details: [
          '2024.11 프리투스정(프란루카스트수화물) 생물학적 동등성 입증 및 품목허가 완료',
          '2024.06 페노피브레이트콜린(이상지질혈증 치료제) 특허 회피 및 생물학적 동등성 입증',
        ],
      },
      {
        year: '2023',
        details: [
          '2023.07 데커시놀((+)-Decursinol) 신규 제조방법 특허 등록 (등록번호 10-2556971)',
        ],
      },
    ],
  },
  {
    eraTitle: '2021 ~ 2022',
    eraSubtitle: '고도화기',
    events: [
      {
        year: '2022',
        details: [
          '2022.01 (R)-2-((4-아미노페네틸)아미노)-1-페닐에탄올 신규 제조방법 특허 등록 (등록번호 10-2350458)',
        ],
      },
      {
        year: '2021',
        details: [
          '2021.01 브이토젯정 10/40mg(에제티미브·아토르바스타틴) 생물학적 동등성 입증',
        ],
      },
    ],
  },
  {
    eraTitle: '2013 ~ 2020',
    eraSubtitle: '성장기',
    events: [
      {
        year: '2020',
        details: [
          '2020.07 3-아미노-피페리딘 화합물 신규 제조방법 특허 등록 (등록번호 10-2131107)',
        ],
      },
      {
        year: '2018',
        details: [
          '2018.07 미라베그론 신규 염 및 제조방법 특허 등록 (등록번호 10-1877834)',
          '2018.02 3,3-비스-[비스-(2-메톡시페닐)포스파닐메틸]-1,5-디옥시-스파이로[5,5]운데칸 유도체 제조방법 특허 등록 (등록번호 10-1832850)',
        ],
      },
      {
        year: '2017',
        details: [
          '2017.09 항바이러스성 화합물 특허 등록 (등록번호 10-1785475)',
          '2017.06 다비가트란 에텍실레이트 제조방법 특허 등록 (등록번호 10-1754779)',
          '2017.05 실로도신 합성 중간체 제조방법 특허 등록 (등록번호 10-1744046)',
          '2017.04 실로도신 및 결정형 제조방법 특허 등록 (등록번호 10-1733084, 10-1725061)',
          '2017.01 실로도신 결정형 제조방법 특허 등록 (등록번호 10-1694262)',
        ],
      },
      {
        year: '2013~20',
        details: [
          '세비텐션정 10/40mg(암로디핀·올메사르탄) 생물학적 동등성 입증 및 저함량(5/20, 5/40mg) 비교용출 확립',
          '트윈액트정 80/5mg(텔미사르탄·암로디핀) 생물학적 동등성 입증 및 저함량(40/5, 40/10mg) 비교용출 확립',
          '디멘도네정 10mg(도네페질염산염) 생물학적 동등성 입증',
          '굿트라셋정(트라마돌·아세트아미노펜) 생물학적 동등성 입증',
        ],
      },
    ],
  },
  {
    eraTitle: '2008 ~ 2012',
    eraSubtitle: '기반 구축기',
    events: [
      {
        year: '2011',
        details: [
          '2011.11 라록시펜 함유 고체분산체 특허 등록 (등록번호 10-1088709)',
          '2011.08 발포성 층을 포함하는 다층 정제 특허 등록 (등록번호 10-1057640)',
        ],
      },
      {
        year: '2009',
        details: [
          '2009 프리텐션정 80mg(텔미사르탄) 생물학적 동등성 입증 및 품목허가 완료',
          '2009 다산아데포비어정 10mg(아데포비어디피복실) 생물학적 동등성 입증 및 품목허가 완료',
        ],
      },
      {
        year: '2008',
        details: [
          '2008.11 고미가 차폐된 염산 도네페질 함유 입자 및 약학 조성물 특허 등록 (등록번호 10-0867639)',
        ],
      },
    ],
  },
];

export const DEFAULT_RD_ACTIVITIES_DATA: RdActivitiesData = {
  heroTitle: '다산제약은 차별화된 DDS(약물전달시스템) 설계를 통해\nMulti-Stra®라는 특화된 핵심 보유 기술을 완성해 나가고 있습니다.',
  heroImage: '/rd_activities_hero.jpg?v=3',
  platformTitle: '환자 맞춤형 제형 설계와 독자 특허 기술로 의약품의 가치를 높입니다.',
  platformDesc: '다산제약은 고난도 제제 기술 개발을 통해 시장 경쟁력을 갖춘 의약품 파이프라인을 지속적으로 확보하고 있습니다.',
  platformBullets: DEFAULT_RD_PLATFORM_BULLETS,
  techList: [
    {
      id: 'A',
      title: '경피 약물 전달 시스템 플랫폼 기술',
      shortTitle: '경피 약물 전달 (TDDS)',
      subTitle: 'Transdermal Drug Delivery System',
      image: '/rd_tech_tdds.jpg',
      imageAlt: '마이크로니들 및 실리콘 중합체 경피 약물 전달 시스템',
      desc: '자체 특허를 보유한 실리콘 중합체로서 높은 생체 적합성 및 흡수율, 침투율을 확보한 기술로서 연고제 또는 마이크로니들과 융합하여 경피제로 개발',
      tags: ['자체 특허 실리콘 중합체', '높은 생체적합성 & 침투율', '마이크로니들 융합 경피제'],
      badgeColor: 'bg-emerald-600 text-white'
    },
    {
      id: 'B',
      title: '약물 나노화 기술',
      shortTitle: '약물 나노화 (Nanonization)',
      subTitle: 'Stabilized Drug Nanonization Technology',
      image: '/rd_tech_nanonization.jpg',
      imageAlt: '100nm 균질 입자 나노 에멀전 및 레이저 산란 분석',
      desc: 'Polymer 및 Surfactant를 이용하여 약물 간의 Aggregation을 차단하고 완벽하게 Dispersion된 과립물을 제조하는 기술로서 100nm 수준의 균질한 입자도의 과립물을 통한 약물의 용해도와 생체이용률을 향상시킨 제품 개발',
      tags: ['100nm 균질 입자도', '약물 응집(Aggregation) 차단', '용해도 및 생체이용률 극대화'],
      badgeColor: 'bg-teal-600 text-white'
    },
    {
      id: 'C',
      title: '약물 방출 조절 기술',
      shortTitle: '약물 방출 조절 (Release Control)',
      subTitle: 'Drug Release Control Technology',
      image: '/rd_tech_release_control.jpg?v=3',
      imageAlt: '방출제어 서방형 펠릿 코팅 및 자동 용출 시험 시스템',
      desc: 'API를 Shell 내에 포획하고, 일정 조건하에서 용해시켜 목적하는 위장관 내에서 활성성분이 방출되도록 설계하는 기술로서 약물의 체내 안정성을 향상하고 용해 및 방출 속도를 미세하게 조절해야 하는 방출제어(DR, SR, ER, CR, TR…) 특수 제품의 개발',
      tags: ['API Shell 포획 기술', '체내 안정성 향상', 'DR · SR · ER · CR · TR 맞춤 방출제어'],
      badgeColor: 'bg-emerald-700 text-white'
    },
    {
      id: 'D',
      title: '다중 약물 다층 정제 기술',
      shortTitle: '다중 다층 정제 (Multilayer)',
      subTitle: 'Multiple-Drug Multilayer Tablet Technology',
      image: '/rd_tech_multilayer.jpg',
      imageAlt: '물리적 층간 분리 다층정(이중정/삼중정) 타정 성형 기술',
      desc: '정제의 각 층에 서로 다른 약물을 물리적으로 분리하여 탑재하는 기술로서 약물 간의 비호환성에 대한 상호작용을 격리를 통해 억제하고 서로 다른 약물 방출 조절 기술(IR+SR, IR+TR…)이 접목된 복합제형 개발',
      tags: ['물리적 층간 분리 탑재', '약물 비호환성 상호작용 억제', 'IR+SR / IR+TR 복합제형'],
      badgeColor: 'bg-cyan-700 text-white'
    },
    {
      id: 'E',
      title: '고분자 기반 약물 고체분산체 기술',
      shortTitle: '약물 고체분산체 (Solid Dispersion)',
      subTitle: 'Polymer-Based Drug Solid Dispersion Technology',
      image: '/rd_talent_global.jpg',
      imageAlt: '비정질 고체분산체 고분자 매질 및 초포화 흡수율 정밀 분석',
      desc: '본 기술은 API를 Polymer 매질 내에 분자 수준으로 분산시켜 고체분산체를 제조하는 제형 기술로서 목적하는 원료의 비정질(Amorphous) 상태를 안정화하며 약물 분자의 격자 에너지 제거를 통해 활성화 에너지를 낮추어 용해도를 개선한다. 또한 위장관 통과 내에서 초포화 상태를 유지하여 약물 흡수를 증가시킴으로써 난용성 약물의 경구제 생체이용률 개선 제품 개발',
      tags: ['비정질(Amorphous) 분자 분산', '초포화 상태 흡수 증가', '난용성 약물 생체이용률 개선'],
      badgeColor: 'bg-teal-700 text-white'
    }
  ],
  historyTitle: '연구 활동 연혁',
  historySubtitle: '원천기술 특허 등록부터 생물학적 동등성 입증, 품목허가까지 다산제약의 연구활동 발자취입니다.',
  historyEras: DEFAULT_RD_HISTORY_ERAS,
};

export function parseRdActivitiesData(raw: string | null | undefined): RdActivitiesData {
  if (!raw || !raw.trim()) {
    return JSON.parse(JSON.stringify(DEFAULT_RD_ACTIVITIES_DATA));
  }

  const trimmed = raw.trim();

  // 1. JSON parsing
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      return {
        heroTitle: typeof parsed.heroTitle === 'string' ? parsed.heroTitle : DEFAULT_RD_ACTIVITIES_DATA.heroTitle,
        heroImage: typeof parsed.heroImage === 'string' && parsed.heroImage.trim()
          ? parsed.heroImage.trim()
          : DEFAULT_RD_ACTIVITIES_DATA.heroImage,
        platformTitle: typeof parsed.platformTitle === 'string' ? parsed.platformTitle : DEFAULT_RD_ACTIVITIES_DATA.platformTitle,
        platformDesc: typeof parsed.platformDesc === 'string' ? parsed.platformDesc : DEFAULT_RD_ACTIVITIES_DATA.platformDesc,
        platformBullets: Array.isArray(parsed.platformBullets)
          ? parsed.platformBullets.map((item: any) => String(item))
          : [...DEFAULT_RD_PLATFORM_BULLETS],
        techList: Array.isArray(parsed.techList) && parsed.techList.length > 0
          ? parsed.techList
          : DEFAULT_RD_ACTIVITIES_DATA.techList,
        historyTitle: typeof parsed.historyTitle === 'string' ? parsed.historyTitle : DEFAULT_RD_ACTIVITIES_DATA.historyTitle,
        historySubtitle: typeof parsed.historySubtitle === 'string' ? parsed.historySubtitle : DEFAULT_RD_ACTIVITIES_DATA.historySubtitle,
        historyEras: Array.isArray(parsed.historyEras) && parsed.historyEras.length > 0
          ? parsed.historyEras
          : JSON.parse(JSON.stringify(DEFAULT_RD_HISTORY_ERAS)),
      };
    } catch (e) {
      // Fall through to plain text parsing
    }
  }

  // 2. Plain text parsing (Legacy DB format)
  const result: RdActivitiesData = JSON.parse(JSON.stringify(DEFAULT_RD_ACTIVITIES_DATA));
  const lines = trimmed.split('\n').map(l => l.trim()).filter(Boolean);

  if (lines.length > 0) {
    if (lines[0].includes('Multi-Stra') || lines[0].includes('다산제약')) {
      result.heroTitle = lines[0];
    }
    
    // Parse A., B., C., D., E.
    let currentId = '';
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const match = line.match(/^([A-E])\.\s*(.+)$/);
      if (match) {
        currentId = match[1];
        const titleFull = match[2];
        const item = result.techList.find(t => t.id === currentId);
        if (item) {
          const parts = titleFull.split('(');
          item.title = parts[0].trim();
          if (parts[1]) {
            item.subTitle = parts[1].replace(')', '').trim();
          }
        }
      } else if (currentId) {
        const item = result.techList.find(t => t.id === currentId);
        if (item) {
          item.desc = line;
        }
      }
    }
  }

  return result;
}

export function serializeRdActivitiesData(data: RdActivitiesData): string {
  return JSON.stringify(data, null, 2);
}
