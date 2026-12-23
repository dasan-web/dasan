'use client';

import React, { useState, useEffect } from 'react';
import { 
  FlaskConical, 
  ClipboardCheck, 
  RefreshCw, 
  ShieldCheck, 
  Factory, 
  ArrowRight, 
  ArrowDown 
} from 'lucide-react';
import ScrollVideo from '@/components/ScrollVideo';
import CDMOTabSection from '@/components/CDMOTabSection';
import StrategicGlobalExpansion from '@/components/StrategicGlobalExpansion';
import CdmoTextReveal from '@/components/CdmoTextReveal';
import CdmoScrollNav from '@/components/CdmoScrollNav';
import CdmoStickyCatch from '@/components/CdmoStickyCatch';
import { parseBusinessCdmoData } from '@/lib/businessCdmo';

interface CdmoContentProps {
  dbContent?: string | null;
  isPreview?: boolean;
  activeFacilitySlide?: number;
}

export default function CdmoContent({ dbContent, isPreview = false, activeFacilitySlide }: CdmoContentProps) {
  const data = parseBusinessCdmoData(dbContent);
  const [selectedStepIdx, setSelectedStepIdx] = useState<number | null>(null);
  const [isVideoExpanded, setIsVideoExpanded] = useState(false);

  useEffect(() => {
    if (selectedStepIdx === null) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-process-step-card="true"]')) {
        setSelectedStepIdx(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [selectedStepIdx]);

  const stepIcons = [
    FlaskConical,
    ClipboardCheck,
    RefreshCw,
    ShieldCheck,
    Factory
  ];

  return (
    <>
      <div id={isPreview ? undefined : 'cdmo-intro'} className={isPreview ? 'mb-8 mt-2' : 'mb-16 sm:mb-20'}>
        <ScrollVideo
          src="/CDMO_219.mp4?v=clean"
          poster="/poster_cdmo.jpg?v=clean"
          isPreview={isPreview}
          stickyExpand={!isPreview}
          heroTitle={isPreview ? undefined : 'CDMO'}
          onExpandChange={setIsVideoExpanded}
        />
      </div>
      
      <div className={isPreview ? 'w-full' : 'w-full px-2 sm:px-4 md:px-6 lg:px-8 max-w-[1800px] mx-auto'}>
      {/* Strategic Global Expansion Section (그림 2 & 그림 3 국가별 애니메이션 맵) */}
      <StrategicGlobalExpansion
        videoExpanded={isPreview ? true : isVideoExpanded}
        isPreview={isPreview}
        title={data.globalTitle}
        subtitle={data.globalDesc}
      />

      <div
        style={{ overflowAnchor: 'none' }}
        className={isPreview ? 'mt-10 w-full max-w-full mx-auto px-2 pb-8' : 'mt-24 w-full max-w-full mx-auto px-4 md:px-0 pb-20'}
      >
        {/* Section 3 (Dot 3): One-stop CDMO Solution & CDMO PROCESS with downward-only sticky catch (40px below header) */}
        <CdmoStickyCatch id="cdmo-solution" holdVh={0.75} minTop={136} maxTop={136} downOnly disabled={isPreview}>
        {/* Header Section */}
        <CdmoTextReveal immediate={isPreview} y={38} duration={0.9} className={isPreview ? 'flex flex-col space-y-4 mb-10' : 'flex flex-col space-y-6 mb-16 sm:mb-20'}>
          <h2 className={`${isPreview ? 'text-[32px] md:text-[40px]' : 'text-[clamp(19px,6.1vw,34px)] sm:text-[42px] md:text-[48px] whitespace-nowrap'} font-black text-[#111] leading-[1.25] tracking-tight`}>
            {data.title}
          </h2>
          <div className="text-gray-600 leading-[1.85] text-[17px] md:text-[18.5px] w-full">
            <p className="break-keep font-medium text-[#555] whitespace-pre-line">
              {[data.desc1, (data.desc2 || '').replace('개발하는 등,', '개발하는 등')].filter(Boolean).join('\n')}
            </p>
          </div>
        </CdmoTextReveal>

        {/* Quality / Process Title */}
        <CdmoTextReveal immediate={isPreview} y={32} duration={0.8} className="mb-7">
          <h3 className="text-[28px] md:text-[32px] font-black text-gray-900 tracking-tight">
            {data.processTitle}
          </h3>
        </CdmoTextReveal>

        {/* Process Flow (5 Steps) with Arrow Connectors */}
        <CdmoTextReveal
          immediate={isPreview}
          y={36}
          delay={0.1}
          duration={0.85}
          className={
            isPreview
              ? 'cdmo-preview-steps'
              : 'flex flex-col lg:flex-row items-center lg:items-stretch justify-between gap-3 pt-2'
          }
        >
          {data.steps.map((stepItem, idx) => {
            const getIcon = () => {
              if (stepItem.title.includes('개발')) return FlaskConical;
              if (stepItem.title.includes('임상')) return ClipboardCheck;
              if (stepItem.title.includes('기술이전')) return RefreshCw;
              if (stepItem.title.includes('품질')) return ShieldCheck;
              if (stepItem.title.includes('생산')) return Factory;
              return stepIcons[idx] || FlaskConical;
            };
            const Icon = getIcon();
            const isLast = idx === data.steps.length - 1;
            const rawTitle = stepItem.title || '';
            const formattedTitle = rawTitle.includes('임상시험을 위한 자료 작성과')
              ? rawTitle.replace(/\n/g, ' ').replace(/\s+/g, ' ')
              : rawTitle;

            const isStepSelected = selectedStepIdx === idx;
            return (
              <React.Fragment key={idx}>
                {/* Step Card */}
                <button
                  type="button"
                  data-process-step-card="true"
                  onClick={() => setSelectedStepIdx((prev) => (prev === idx ? null : idx))}
                  aria-pressed={isStepSelected}
                  className={`flex-1 w-full text-left border rounded-2xl ${
                    isPreview ? 'p-4' : 'p-4 sm:p-5 lg:px-2.5 lg:py-5 xl:px-4 xl:py-6'
                  } flex flex-col justify-between transition-all duration-300 group cursor-pointer select-none ${
                    isStepSelected
                      ? 'bg-[#f8fafc] border-slate-400 ring-2 ring-slate-300/50 shadow-md -translate-y-0.5'
                      : 'bg-white border-slate-200/90 hover:border-slate-400 hover:-translate-y-1 hover:shadow-md'
                  }`}
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between w-full mb-4">
                      <span
                        className={`inline-block text-[12px] sm:text-[12.5px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full bg-white border transition-colors duration-200 ${
                          isStepSelected
                            ? 'border-slate-400 text-[#007e3a]'
                            : 'border-slate-300 text-gray-900'
                        }`}
                      >
                        {stepItem.step || `STEP 0${idx + 1}`}
                      </span>
                      <Icon 
                        size={24} 
                        strokeWidth={1.5} 
                        className={`transition-all duration-300 group-hover:scale-110 ${
                          isStepSelected ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      />
                    </div>
                    <h4
                      className={
                        isPreview
                          ? 'text-[15px] font-bold text-gray-900 mb-2 tracking-tight leading-snug'
                          : 'text-[17px] sm:text-[18px] lg:text-[13px] xl:text-[14.5px] 2xl:text-[17px] font-bold text-gray-900 mb-2.5 tracking-tight lg:tracking-tighter xl:tracking-tight leading-snug'
                      }
                    >
                      {formattedTitle.split('\n').map((line, lineIdx) => (
                        <span key={lineIdx} className={isPreview ? 'block break-keep' : 'block break-keep lg:whitespace-nowrap'}>
                          {line}
                        </span>
                      ))}
                    </h4>
                    <p
                      className={
                        isPreview
                          ? 'text-[13px] text-gray-600 leading-[1.6] break-keep font-normal whitespace-pre-line'
                          : 'text-[13.5px] sm:text-[14px] lg:text-[12.5px] xl:text-[13.5px] 2xl:text-[14px] text-gray-600 leading-[1.65] break-keep font-normal whitespace-pre-line'
                      }
                    >
                      {stepItem.desc}
                    </p>
                  </div>
                </button>

                {/* Arrow to Next Step */}
                {!isLast && (
                  <div className={isPreview ? 'flex items-center justify-center p-0.5 shrink-0' : 'flex items-center justify-center py-1 lg:py-0 px-0.5 shrink-0'}>
                    <div
                      className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-200 hover:scale-110 ${
                        isStepSelected
                          ? 'bg-[#7f8c8d] text-white border-[#7f8c8d]'
                          : 'bg-white text-[#7f8c8d] border-slate-300'
                      }`}
                    >
                      <ArrowRight
                        size={17}
                        strokeWidth={2.5}
                        className={isPreview ? 'cdmo-preview-arrow-right' : 'hidden lg:block'}
                      />
                      <ArrowDown
                        size={17}
                        strokeWidth={2.5}
                        className={isPreview ? 'cdmo-preview-arrow-down' : 'block lg:hidden'}
                      />
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </CdmoTextReveal>
        </CdmoStickyCatch>

        {/* Interactive WHY DASAN & Detailed Tab Section */}
        <CDMOTabSection data={data} isPreview={isPreview} activeFacilitySlide={activeFacilitySlide} />
      </div>
      </div>

      {/* Right-side floating dot section navigator (matching main home page ScrollNav) */}
      {!isPreview && <CdmoScrollNav />}
    </>
  );
}
