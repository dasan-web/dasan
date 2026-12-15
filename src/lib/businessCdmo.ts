export interface CdmoProcessStep {
  step: string;
  title: string;
  desc: string;
}

export interface CdmoTabGroup {
  subtitle: string;
  items: string[];
  note?: string;
}

export interface CdmoTabItem {
  id: string;
  num: string;
  badge: string;
  cardTitle: string;
  cardDesc: string;
  sectionTitle: string;
  groups: CdmoTabGroup[];
}

export interface CdmoMultiStraBlock {
  id: string;
  num: string;
  cardKey: 'CoMor' | 'MTab' | 'Ensolity';
  title: string;
  subtitle: string;
  bullets: string[];
}

export interface CdmoApplicationItem {
  name: string;
  form?: string;
}

export interface CdmoApplicationCard {
  title: string;
  items: CdmoApplicationItem[];
}

export interface CdmoFacilitySlideColumn {
  id: string;
  values: [string, string, string, string];
}

export interface CdmoFacilitySlide {
  id: string;
  title: string;
  subtitle: string;
  tableHeader: string;
  rowLabels: [string, string, string, string];
  columns: CdmoFacilitySlideColumn[];
  image?: string;
  imageAlt?: string;
  showFluidBedDiagram?: boolean;
}

export interface CdmoFacilityData {
  sectionTitle: string;
  slides: CdmoFacilitySlide[];
}

export interface BusinessCdmoData {
  globalTitle: string;
  globalDesc: string;
  title: string;
  desc1: string;
  desc2: string;
  processTitle: string;
  steps: CdmoProcessStep[];
  whatWeDevelopTitle: string;
  whatWeDevelopDesc: string;
  coreTechHeadline: string;
  multiStraBlocks: CdmoMultiStraBlock[];
  applicationHeadline: string;
  applicationCards: CdmoApplicationCard[];
  whyDasanTitle: string;
  whyDasanDesc: string;
  whyDasanBtnText?: string;
  whyDasanBtnLink?: string;
  tabs: CdmoTabItem[];
  facility: CdmoFacilityData;
}

export const DEFAULT_MULTI_STRA_BLOCKS: CdmoMultiStraBlock[] = [
  {
    id: 'comor',
    num: '1',
    cardKey: 'CoMor',
    title: 'Multi-Stra®: CoMor',
    subtitle: 'Application in pharmaceutical formulation',
    bullets: [
      '· Control of drug release (SR, ER, Modified release, etc.)',
      '· API protection from external environment',
      '· Multiple-Unit Pellet System (MUPS)',
    ],
  },
  {
    id: 'mtab',
    num: '2',
    cardKey: 'MTab',
    title: 'Multi-Stra®: MTab',
    subtitle: 'Application in pharmaceutical formulation',
    bullets: [
      '· Controlled release of different APIs (SR & IR, ER & IR, SR & ER, etc.)',
      '· Various drug release control through MUPS Tablet technology',
      '· Multi-layer tablets with improved ease of administration compared to capsule formulations',
    ],
  },
  {
    id: 'ensolity-1',
    num: '3',
    cardKey: 'Ensolity',
    title: 'Multi-Stra®: Ensolity',
    subtitle: 'Application in pharmaceutical formulation',
    bullets: [
      '· Increased API solubility',
      '· Control of drug release',
      '· Transformation of crystalline forms of API',
      '· Surface treatment of API',
    ],
  },
  {
    id: 'ensolity-2',
    num: '4',
    cardKey: 'Ensolity',
    title: 'Multi-Stra®: Ensolity',
    subtitle: 'Application in pharmaceutical formulation',
    bullets: [
      '· Increased API solubility (more than solid dispersion system)',
      '· Surface treatment of API',
      '(Particle size control of micro to nano size)',
    ],
  },
];

