'use client';

import React, { useState } from 'react';
import { 
  FlaskConical, 
  Layers, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  GraduationCap, 
  Atom, 
  Dna,
  Pill
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useMemo } from 'react';
import { parseRdIntroData } from '@/lib/rdIntro';

interface RdIntroContentProps {
  dbContent?: string | null;
}

export default function RdIntroContent({ dbContent }: RdIntroContentProps) {
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [hoveredDivision, setHoveredDivision] = useState<string | null>(null);

  const data = useMemo(() => parseRdIntroData(dbContent), [dbContent]);

  const divisionList = useMemo(() => {
    return (data.divisions || []).map((div) => {
      const isDivA = div.id === 'A';
      return {
        ...div,
        icon: isDivA ? Pill : FlaskConical,
        image: div.image || (isDivA ? '/core_business_api.jpg' : '/rd_synthesis_lab.jpg'),
        imageAlt: isDivA 
          ? '다산제약 제제연구 약물전달시스템 및 제형 설계' 
          : '다산제약 합성연구 유기합성 및 고순도 API 공정 개발',
        badgeColor: isDivA ? 'bg-emerald-600 text-white' : 'bg-teal-700 text-white',
      };
    });
  }, [data.divisions]);

  const displayedDivisions = selectedDivision === 'all'
    ? divisionList
    : divisionList.filter(item => item.id === selectedDivision);

  return (
    <div className="w-full space-y-20 md:space-y-28 text-slate-800 font-pretendard">
      
      {/* ========================================================================= */}
      {/* 1. 그림 1 형식: Hero Vision & Video Banner & 중앙연구소 소개 */}
      {/* ========================================================================= */}
      <section>
        {/* Top Left-aligned Main Headline */}
        <div className="text-left space-y-3 pt-2 mb-5 md:mb-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[38px] font-black text-slate-900 tracking-tight leading-tight whitespace-pre-line">
            {data.heroTitle}
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-slate-500 font-normal leading-relaxed w-full whitespace-pre-line">
            {data.heroSubtitle}
          </p>
        </div>

        {/* Central Rounded Cinematic Banner */}
        <div className="w-full aspect-[21/9] sm:aspect-[21/9] rounded-[24px] sm:rounded-[32px] md:rounded-[36px] overflow-hidden shadow-2xl bg-black border border-gray-100/90 relative group">
          <img 
            className="w-full h-full object-cover"
            src={data.heroImage || '/poster_rd.jpg'}
            alt="DASAN Pharmaceutical R&D CENTER"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* 2-Column Central Research Institute Overview */}
        <div className="flex flex-col lg:flex-row gap-5 lg:gap-8 mt-10 md:mt-12 pt-4 items-start w-full">
          {/* Left Title Column - One single line (whitespace-nowrap) without fixed width limit to prevent overlap */}
          <div className="shrink-0">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight break-keep sm:whitespace-nowrap">
              {data.centerTitle}
            </h2>
          </div>

          {/* Right Description Column with Green Vertical Divider */}
          <div className="flex-1 min-w-0 w-full border-l-[3px] border-brand-green pl-5 lg:pl-8 space-y-4 text-sm sm:text-base md:text-[16.5px] text-slate-700 leading-relaxed font-normal break-keep">
            {/* Central Research Institute Highlight Statements */}
            {Array.isArray(data.centerHighlights) && data.centerHighlights.some((line) => line.trim()) && (
              <div className="space-y-4">
                {data.centerHighlights.map((paragraph, idx) => {
                  const trimmed = paragraph.trim();
                  if (!trimmed) return null;
                  const segments = trimmed.split(/(\*\*[^*]+\*\*)/g);
                  return (
                    <p key={idx} className="whitespace-pre-line">
                      {segments.map((seg, sIdx) =>
                        seg.startsWith('**') && seg.endsWith('**') ? (
                          <strong key={sIdx} className="font-extrabold text-slate-900">
                            {seg.slice(2, -2)}
                          </strong>
                        ) : (
                          <React.Fragment key={sIdx}>{seg}</React.Fragment>
                        )
                      )}
                    </p>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>


      {/* ========================================================================= */}
      {/* 2. 함께 만드는 혁신 (R&D Synergy) */}
      {/* ========================================================================= */}
      <section id="rd-synergy" className="space-y-6">
        <div className="relative w-full text-slate-800 py-1 sm:py-2">
          {/* Subtle Decorative Molecular Wave (neutral light gray) */}
          <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-20 pointer-events-none overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 300 300" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="150" cy="150" r="100" stroke="rgba(203,213,225,0.6)" strokeWidth="1.5" strokeDasharray="6 6" />
              <circle cx="150" cy="150" r="60" stroke="rgba(203,213,225,0.7)" strokeWidth="1.5" />
              <circle cx="210" cy="150" r="7" fill="rgba(203,213,225,0.8)" />
              <circle cx="90" cy="150" r="7" fill="rgba(203,213,225,0.8)" />
              <circle cx="150" cy="90" r="7" fill="rgba(203,213,225,0.8)" />
              <circle cx="150" cy="210" r="7" fill="rgba(203,213,225,0.8)" />
            </svg>
          </div>

          <div className="relative z-10 space-y-4 sm:space-y-5 w-full">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
              {data.synergySectionTitle}
            </h3>

            <p className="text-xs sm:text-sm md:text-base text-slate-600 font-normal leading-relaxed break-keep max-w-4xl whitespace-pre-line">
              {data.synergySectionDesc}
            </p>
          </div>
        </div>

        {/* Division Cards Stack with AnimatePresence */}
        <div className="space-y-6 pt-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDivision}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              {displayedDivisions.map((item, index) => {
                const Icon = item.icon;
                const isHovered = hoveredDivision === item.id;
                const isEven = index % 2 === 1;

                return (
                  <div 
                    key={item.id}
                    onMouseEnter={() => setHoveredDivision(item.id)}
                    onMouseLeave={() => setHoveredDivision(null)}
                    className={`group relative p-6 sm:p-8 rounded-[28px] sm:rounded-[32px] border transition-all duration-500 bg-white ${
                      isHovered 
                        ? 'border-gray-400 shadow-xl -translate-y-1' 
                        : 'border-slate-200/80 shadow-sm hover:border-gray-400'
                    }`}
                  >
                    <div className={`grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center ${isEven ? 'lg:flex-row-reverse' : ''}`}>
                      
                      {/* Photo Column (5 cols) */}
                      <div className={`lg:col-span-5 relative aspect-[16/10] sm:aspect-[16/10] rounded-[20px] sm:rounded-[24px] overflow-hidden bg-slate-100 border border-gray-100 shadow-sm ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                        <img 
                          src={item.image} 
                          alt={item.imageAlt} 
                          className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
                      </div>

                      {/* Text Description Column (7 cols) */}
                      <div className={`lg:col-span-7 space-y-4 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                        
                        {/* Header with Division Icon */}
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-all duration-300 ${
                              isHovered
                                ? 'bg-brand-green text-white border-brand-green -translate-y-0.5 scale-105'
                                : 'bg-white text-brand-green border-slate-200'
                            }`}
                          >
                            <Icon className="w-5 h-5 sm:w-5.5 sm:h-5.5 stroke-[1.8]" />
                          </div>
                          <div>
                            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                              {item.name}
                            </h3>
                          </div>
                        </div>

                        {/* Description Paragraphs */}
                        {(() => {
                          const hasSubFields = Array.isArray(item.subFields) && item.subFields.length > 0;
                          const paragraphs = [item.leadDesc, item.detailDesc]
                            .filter(Boolean)
                            .flatMap((block) => block.split(/\n\s*\n/))
                            .map((p) => p.trim())
                            .filter(Boolean);

                          const renderFormattedText = (text: string) =>
                            text.split(/(\*\*[^*]+\*\*)/g).map((seg, sIdx) =>
                              seg.startsWith('**') && seg.endsWith('**') ? (
                                <strong key={sIdx} className="font-extrabold text-slate-900">
                                  {seg.slice(2, -2)}
                                </strong>
                              ) : (
                                <React.Fragment key={sIdx}>{seg}</React.Fragment>
                              )
                            );

                          return (
                            <>
                              <div
                                className={
                                  hasSubFields
                                    ? 'text-xs sm:text-sm text-slate-600 leading-relaxed font-normal space-y-2 break-keep'
                                    : 'text-sm sm:text-[15.5px] text-slate-700 leading-[1.8] font-normal space-y-3.5 break-keep'
                                }
                              >
                                {paragraphs.map((para, pIdx) => (
                                  <p key={pIdx} className="whitespace-pre-line">
                                    {renderFormattedText(para)}
                                  </p>
                                ))}
                              </div>

                              {/* 4 Detailed Sub-Fields (hidden when empty) */}
                              {hasSubFields && (
                                <div className="pt-3 border-t border-slate-100">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                                    {item.subFields.map((field, fIdx) => {
                                      const formattedTitle = field.title.replace(/^0([1-9]\.)/, '$1');
                                      return (
                                        <div key={fIdx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                                          <span className="font-bold text-brand-green block">{formattedTitle}</span>
                                          <p className="text-[11.5px] text-slate-600 leading-relaxed">{field.desc}</p>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>

                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

    </div>
  );
}
