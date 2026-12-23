'use client';

import React, { useState, useEffect, useRef } from 'react';
import { FlaskConical, Factory, ShieldCheck, Layers, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { BusinessCdmoData } from '@/lib/businessCdmo';
import {
  HexIconCoMor,
  HexIconMTab,
  HexIconEnsolity1,
  HexIconEnsolity2,
  DiagramCoMor,
  DiagramMTab,
  DiagramEnsolity1,
  DiagramEnsolity2,
} from './MultiStraGraphics';
import ManufacturingFacilityCard from './ManufacturingFacilityCard';
import CdmoTextReveal from './CdmoTextReveal';
import CdmoStickyCatch from './CdmoStickyCatch';

interface TabItem {
  id: string;
  num: string;
  badge: string;
  cardTitle: string;
  cardDesc?: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  sectionTitle: string;
  groups: {
    subtitle: string;
    items: string[];
    note?: string;
  }[];
}

const tabData: TabItem[] = [
  {
    id: 'technology',
    num: '01',
    badge: 'TECHNOLOGY',
    cardTitle: 'Multi-Stra® 기반 제형 및 MUPS 기술',
    cardDesc: '축적된 제제 기술을 바탕으로 제품 특성에 맞는 제형을 설계하고, 차별화된 의약품 개발을 지원합니다.',
    icon: FlaskConical,
    sectionTitle: '1st Generic 품목',
    groups: [
      {
        subtitle: '핵심공정 ODM 품목',
        items: [
          'Glimepiride, Tacrolimus, Itraconazole, Roxatidine SR, Tolterodine SR, Ramipril, Donepezil ODT, Montelukast Sachet, Duloxetine EC, Telmisartan/Rosuvastatin, Tolvaptan'
        ]
      },
      {
        subtitle: '전 공정 ODM 품목',
        items: [
          'Adefovir, Telmisartan, Entecavir, Olmesartan/HCTZ, Telmisartan/HCTZ, Olmesartan/Amlodipine, Valsartan/Amlodipine, Amlodipine, Glimepiride/Metformin, Sitagliptin/Metformin, Sitagliptin, Telmisartan/Amlodipine, Tamsulosin 0.4mg, Atorvastatin/Ezetimibe, Donepezil, Rosuvastatin'
        ]
      }
    ]
  },
  {
    id: 'manufacturing',
    num: '02',
    badge: 'MANUFACTURING',
    cardTitle: 'GMP 기반 생산 역량',
    cardDesc: 'GMP 기준에 부합하는 생산 인프라와 제조 역량을 바탕으로 개발 제품의 안정적인 생산을 지원합니다.',
    icon: Factory,
    sectionTitle: '개량신약(염 변경)',
    groups: [
      {
        subtitle: '개량신약(염 변경)',
        items: ['Amlodipine maleate*'],
        note: '*공동개발 품목이며 다산에서 핵심기술 진행 (약물의 안정성 확보)'
      },
      {
        subtitle: '전 공정 ODM 품목',
        items: ['Dabigatran etexilate']
      }
    ]
  },
  {
    id: 'quality',
    num: '03',
    badge: 'QUALITY CONTROL',
    cardTitle: '체계적인 품질관리 시스템',
    cardDesc: '원료 입고부터 제조, 시험, 완제품까지 체계적인 품질관리를 통해 일관된 품질을 유지합니다.',
    icon: ShieldCheck,
    sectionTitle: '개량신약(약물방출)',
    groups: [
      {
        subtitle: '약물방출 조절 개량신약',
        items: ['Carvedilol SR*', 'Aspirin/Clopidogrel*'],
        note: '*공동개발 품목이며 다산에서 핵심 약물방출 조절 진행'
      },
      {
        subtitle: '고함량 개량신약',
        items: ['Imatinib mesylate 고함량 제제']
      }
    ]
  },
  {
    id: 'one-stop',
    num: '04',
    badge: 'ONE-STOP',
    cardTitle: '개발부터 생산까지 One-Stop',
    cardDesc: '연구개발부터 기술이전, 생산, 품질관리까지 전 과정을 연계하여 지원합니다.',
    icon: Layers,
    sectionTitle: '개량신약(복합제) & 기타',
    groups: [
      {
        subtitle: '복합제제 개량신약',
        items: ['Telmisartan/S-amlodipine*'],
        note: '*공동개발 품목이며 다산에서 핵심 약물방출 조절 진행'
      },
      {
        subtitle: '제형 변경(기타)',
        items: ['Choline alfoscerate 정제', 'Esomeprazole Mg ODT']
      }
    ]
  }
];

interface MultiStraBlock {
  id: string;
  num: string;
  cardKey: 'CoMor' | 'MTab' | 'Ensolity';
  IconComponent: React.ComponentType;
  title: string;
  subtitle: string;
  bullets: string[];
  DiagramComponent: React.ComponentType;
}

const LEFT_TECH_BLOCKS: MultiStraBlock[] = [
  {
    id: 'comor',
    num: '1',
    cardKey: 'CoMor',
    IconComponent: HexIconCoMor,
    title: 'Multi-Stra®: CoMor',
    subtitle: 'Application in pharmaceutical formulation',
    bullets: [
      '· Control of drug release (SR, ER, Modified release, etc.)',
      '· API protection from external environment',
      '· Multiple-Unit Pellet System (MUPS)',
    ],
    DiagramComponent: DiagramCoMor,
  },
  {
    id: 'mtab',
    num: '2',
    cardKey: 'MTab',
    IconComponent: HexIconMTab,
    title: 'Multi-Stra®: MTab',
    subtitle: 'Application in pharmaceutical formulation',
    bullets: [
      '· Controlled release of different APIs (SR & IR, ER & IR, SR & ER, etc.)',
      '· Various drug release control through MUPS Tablet technology',
      '· Multi-layer tablets with improved ease of administration compared to capsule formulations',
    ],
    DiagramComponent: DiagramMTab,
  },
];

const RIGHT_TECH_BLOCKS: MultiStraBlock[] = [
  {
    id: 'ensolity-1',
    num: '3',
    cardKey: 'Ensolity',
    IconComponent: HexIconEnsolity1,
    title: 'Multi-Stra®: Ensolity',
    subtitle: 'Application in pharmaceutical formulation',
    bullets: [
      '· Increased API solubility',
      '· Control of drug release',
      '· Transformation of crystalline forms of API',
      '· Surface treatment of API',
    ],
    DiagramComponent: DiagramEnsolity1,
  },
  {
    id: 'ensolity-2',
    num: '4',
    cardKey: 'Ensolity',
    IconComponent: HexIconEnsolity2,
    title: 'Multi-Stra®: Ensolity',
    subtitle: 'Application in pharmaceutical formulation',
    bullets: [
      '· Increased API solubility (higher than solid dispersion systems)',
      '· Surface treatment of API',
      '(Particle size control from micro to nano scale)',
    ],
    DiagramComponent: DiagramEnsolity2,
  },
];

const APPLICATION_CARDS: {
  title: string;
  items: { name: string; form?: string }[];
}[] = [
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

function TechBlockItem({
  block,
  isSelected,
  isDimmed,
  onSelect,
}: {
  block: MultiStraBlock;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      data-multistra-card="true"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={`w-full lg:h-full text-left flex flex-col justify-start lg:justify-between gap-2 lg:gap-1 rounded-2xl px-3 py-2.5 sm:py-2 lg:py-1.5 border transition-all duration-300 cursor-pointer ${
        isSelected
          ? 'border-slate-400 bg-[#f8fafc] ring-2 ring-slate-300/50 shadow-md -translate-y-0.5 opacity-100'
          : isDimmed
          ? 'border-slate-200/80 bg-white opacity-50 hover:opacity-95 hover:border-slate-300 hover:shadow-xs'
          : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50 hover:shadow-sm'
      }`}
    >
      {/* Top Content: Hex Icon on left, Title + Subtitle + Bullets aligned cleanly on right */}
      <div className="flex items-start gap-2 w-full">
        <div className="relative shrink-0">
          <span
            className={`absolute -top-1 -left-1 z-10 w-4 h-4 2xl:w-4.5 2xl:h-4.5 rounded-full flex items-center justify-center text-[10px] font-extrabold leading-none shadow-xs transition-colors duration-200 ${
              isSelected
                ? 'bg-[#007e3a] text-white ring-2 ring-white'
                : 'bg-white text-[#007e3a] border-[1.5px] border-[#007e3a]'
            }`}
          >
            {block.num}
          </span>
          <block.IconComponent />
        </div>
        <div className="min-w-0 flex-1 text-left">
          <h4 className="text-base 2xl:text-lg font-extrabold text-[#007e3a] leading-tight tracking-tight">
            {block.title}
          </h4>
          <p className="text-xs sm:text-[13px] 2xl:text-sm font-bold text-gray-800 mt-0.5 mb-0.5 leading-tight">
            {block.subtitle}
          </p>
          <div className="space-y-0 text-xs xl:text-[12.5px] 2xl:text-[13px] text-gray-700 leading-tight tracking-tight font-medium">
            {block.bullets.map((line, i) => (
              <p key={i} className="break-words">{line}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Crisp Vector Process Diagram */}
      <div className="flex items-center justify-center sm:justify-start pl-0.5 pt-0.5 w-full">
        <block.DiagramComponent />
      </div>
    </button>
  );
}

const INITIAL_DIAGONAL_MASK =
  'linear-gradient(135deg, rgba(0,0,0,1) -26%, rgba(0,0,0,0) 0%)';
const INITIAL_CORE_BOX_STYLE: React.CSSProperties = {
  opacity: 0,
  maskImage: INITIAL_DIAGONAL_MASK,
  WebkitMaskImage: INITIAL_DIAGONAL_MASK,
};

export default function CDMOTabSection({
  data,
  isPreview = false,
  activeFacilitySlide,
}: {
  data?: BusinessCdmoData;
  isPreview?: boolean;
  activeFacilitySlide?: number;
}) {
  const pathname = usePathname();
  const isEnglish = pathname?.startsWith('/en');
  const basePath = isEnglish ? '/en' : '';
  const [selectedTechId, setSelectedTechId] = useState<string | null>(null);
  const [selectedWhyId, setSelectedWhyId] = useState<string | null>(null);
  const [coreRevealed, setCoreRevealed] = useState(isPreview);
  const [coreRevealDone, setCoreRevealDone] = useState(isPreview);
  const developHeaderRef = useRef<HTMLDivElement>(null);
  const coreBoxRef = useRef<HTMLDivElement>(null);

  // Trigger diagonal top-left -> bottom-right reveal right when "What We Develop" catches at top=136px on desktop
  useEffect(() => {
    if (isPreview) {
      setCoreRevealed(true);
      setCoreRevealDone(true);
      return;
    }

    const checkCorePos = () => {
      const headerEl = developHeaderRef.current;
      const boxEl = coreBoxRef.current;
      if (!headerEl || !boxEl) return;

      const headerRect = headerEl.getBoundingClientRect();
      const boxRect = boxEl.getBoundingClientRect();
      const vh = window.innerHeight;
      const isDesktop = window.innerWidth >= 1024;
      // On desktop, wait until "What We Develop" reaches its sticky catch position (top=136px, +12px tolerance)
      const triggerTop = isDesktop ? 148 : vh * 0.85;
      const checkTop = isDesktop ? headerRect.top : boxRect.top;

      if (!coreRevealed && checkTop <= triggerTop && boxRect.bottom >= 0) {
        setCoreRevealed(true);
      } else if (coreRevealed && headerRect.top > vh + 40) {
        setCoreRevealed(false);
      }
    };

    checkCorePos();
    window.addEventListener('scroll', checkCorePos, { passive: true });
    window.addEventListener('resize', checkCorePos, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkCorePos);
      window.removeEventListener('resize', checkCorePos);
    };
  }, [coreRevealed, isPreview]);

  // Smooth 60fps diagonal 135deg reveal starting from top-left corner over 1.8s
  useEffect(() => {
    const el = coreBoxRef.current;
    if (!el) return;

    if (isPreview) {
      el.style.opacity = '1';
      el.style.maskImage = 'none';
      el.style.webkitMaskImage = 'none';
      return;
    }

    if (!coreRevealed) {
      setCoreRevealDone(false);
      el.style.opacity = '0';
      el.style.maskImage = INITIAL_DIAGONAL_MASK;
      el.style.webkitMaskImage = INITIAL_DIAGONAL_MASK;
      return;
    }

    let rafId = 0;
    const durationMs = 1800;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Gentle sinusoidal ease-in-out for steady, luxurious diagonal sweep
      const eased = -(Math.cos(Math.PI * t) - 1) / 2;

      if (t >= 1) {
        el.style.opacity = '1';
        el.style.maskImage = 'none';
        el.style.webkitMaskImage = 'none';
        setCoreRevealDone(true);
        return;
      }

      const opacity = Math.min(1, eased / 0.12);
      const inner = (-26 + eased * 130).toFixed(2);
      const outer = (eased * 130).toFixed(2);
      const grad = `linear-gradient(135deg, rgba(0,0,0,1) ${inner}%, rgba(0,0,0,0) ${outer}%)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.maskImage = grad;
      el.style.webkitMaskImage = grad;

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [coreRevealed, isPreview]);

  useEffect(() => {
    if (selectedTechId === null && selectedWhyId === null) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (selectedTechId !== null && !target?.closest('[data-multistra-card="true"]')) {
        setSelectedTechId(null);
      }
      if (selectedWhyId !== null && !target?.closest('[data-why-card="true"]')) {
        setSelectedWhyId(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [selectedTechId, selectedWhyId]);

  const mergedLeftBlocks: MultiStraBlock[] = LEFT_TECH_BLOCKS.map((def, idx) => {
    const custom = data?.multiStraBlocks?.[idx];
    if (!custom) return def;
    return {
      ...def,
      title: custom.title ?? def.title,
      subtitle: custom.subtitle ?? def.subtitle,
      bullets: Array.isArray(custom.bullets) ? custom.bullets : def.bullets,
    };
  });

  const mergedRightBlocks: MultiStraBlock[] = RIGHT_TECH_BLOCKS.map((def, idx) => {
    const custom = data?.multiStraBlocks?.[idx + 2];
    if (!custom) return def;
    return {
      ...def,
      title: custom.title ?? def.title,
      subtitle: custom.subtitle ?? def.subtitle,
      bullets: Array.isArray(custom.bullets) ? custom.bullets : def.bullets,
    };
  });

  const mergedApplicationCards = APPLICATION_CARDS.map((def, idx) => {
    const custom = data?.applicationCards?.[idx];
    if (!custom) return { ...def, cardKey: def.title as 'CoMor' | 'MTab' | 'Ensolity' };
    return {
      cardKey: def.title as 'CoMor' | 'MTab' | 'Ensolity',
      title: custom.title ?? def.title,
      items: Array.isArray(custom.items) ? custom.items : def.items,
    };
  });

  const allBlocks = [...mergedLeftBlocks, ...mergedRightBlocks];
  const selectedBlockObj = allBlocks.find((b) => b.id === selectedTechId) || null;
  const activeCardKey: 'CoMor' | 'MTab' | 'Ensolity' | null =
    selectedTechId === 'ensolity-all'
      ? 'Ensolity'
      : selectedBlockObj?.cardKey || null;

  const handleBlockClick = (id: string) => {
    setSelectedTechId((prev) => (prev === id ? null : id));
  };

  const handleCardClick = (cardKey: 'CoMor' | 'MTab' | 'Ensolity') => {
    if (cardKey === 'CoMor') {
      setSelectedTechId((prev) => (prev === 'comor' ? null : 'comor'));
    } else if (cardKey === 'MTab') {
      setSelectedTechId((prev) => (prev === 'mtab' ? null : 'mtab'));
    } else if (cardKey === 'Ensolity') {
      setSelectedTechId((prev) =>
        prev === 'ensolity-all' || prev === 'ensolity-1' || prev === 'ensolity-2'
          ? null
          : 'ensolity-all'
      );
    }
  };

  const isBlockSelected = (block: MultiStraBlock) => {
    if (!selectedTechId) return false;
    if (selectedTechId === 'ensolity-all') return block.cardKey === 'Ensolity';
    return selectedTechId === block.id;
  };

  const mergedTabs: TabItem[] = tabData.map((defTab, idx) => {
    const customTab = data?.tabs?.[idx];
    if (!customTab) return defTab;
    return {
      ...defTab,
      badge: customTab.badge ?? defTab.badge,
      cardTitle: customTab.cardTitle ?? defTab.cardTitle,
      cardDesc: customTab.cardDesc ?? defTab.cardDesc,
      sectionTitle: customTab.sectionTitle ?? defTab.sectionTitle,
      groups: Array.isArray(customTab.groups) && customTab.groups.length > 0 ? customTab.groups : defTab.groups,
    };
  });

  const whatWeDevelopTitle = data?.whatWeDevelopTitle ?? 'What We Develop';
  const whatWeDevelopDesc =
    data?.whatWeDevelopDesc ??
    (isEnglish
      ? 'Based on versatile fluid-bed granulation facilities and extensive manufacturing experience, we provide optimal CDMO solutions tailored to your product characteristics.'
      : '다양한 유동층 과립 설비와 풍부한 생산 경험을 바탕으로 고객의 제품 특성에 맞는 최적의 CDMO 솔루션을 제공합니다.');
  const coreTechHeadline = data?.coreTechHeadline ?? 'CORE Technology: Multi-Stra® (Multi-Structure of Layer Technology)';
  const applicationHeadline = data?.applicationHeadline ?? 'Application in pharmaceutical formulation';
  const whyDasanTitle = data?.whyDasanTitle ?? 'WHY DASAN';
  const whyDasanDesc =
    data?.whyDasanDesc ??
    (isEnglish
      ? 'Your partner completing pharmaceutical value from development to production'
      : '개발부터 생산까지, 의약품의 가치를 완성하는 파트너');
  const whyDasanBtnText = data?.whyDasanBtnText ?? (isEnglish ? 'Business Sales Inquiry' : '비즈니스 영업 문의하기');
  const whyDasanBtnLink = data?.whyDasanBtnLink || `${basePath}/contact/inquiry/sales`;

  return (
    <div className={isPreview ? 'w-full pt-2 pb-0 mt-10 mb-0' : 'w-full pt-2 pb-0 mt-16 sm:mt-20 md:mt-24 mb-0'}>
      <div className={isPreview ? 'w-full max-w-full mx-auto px-0' : 'w-full max-w-full mx-auto px-4 md:px-0'}>
        {/* Section 4 (Dot 4): What We Develop & CORE Technology with downward-only sticky catch (40px below header, balanced 1-page viewport fit) */}
        <CdmoStickyCatch id="cdmo-develop" holdVh={0.78} minTop={136} maxTop={136} downOnly disabled={isPreview}>
        <div ref={developHeaderRef}>
          <CdmoTextReveal immediate={isPreview} y={32} duration={0.85} className="mb-4 text-left">
            <h3 className="text-2xl md:text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-0.5">
              {whatWeDevelopTitle}
            </h3>
            <p className="text-sm md:text-base text-gray-600 font-medium leading-snug break-keep">
              {whatWeDevelopDesc}
            </p>
          </CdmoTextReveal>
        </div>

        {/* CORE Technology : Multi-Stra™ Section (좌측 상단 모서리부터 대각선으로 서서히 등장) */}
        <div
          ref={coreBoxRef}
          style={coreRevealDone ? undefined : INITIAL_CORE_BOX_STYLE}
          className={
            isPreview
              ? 'w-full mx-auto bg-white px-0 py-0 mb-0'
              : 'w-full 2xl:w-[86%] max-w-[1440px] mx-auto bg-white px-0 py-0 mb-0 will-change-[opacity,mask-image]'
          }
        >
          {/* Top Headline */}
          <h4 className="text-lg 2xl:text-xl font-black text-gray-900 tracking-tight mb-3 text-left leading-tight">
            {coreTechHeadline}
          </h4>

          {/* Main 3-Column Layout: Exact 1:1:1 columns & gaps matching bottom CoMor / MTab / Ensolity cards */}
          <div className={isPreview ? 'cdmo-preview-multistra-grid' : 'grid grid-cols-1 lg:grid-cols-3 gap-3 2xl:gap-4 items-stretch'}>
            {/* Left Column (Equal-height 2 stacked cards aligned flush with CoMor below on desktop) */}
            <div className="grid grid-cols-1 lg:grid-rows-2 gap-3.5 lg:gap-5 2xl:gap-5 lg:h-full">
              {mergedLeftBlocks.map((block) => (
                <TechBlockItem
                  key={block.id}
                  block={block}
                  isSelected={isBlockSelected(block)}
                  isDimmed={selectedTechId !== null && !isBlockSelected(block)}
                  onSelect={() => handleBlockClick(block.id)}
                />
              ))}
            </div>

            {/* Center Column: Clockwise Rotating Multi-Stra® Ring - Click to reset selection */}
            <div className="flex items-center justify-center py-0.5 lg:py-0 h-full">
              <button
                type="button"
                onClick={() => setSelectedTechId(null)}
                title={isEnglish ? 'Clear selection (View all)' : '선택 해제 (전체 보기)'}
                aria-label={isEnglish ? 'Clear selection (View all)' : '선택 해제 (전체 보기)'}
                className="multistra-ring relative w-full aspect-square flex items-center justify-center rounded-full cursor-pointer focus:outline-none"
              >
                <motion.svg
                  viewBox="5 5 190 190"
                  className="w-full h-full"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 24, ease: 'linear' }}
                >
                  {/* Top-Right Arrow (Medium Sky Blue) */}
                  <path
                    d="M 106.0 14.2 A 86 86 0 0 1 184.7 85.1 L 191.6 83.9 L 181.0 97.2 L 168.0 88.0 L 174.8 86.8 A 76 76 0 0 0 105.3 24.2 Z"
                    fill="#6fa4dd"
                  />
                  {/* Bottom-Right Arrow (Vibrant Royal Blue) */}
                  <path
                    d="M 106.0 14.2 A 86 86 0 0 1 184.7 85.1 L 191.6 83.9 L 181.0 97.2 L 168.0 88.0 L 174.8 86.8 A 76 76 0 0 0 105.3 24.2 Z"
                    fill="#2b7bd0"
                    transform="rotate(90 100 100)"
                  />
                  {/* Bottom-Left Arrow (Deep Navy Blue) */}
                  <path
                    d="M 106.0 14.2 A 86 86 0 0 1 184.7 85.1 L 191.6 83.9 L 181.0 97.2 L 168.0 88.0 L 174.8 86.8 A 76 76 0 0 0 105.3 24.2 Z"
                    fill="#0c2340"
                    transform="rotate(180 100 100)"
                  />
                  {/* Top-Left Arrow (Pale Ice Blue) */}
                  <path
                    d="M 106.0 14.2 A 86 86 0 0 1 184.7 85.1 L 191.6 83.9 L 181.0 97.2 L 168.0 88.0 L 174.8 86.8 A 76 76 0 0 0 105.3 24.2 Z"
                    fill="#b7d1ed"
                    transform="rotate(270 100 100)"
                  />
                </motion.svg>

                {/* Stationary Center Multi-Stra® Crisp Vector/HTML Typography (dead-centered) */}
                <span className="multistra-ring-label absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-baseline whitespace-nowrap text-xl sm:text-2xl xl:text-3xl font-black text-[#007e3a] tracking-tight leading-none pointer-events-none select-none">
                  Multi-Stra
                  <sup className="text-[0.52em] font-extrabold ml-0.5 -top-[0.42em] relative">®</sup>
                </span>
              </button>
            </div>

            {/* Right Column (Equal-height 2 stacked cards aligned flush with Ensolity below on desktop) */}
            <div className="grid grid-cols-1 lg:grid-rows-2 gap-3.5 lg:gap-5 2xl:gap-5 lg:h-full">
              {mergedRightBlocks.map((block) => (
                <TechBlockItem
                  key={block.id}
                  block={block}
                  isSelected={isBlockSelected(block)}
                  isDimmed={selectedTechId !== null && !isBlockSelected(block)}
                  onSelect={() => handleBlockClick(block.id)}
                />
              ))}
            </div>
          </div>

          {/* Bottom Section: Application in pharmaceutical formulation (3 Green Cards) */}
          <div className="mt-0">
            <div className="py-1.5 lg:py-0 lg:h-5 2xl:h-5 flex items-center justify-center">
              <h5 className="text-center text-sm 2xl:text-[15px] font-extrabold text-gray-900 leading-none tracking-tight">
                {applicationHeadline}
              </h5>
            </div>

            <div className={isPreview ? 'cdmo-preview-app-grid' : 'grid grid-cols-1 md:grid-cols-3 gap-3 2xl:gap-4 items-stretch'}>
              {mergedApplicationCards.map((card, cardIdx) => {
                const isCardSelected = activeCardKey === card.cardKey;
                const isCardDimmed = activeCardKey !== null && !isCardSelected;
                return (
                  <button
                    key={`${card.cardKey}-${cardIdx}`}
                    type="button"
                    data-multistra-card="true"
                    onClick={() => handleCardClick(card.cardKey)}
                    aria-pressed={isCardSelected}
                    className={`flex flex-col h-full rounded-2xl overflow-hidden border text-left transition-all duration-300 cursor-pointer ${
                      isCardSelected
                        ? 'border-slate-400 ring-2 ring-slate-300/60 shadow-lg scale-[1.015] opacity-100'
                        : isCardDimmed
                        ? 'border-slate-200/80 shadow-xs opacity-45 hover:opacity-85 hover:border-slate-300'
                        : 'border-slate-200/90 shadow-sm hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5 opacity-100'
                    }`}
                  >
                    {/* Seamless Integrated Title Header */}
                    <div
                      className={`w-full px-3.5 py-1 border-b border-slate-200/80 transition-colors duration-200 ${
                        isCardSelected ? 'bg-[#f8fafc]' : 'bg-white'
                      }`}
                    >
                      <span className="text-base 2xl:text-lg font-black text-[#007e3a] tracking-tight leading-tight">
                        {card.title}
                      </span>
                    </div>

                    {/* Card Body: White bg + Black text by default -> Green bg + White text when selected */}
                    <div
                      className={`w-full flex-1 px-3.5 py-1.5 flex flex-col justify-center transition-colors duration-300 ${
                        isCardSelected
                          ? 'bg-[#007e3a] text-white'
                          : 'bg-white text-gray-900'
                      }`}
                    >
                      <ul className="space-y-0.5 text-[13px] 2xl:text-sm font-medium leading-tight">
                        {card.items.map((item, idx) => (
                          <li key={idx} className="flex items-center justify-between gap-3">
                            <span className="truncate">{item.name}</span>
                            {item.form && (
                              <span
                                className={`shrink-0 font-semibold transition-colors duration-300 ${
                                  isCardSelected ? 'text-white/95' : 'text-gray-900'
                                }`}
                              >
                                {item.form}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        </CdmoStickyCatch>

        {/* Section 5 (Dot 5): WHY DASAN with downward-only sticky catch (40px below header) */}
        <CdmoStickyCatch
          id="cdmo-why"
          holdVh={0.75}
          minTop={136}
          maxTop={136}
          downOnly
          disabled={isPreview}
          className={isPreview ? 'mt-12' : 'mt-16 sm:mt-20 md:mt-24'}
        >
        <CdmoTextReveal immediate={isPreview} y={32} duration={0.85} className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="text-left">
            <h3 className="text-[32px] md:text-[38px] font-black text-gray-900 tracking-tight mb-2">
              {whyDasanTitle}
            </h3>
            <p className="text-[17px] md:text-[18.5px] text-gray-600 font-medium break-keep">
              {whyDasanDesc}
            </p>
          </div>
          <Link
            href={whyDasanBtnLink.startsWith('http') || whyDasanBtnLink.startsWith('/') ? whyDasanBtnLink : `${basePath}/${whyDasanBtnLink.replace(/^\//, '')}`}
            className="inline-flex items-center gap-2 px-6 sm:px-7 py-2.5 sm:py-3 border border-gray-300 text-gray-900 hover:bg-brand-green hover:text-white hover:border-brand-green text-xs sm:text-sm md:text-[14.5px] font-semibold rounded-full transition-colors duration-300 hover:shadow-green-glow group cursor-pointer shrink-0"
          >
            <span>{whyDasanBtnText}</span>
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </CdmoTextReveal>

        {/* 4 Informational Cards with Click Selection & Hover Effects */}
        <CdmoTextReveal
          immediate={isPreview}
          y={36}
          delay={0.08}
          duration={0.85}
          className={isPreview ? 'cdmo-preview-why-grid' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-4.5 xl:gap-5'}
        >
          {mergedTabs.map((tab) => {
            const Icon = tab.icon;
            const isWhySelected = selectedWhyId === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-why-card="true"
                onClick={() => setSelectedWhyId((prev) => (prev === tab.id ? null : tab.id))}
                aria-pressed={isWhySelected}
                className={`w-full text-left rounded-2xl px-5 py-6 sm:px-6 sm:py-7 xl:px-6 xl:py-7 flex flex-col justify-between border transition-all duration-300 group select-none cursor-pointer ${
                  isWhySelected
                    ? 'bg-[#f8fafc] border-slate-400 ring-2 ring-slate-300/50 shadow-md -translate-y-0.5'
                    : 'bg-white border-slate-200/90 hover:border-slate-400 shadow-2xs hover:shadow-md hover:-translate-y-1'
                }`}
              >
                <div className="w-full">
                  <div className="flex items-center justify-between mb-6">
                    <span
                      className={`inline-block font-black text-[12.5px] sm:text-[13px] px-3.5 py-1 rounded-full tracking-wider uppercase bg-white border transition-colors duration-200 ${
                        isWhySelected
                          ? 'border-slate-400 text-[#007e3a]'
                          : 'border-slate-300 text-gray-900'
                      }`}
                    >
                      {tab.badge}
                    </span>
                    <Icon
                      size={22}
                      strokeWidth={1.75}
                      className={`transition-all duration-300 group-hover:scale-110 ${
                        isWhySelected ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    />
                  </div>
                  <h4 className="text-[16px] sm:text-[17px] lg:text-[15.5px] xl:text-[17px] font-bold tracking-tight leading-snug break-keep text-gray-900 mb-2.5">
                    {tab.cardTitle}
                  </h4>
                  {tab.cardDesc && (
                    <p className="text-[13px] sm:text-[13.5px] lg:text-[13px] xl:text-[13.5px] text-gray-600 leading-[1.65] break-keep font-normal">
                      {tab.cardDesc}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </CdmoTextReveal>
        </CdmoStickyCatch>

        {/* Section 6 (Dot 6): Manufacturing Facility Showcase Card with downward-only sticky catch (40px below header) */}
        <CdmoStickyCatch
          id="cdmo-facility"
          holdVh={0.75}
          minTop={136}
          maxTop={136}
          downOnly
          disabled={isPreview}
          className={isPreview ? 'mt-12 mb-4' : 'mt-16 sm:mt-20 md:mt-24 mb-8'}
        >
          <ManufacturingFacilityCard
            facilityData={data?.facility}
            isPreview={isPreview}
            controlledSlideIndex={activeFacilitySlide}
          />
        </CdmoStickyCatch>
      </div>
    </div>
  );
}