export const DEFAULT_APPLICATION_CARDS: CdmoApplicationCard[] = [
  {
    title: 'CoMor',
    items: [
      { name: '· Microencapsulated Acetaminophen' },
      { name: '· Microencapsulated Famotidine' },
      { name: '· Microencapsulated Clarithromycin' },
      { name: '· Duloxetine HCl Enteric Coated Pellets' },
      { name: '· Roxatidine Acetate Sustained Release Pellets' },
      { name: '· Tamsulosin SR Tab.' },
    ],
  },
  {
    title: 'MTab',
    items: [
      { name: '· Atorvastatin + Ezetimibe', form: 'Tab.' },
      { name: '· Telmisartan + HCTZ', form: 'Tab.' },
      { name: '· Telmisartan + Amlodipine', form: 'Tab.' },
      { name: '· Pitavastatin + Ezetimibe', form: 'Tab.' },
      { name: '· Fenofibrate + Pravastatin', form: 'Tab.' },
    ],
  },
  {
    title: 'Ensolity',
    items: [
      { name: '· Duloxetine HCl Enteric Coated', form: 'Cap.' },
      { name: '· Telmisartan + Amlodipine + HCTZ', form: 'Tab.' },
      { name: '· Atorvastatin + Ezetimibe', form: 'Tab.' },
      { name: '· Clopidogrel', form: 'Tab.' },
      { name: '· Olmesartan + Amlodipine', form: 'Tab.' },
      { name: '· Choline alfoscerate', form: 'Tab.' },
    ],
  },
];

export const DEFAULT_FACILITY_SLIDES: CdmoFacilitySlide[] = [
  {
    id: 'fluid-bed-glatt',
    title: 'Equipped with Fluid Bed System of Various Sizes',
    subtitle: 'Multi-Function Fluidized Bed System',
    tableHeader: 'GPCG / Glatt, Germany',
    rowLabels: ['Scale', 'Model', 'Type', 'Capacity\n(Top/Bottom)'],
    image: '/facility-glatt.png',
    imageAlt: 'Glatt Multi Function Fluidized Bed System',
    showFluidBedDiagram: true,
    columns: [
      {
        id: 'gpcg-300',
        values: ['Commercial', 'GPCG-300', 'Dual\n(Top & Bottom)', '1,200L / 782L'],
      },
      {
        id: 'gpcg-120',
        values: ['Commercial', 'GPCG-120', 'Dual\n(Top & Bottom)', '420L / 370L'],
      },
      {
        id: 'gpcg-1',
        values: ['Pilot / Commercial', 'GPCG-1', 'Dual\n(Top & Bottom)', '65L / 78L'],
      },
    ],
  },
  {
    id: 'fluid-bed-korea',
    title: 'High-Capacity Fluid Bed Dryer & Coater',
    subtitle: 'Drying & Pellet Coating',
    tableHeader: 'Fluid Bed Systems (Korea)',
    rowLabels: ['Scale', 'System', 'Type', 'Capacity\n(Top/Bottom)'],
    columns: [
      {
        id: 'fb-dryer',
        values: ['Commercial', 'Fluid Bed Dryer', 'Single\n(Top Spray)', '1,250L'],
      },
      {
        id: 'fb-coater',
        values: ['Commercial', 'Fluid Bed Coater', 'Dual\n(Top & Bottom)', '250L & 100L / 250L'],
      },
    ],
  },
  {
    id: 'granulation-mixing',
    title: 'Granulation & Mixing System',
    subtitle: 'Dry Granulation & High-Shear Mixing',
    tableHeader: 'Granulation & Blending Line',
    rowLabels: ['Process', 'Equipment', 'Type', 'Spec / Function'],
    columns: [
      {
        id: 'roller-compactor',
        values: ['Dry Granulation', 'Roller Compactor', 'Dry Compaction', 'Moisture-Sensitive Granule'],
      },
      {
        id: 'high-speed-mixer',
        values: ['High-Shear Mixing', 'High-Speed Mixer', 'Wet & Dry Blending', '250L – 400L Capacity'],
      },
    ],
  },
  {
    id: 'tablet-compression',
    title: 'Tablet Compression System',
    subtitle: 'Single & Bilayer Rotary Tableting',
    tableHeader: 'HATA Rotary Tablet Press, Japan',
    rowLabels: ['Process', 'System', 'Type', 'Application'],
    columns: [
      {
        id: 'hata-single',
        values: ['Standard Compression', 'HATA Single-Layer Press', 'Rotary Tablet Press', 'Precision Core Shaping'],
      },
      {
        id: 'hata-bilayer',
        values: ['Multi-Layer Compression', 'HATA Bilayer Press', 'Bilayer Rotary Press', 'Fixed-Dose Combination'],
      },
    ],
  },
  {
    id: 'tablet-film-coating',
    title: 'Tablet Film Coating System',
    subtitle: 'Functional & Protective Pan Coating',
    tableHeader: 'Automated Film Coating Line',
    rowLabels: ['Scale', 'System', 'Type', 'Function'],
    columns: [
      {
        id: 'film-coater-a',
        values: ['Commercial', 'Film Coater (Line A)', 'Perforated Pan Coater', 'Stability & Moisture Barrier'],
      },
      {
        id: 'film-coater-b',
        values: ['Commercial', 'Film Coater (Line B)', 'Perforated Pan Coater', 'Controlled-Release Film'],
      },
    ],
  },
  {
    id: 'inspection-sorting',
    title: 'Automated Inspection & Sorting System',
    subtitle: '100% Optical, Laser Printing & Mass Sorting',
    tableHeader: 'Quality Inspection & Sorting Line',
    rowLabels: ['Process', 'System', 'Target', 'Function'],
    columns: [
      {
        id: 'vision-sorter',
        values: ['Vision Inspection', 'Auto Vision Sorter', 'Tablet & Capsule', 'Defect Auto-Reject'],
      },
      {
        id: 'tablet-printer',
        values: ['Printing & Sorting', 'Tablet Printer', 'Tablet Surface', 'Logo Imprint & Sort'],
      },
      {
        id: 'checkweigher',
        values: ['Weight Sorting', 'Checkweigher', 'Filled Capsule', 'Precision Mass Sort'],
      },
    ],
  },
  {
    id: 'automated-packaging',
    title: 'High-Speed Automated Packaging Line',
    subtitle: 'Primary Blister, Cartoning & Auto Counting',
    tableHeader: 'Automated Packaging Line',
    rowLabels: ['Process', 'System', 'Type', 'Function'],
    columns: [
      {
        id: 'high-speed-blister',
        values: ['Blister Line', 'High-Speed Blister', 'Integrated Line', 'Blister, Carton & Band'],
      },
      {
        id: 'high-speed-cartoner',
        values: ['Cartoning', 'High-Speed Cartoner', 'Secondary Box Pack', 'Automated Cartoning'],
      },
      {
        id: 'auto-bottle-counter',
        values: ['Auto Counting', 'Auto Bottle Counter', '2-Head Optical', 'Bulk Tablet/Capsule'],
      },
    ],
  },
];

export const DEFAULT_FACILITY_DATA: CdmoFacilityData = {
  sectionTitle: 'Manufacturing Facility',
  slides: DEFAULT_FACILITY_SLIDES,
};

export const DEFAULT_BUSINESS_CDMO_DATA: BusinessCdmoData = {
  globalTitle: '전략적 글로벌 확장',
  globalDesc: '국가별 규제 및 시장 특성을 반영한 맞춤형 글로벌 진출 전략',
  title: 'One-stop CDMO Solution',
  desc1: '다산제약은 의약품 연구개발 역량과 GMP 생산 인프라를 바탕으로 개량신약 및 제네릭 개발부터 생산까지 전 과정을 지원합니다.',
  desc2: 'MUPS 기술을 바탕으로 국내 제네릭 중 최초로 탐스로신 서방 제제를 개발하였고 Multi-Stra® 기반의 제형 기술을 활용하여 국내 제네릭 최초로 페노피브레이트를 개발하는 등\n두 가지 기술을 적용하여 제품 특성에 맞는 개발 및 생산 솔루션을 제공합니다.',
  processTitle: 'CDMO PROCESS',
  steps: [
    {
      step: 'STEP 01',
      title: '제품 선정과 연구개발',
      desc: 'MUPS 기술과 Multi-Stra® 기술을 활용한 제제연구 혹은 개발을 제안합니다. 다양한 사이즈를 갖춘 유동층 과립기를 활용한 제네릭 개발과 위수탁을 제안합니다.',
    },
    {
      step: 'STEP 02',
      title: '기술이전 & 스케일업 진행',
      desc: '연구개발을 완료하고 기술이전 및 스케일업 생산에 협조합니다.',
    },
    {
      step: 'STEP 03',
      title: '임상시험을 위한 자료 작성과 임상약 제조',
      desc: '임상 1상, 생동시험 등 다양한 임상시험 경험을 바탕으로 고객사에 필요한 정보를 안내하고, 성공적인 임상시험을 진행합니다.',
    },
    {
      step: 'STEP 04',
      title: 'ODM·OEM 생산 및 공급',
      desc: 'MUPS 및 Multi-Stra® 기술과 다양한 규격의 유동층 과립기를 바탕으로 고객사가 원하는 제조단위에 맞춰 제품을 안정적으로 생산·공급합니다.',
    },
    {
      step: 'STEP 05',
      title: '제품의 품질관리와 완벽한 품질보증',
      desc: '원료 입고부터 제조, 시험, 완제품 출하까지 체계적인 품질관리 시스템을 운영하며, 철저한 품질보증을 통해 고객사에 신뢰할 수 있는 제품을 공급합니다.',
    },
  ],
  whatWeDevelopTitle: 'What We Develop',
  whatWeDevelopDesc: '다양한 유동층 과립 설비와 풍부한 생산 경험을 바탕으로 고객의 제품 특성에 맞는 최적의 CDMO 솔루션을 제공합니다.',
  coreTechHeadline: 'CORE Technology: Multi-Stra® (Multi-Structure of Layer Technology)',
  multiStraBlocks: DEFAULT_MULTI_STRA_BLOCKS,
  applicationHeadline: 'Application in pharmaceutical formulation',
  applicationCards: DEFAULT_APPLICATION_CARDS,
  whyDasanTitle: 'WHY DASAN',
  whyDasanDesc: '개발부터 생산까지, 의약품의 가치를 완성하는 파트너',
  whyDasanBtnText: '비즈니스 영업 문의하기',
  whyDasanBtnLink: '/contact/inquiry/sales',
  tabs: [
    {
      id: 'technology',
      num: '01',
      badge: 'TECHNOLOGY',
      cardTitle: 'Multi-Stra® 기반 제형 및 MUPS 기술',
      cardDesc: '축적된 제제 기술을 바탕으로 제품 특성에 맞는 제형을 설계하고, 차별화된 의약품 개발을 지원합니다.',
      sectionTitle: '1st Generic 품목',
      groups: [
        {
          subtitle: '유동층 과립 공정 ODM 품목',
          items: ['Tamsulosin, Esomeprazole, Venlafaxine'],
        },
        {
          subtitle: '전 공정 ODM 품목',
          items: ['Atorvastatin, Pitavastatin, Epinastine, Pitavastatin/Ezetimibe, Erdosteine, Clopidogrel'],
        },
      ],
    },
    {
      id: 'manufacturing',
      num: '02',
      badge: 'MANUFACTURING',
      cardTitle: 'GMP 기반 생산 역량',
      cardDesc: 'GMP 기준에 부합하는 생산 인프라와 제조 역량을 바탕으로 개발 제품의 안정적인 생산을 지원합니다.',
      sectionTitle: '개량신약(염 변경)',
      groups: [
        {
          subtitle: '개량신약(염 변경)',
          items: ['Amlodipine maleate*'],
          note: '*공동개발 품목이며 다산에서 핵심기술 진행 (약물의 안정성 확보)',
        },
        {
          subtitle: '전 공정 ODM 품목',
          items: ['Dabigatran etexilate'],
        },
      ],
    },
    {
      id: 'quality',
      num: '03',
      badge: 'QUALITY CONTROL',
      cardTitle: '체계적인 품질관리 시스템',
      cardDesc: '원료 입고부터 제조, 시험, 완제품까지 체계적인 품질관리를 통해 일관된 품질을 유지합니다.',
      sectionTitle: '개량신약(약물방출)',
      groups: [
        {
          subtitle: '약물방출 조절 개량신약',
          items: ['Carvedilol SR*', 'Aspirin/Clopidogrel*'],
          note: '*공동개발 품목이며 다산에서 핵심 약물방출 조절 진행',
        },
        {
          subtitle: '고함량 개량신약',
          items: ['Imatinib mesylate 고함량 제제'],
        },
      ],
    },
    {
      id: 'one-stop',
      num: '04',
      badge: 'ONE-STOP',
      cardTitle: '개발부터 생산까지 One-Stop',
      cardDesc: '연구개발부터 기술이전, 생산, 품질관리까지 전 과정을 연계하여 지원합니다.',
      sectionTitle: '개량신약(복합제) & 기타',
      groups: [
        {
          subtitle: '복합제제 개량신약',
          items: ['Telmisartan/S-amlodipine*'],
          note: '*공동개발 품목이며 다산에서 핵심 약물방출 조절 진행',
        },
        {
          subtitle: '제형 변경(기타)',
          items: ['Choline alfoscerate 정제', 'Esomeprazole Mg ODT'],
        },
      ],
    },
  ],
  facility: DEFAULT_FACILITY_DATA,
};

export function parseBusinessCdmoData(raw?: string | null): BusinessCdmoData {
  if (!raw || typeof raw !== 'string') return JSON.parse(JSON.stringify(DEFAULT_BUSINESS_CDMO_DATA));
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const parsedFacility = parsed.facility && typeof parsed.facility === 'object' ? parsed.facility : {};
      return {
        globalTitle: typeof parsed.globalTitle === 'string' ? parsed.globalTitle : DEFAULT_BUSINESS_CDMO_DATA.globalTitle,
        globalDesc: typeof parsed.globalDesc === 'string' ? parsed.globalDesc : DEFAULT_BUSINESS_CDMO_DATA.globalDesc,
        title: typeof parsed.title === 'string' ? parsed.title : DEFAULT_BUSINESS_CDMO_DATA.title,
        desc1: typeof parsed.desc1 === 'string' ? parsed.desc1 : DEFAULT_BUSINESS_CDMO_DATA.desc1,
        desc2: typeof parsed.desc2 === 'string' ? parsed.desc2 : DEFAULT_BUSINESS_CDMO_DATA.desc2,
        processTitle: typeof parsed.processTitle === 'string' ? parsed.processTitle : DEFAULT_BUSINESS_CDMO_DATA.processTitle,
        steps: Array.isArray(parsed.steps) && parsed.steps.length > 0
          ? parsed.steps.map((s: any, i: number) => {
              const def = DEFAULT_BUSINESS_CDMO_DATA.steps[i] || DEFAULT_BUSINESS_CDMO_DATA.steps[0];
              return {
                step: typeof s?.step === 'string' ? s.step : def.step,
                title: typeof s?.title === 'string' ? s.title : def.title,
                desc: typeof s?.desc === 'string' ? s.desc : def.desc,
              };
            })
          : JSON.parse(JSON.stringify(DEFAULT_BUSINESS_CDMO_DATA.steps)),
        whatWeDevelopTitle: typeof parsed.whatWeDevelopTitle === 'string' ? parsed.whatWeDevelopTitle : DEFAULT_BUSINESS_CDMO_DATA.whatWeDevelopTitle,
        whatWeDevelopDesc: typeof parsed.whatWeDevelopDesc === 'string' ? parsed.whatWeDevelopDesc : DEFAULT_BUSINESS_CDMO_DATA.whatWeDevelopDesc,
        coreTechHeadline: typeof parsed.coreTechHeadline === 'string' ? parsed.coreTechHeadline : DEFAULT_BUSINESS_CDMO_DATA.coreTechHeadline,
        multiStraBlocks: Array.isArray(parsed.multiStraBlocks) && parsed.multiStraBlocks.length > 0
          ? DEFAULT_MULTI_STRA_BLOCKS.map((def, i) => {
              const b = parsed.multiStraBlocks[i];
              return {
                id: typeof b?.id === 'string' && b.id ? b.id : def.id,
                num: typeof b?.num === 'string' && b.num ? b.num : def.num,
                cardKey: b?.cardKey === 'CoMor' || b?.cardKey === 'MTab' || b?.cardKey === 'Ensolity' ? b.cardKey : def.cardKey,
                title: typeof b?.title === 'string' ? b.title : def.title,
                subtitle: typeof b?.subtitle === 'string' ? b.subtitle : def.subtitle,
                bullets: Array.isArray(b?.bullets) ? b.bullets.map((x: any) => String(x)) : [...def.bullets],
              };
            })
          : JSON.parse(JSON.stringify(DEFAULT_MULTI_STRA_BLOCKS)),
        applicationHeadline: typeof parsed.applicationHeadline === 'string' ? parsed.applicationHeadline : DEFAULT_BUSINESS_CDMO_DATA.applicationHeadline,
        applicationCards: Array.isArray(parsed.applicationCards) && parsed.applicationCards.length > 0
          ? DEFAULT_APPLICATION_CARDS.map((def, i) => {
              const c = parsed.applicationCards[i];
              return {
                title: typeof c?.title === 'string' ? c.title : def.title,
                items: Array.isArray(c?.items)
                  ? c.items.map((it: any) => ({
                      name: typeof it?.name === 'string' ? it.name : '',
                      ...(typeof it?.form === 'string' && it.form.trim() ? { form: it.form } : {}),
                    }))
                  : JSON.parse(JSON.stringify(def.items)),
              };
            })
          : JSON.parse(JSON.stringify(DEFAULT_APPLICATION_CARDS)),
        whyDasanTitle: typeof parsed.whyDasanTitle === 'string' ? parsed.whyDasanTitle : DEFAULT_BUSINESS_CDMO_DATA.whyDasanTitle,
        whyDasanDesc: typeof parsed.whyDasanDesc === 'string' ? parsed.whyDasanDesc : DEFAULT_BUSINESS_CDMO_DATA.whyDasanDesc,
        whyDasanBtnText: typeof parsed.whyDasanBtnText === 'string' ? parsed.whyDasanBtnText : DEFAULT_BUSINESS_CDMO_DATA.whyDasanBtnText,
        whyDasanBtnLink: typeof parsed.whyDasanBtnLink === 'string' ? parsed.whyDasanBtnLink : DEFAULT_BUSINESS_CDMO_DATA.whyDasanBtnLink,
        tabs: Array.isArray(parsed.tabs) && parsed.tabs.length > 0
          ? parsed.tabs.map((t: any, i: number) => {
              const def = DEFAULT_BUSINESS_CDMO_DATA.tabs[i] || DEFAULT_BUSINESS_CDMO_DATA.tabs[0];
              return {
                id: typeof t?.id === 'string' ? t.id : def.id,
                num: typeof t?.num === 'string' ? t.num : def.num,
                badge: typeof t?.badge === 'string' ? t.badge : def.badge,
                cardTitle: typeof t?.cardTitle === 'string' ? t.cardTitle : def.cardTitle,
                cardDesc: typeof t?.cardDesc === 'string' ? t.cardDesc : def.cardDesc,
                sectionTitle: typeof t?.sectionTitle === 'string' ? t.sectionTitle : def.sectionTitle,
                groups: Array.isArray(t?.groups) && t.groups.length > 0
                  ? t.groups.map((g: any, gIdx: number) => {
                      const defG = def.groups[gIdx] || def.groups[0];
                      return {
                        subtitle: typeof g?.subtitle === 'string' ? g.subtitle : defG.subtitle,
                        items: Array.isArray(g?.items) && g.items.length > 0 ? g.items : defG.items,
                        note: typeof g?.note === 'string' ? g.note : defG.note,
                      };
                    })
                  : def.groups,
              };
            })
          : JSON.parse(JSON.stringify(DEFAULT_BUSINESS_CDMO_DATA.tabs)),
        facility: {
          sectionTitle: typeof parsedFacility.sectionTitle === 'string' ? parsedFacility.sectionTitle : DEFAULT_FACILITY_DATA.sectionTitle,
          slides: Array.isArray(parsedFacility.slides) && parsedFacility.slides.length > 0
            ? DEFAULT_FACILITY_SLIDES.map((defSlide, sIdx) => {
                const s = parsedFacility.slides[sIdx];
                if (!s || typeof s !== 'object') return JSON.parse(JSON.stringify(defSlide));
                const rawRowLabels = Array.isArray(s.rowLabels) ? s.rowLabels : [];
                const rowLabels: [string, string, string, string] = [
                  typeof rawRowLabels[0] === 'string' ? rawRowLabels[0] : defSlide.rowLabels[0],
                  typeof rawRowLabels[1] === 'string' ? rawRowLabels[1] : defSlide.rowLabels[1],
                  typeof rawRowLabels[2] === 'string' ? rawRowLabels[2] : defSlide.rowLabels[2],
                  typeof rawRowLabels[3] === 'string' ? rawRowLabels[3] : defSlide.rowLabels[3],
                ];
                const columns: CdmoFacilitySlideColumn[] =
                  Array.isArray(s.columns) && s.columns.length > 0
                    ? defSlide.columns.map((defCol, cIdx) => {
                        const col = s.columns[cIdx];
                        const vals = Array.isArray(col?.values) ? col.values : [];
                        return {
                          id: typeof col?.id === 'string' && col.id ? col.id : defCol.id,
                          values: [
                            typeof vals[0] === 'string' ? vals[0] : defCol.values[0],
                            typeof vals[1] === 'string' ? vals[1] : defCol.values[1],
                            typeof vals[2] === 'string' ? vals[2] : defCol.values[2],
                            typeof vals[3] === 'string' ? vals[3] : defCol.values[3],
                          ],
                        };
                      })
                    : JSON.parse(JSON.stringify(defSlide.columns));
                return {
                  id: typeof s.id === 'string' && s.id ? s.id : defSlide.id,
                  title: typeof s.title === 'string' ? s.title : defSlide.title,
                  subtitle: typeof s.subtitle === 'string' ? s.subtitle : defSlide.subtitle,
                  tableHeader: typeof s.tableHeader === 'string' ? s.tableHeader : defSlide.tableHeader,
                  rowLabels,
                  columns,
                  image: typeof s.image === 'string' ? s.image : defSlide.image,
                  imageAlt: typeof s.imageAlt === 'string' ? s.imageAlt : defSlide.imageAlt,
                  showFluidBedDiagram: typeof s.showFluidBedDiagram === 'boolean' ? s.showFluidBedDiagram : defSlide.showFluidBedDiagram,
                };
              })
            : JSON.parse(JSON.stringify(DEFAULT_FACILITY_SLIDES)),
        },
      };
    }
  } catch {
    // fallback if non-JSON
  }
  return JSON.parse(JSON.stringify(DEFAULT_BUSINESS_CDMO_DATA));
}

export function serializeBusinessCdmoData(data: BusinessCdmoData): string {
  return JSON.stringify(data, null, 2);
}
