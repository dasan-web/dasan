'use client';

import React, { useState, useId, useMemo } from 'react';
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

import { parseRdIntroData } from '@/lib/rdIntro';

interface RdIntroContentProps {
  dbContent?: string | null;
}

function SplitPillIcon({ isSplit }: { isSplit: boolean }) {
  const snapTransition = {
    type: 'spring' as const,
    stiffness: 520,
    damping: 18,
    mass: 0.7,
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5 sm:w-5.5 sm:h-5.5 overflow-visible"
      aria-hidden="true"
    >
      <g transform="rotate(-45 12 12)">
        {/* Left (bottom-left) capsule half */}
        <motion.g
          initial={false}
          animate={
            isSplit
              ? { x: -3.3, y: 0.6, rotate: -14 }
              : { x: 0, y: 0, rotate: 0 }
          }
          transition={snapTransition}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          <path d="M 12 7.5 H 7.5 A 4.5 4.5 0 0 0 7.5 16.5 H 12 Z" />
        </motion.g>

        {/* Right (top-right) capsule half */}
        <motion.g
          initial={false}
          animate={
            isSplit
              ? { x: 3.3, y: -0.6, rotate: 14 }
              : { x: 0, y: 0, rotate: 0 }
          }
          transition={snapTransition}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          <path d="M 12 7.5 H 16.5 A 4.5 4.5 0 0 1 16.5 16.5 H 12 Z" />
        </motion.g>

        {/* Subtle micro-granules popping out from the split seam */}
        <motion.circle
          cx={12}
          cy={12}
          r={0.9}
          fill="currentColor"
          stroke="none"
          initial={false}
          animate={
            isSplit
              ? { opacity: 1, scale: 1, x: -0.3, y: -2.4 }
              : { opacity: 0, scale: 0, x: 0, y: 0 }
          }
          transition={{ ...snapTransition, delay: isSplit ? 0.05 : 0 }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
        <motion.circle
          cx={12}
          cy={12}
          r={0.75}
          fill="currentColor"
          stroke="none"
          initial={false}
          animate={
            isSplit
              ? { opacity: 0.9, scale: 1, x: 0.6, y: 0.2 }
              : { opacity: 0, scale: 0, x: 0, y: 0 }
          }
          transition={{ ...snapTransition, delay: isSplit ? 0.08 : 0 }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
        <motion.circle
          cx={12}
          cy={12}
          r={0.8}
          fill="currentColor"
          stroke="none"
          initial={false}
          animate={
            isSplit
              ? { opacity: 0.95, scale: 1, x: -0.4, y: 2.6 }
              : { opacity: 0, scale: 0, x: 0, y: 0 }
          }
          transition={{ ...snapTransition, delay: isSplit ? 0.06 : 0 }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      </g>
    </svg>
  );
}

function OverflowFlaskIcon({ isOverflowing }: { isOverflowing: boolean }) {
  const clipId = useId();
  const flaskBodyPath =
    'M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2';

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5 sm:w-5.5 sm:h-5.5 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={`${flaskBodyPath} Z`} />
        </clipPath>
      </defs>

      {/* Liquid inside the flask (half-full at rest -> surges to the brim on hover) */}
      <g clipPath={`url(#${clipId})`}>
        <motion.g
          initial={false}
          animate={
            isOverflowing
              ? { y: -13.2 }
              : { y: 0 }
          }
          transition={{
            type: 'spring',
            stiffness: 170,
            damping: 16,
            mass: 0.9,
          }}
        >
          <motion.path
            d="M 0 14.8 Q 3 13.6 6 14.8 T 12 14.8 T 18 14.8 T 24 14.8 T 30 14.8 L 30 38 L 0 38 Z"
            fill="currentColor"
            fillOpacity={0.38}
            stroke="none"
            animate={
              isOverflowing
                ? { x: [0, -6, 0] }
                : { x: [0, -2.5, 0] }
            }
            transition={{
              duration: isOverflowing ? 0.9 : 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          {/* Crisp top liquid meniscus line */}
          <motion.path
            d="M 0 14.8 Q 3 13.6 6 14.8 T 12 14.8 T 18 14.8 T 24 14.8 T 30 14.8"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.35}
            strokeOpacity={0.85}
            animate={
              isOverflowing
                ? { x: [0, -6, 0] }
                : { x: [0, -2.5, 0] }
            }
            transition={{
              duration: isOverflowing ? 0.9 : 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </motion.g>

        {/* Internal rising bubbles inside liquid */}
        <motion.circle
          cx={10.2}
          cy={18.5}
          r={0.85}
          fill="currentColor"
          stroke="none"
          initial={false}
          animate={
            isOverflowing
              ? { y: [0, -11], opacity: [0, 0.9, 0] }
              : { y: [0, -2.5], opacity: [0.25, 0.6, 0.25] }
          }
          transition={{
            duration: isOverflowing ? 0.75 : 2.6,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
        <motion.circle
          cx={14.1}
          cy={19.3}
          r={0.7}
          fill="currentColor"
          stroke="none"
          initial={false}
          animate={
            isOverflowing
              ? { y: [0, -12.5], opacity: [0, 0.85, 0] }
              : { y: [0, -2], opacity: [0.2, 0.55, 0.2] }
          }
          transition={{
            duration: isOverflowing ? 0.85 : 3.1,
            delay: isOverflowing ? 0.2 : 0.6,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      </g>

      {/* Overflowing foam crest & spilling streams over the flask rim on hover */}
      <motion.g
        initial={false}
        animate={isOverflowing ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.18, delay: isOverflowing ? 0.12 : 0 }}
      >
        {/* Bubbling foam crest swelling over rim */}
        <motion.circle
          cx={12}
          cy={1.1}
          r={1.7}
          fill="currentColor"
          fillOpacity={0.9}
          stroke="none"
          initial={false}
          animate={
            isOverflowing
              ? { scale: [0.85, 1.12, 0.92] }
              : { scale: 0 }
          }
          transition={{
            duration: 0.7,
            repeat: isOverflowing ? Infinity : 0,
            ease: 'easeInOut',
          }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
        <motion.circle
          cx={9.7}
          cy={1.7}
          r={1.25}
          fill="currentColor"
          fillOpacity={0.85}
          stroke="none"
          initial={false}
          animate={
            isOverflowing
              ? { scale: [0.8, 1.08, 0.85] }
              : { scale: 0 }
          }
          transition={{
            duration: 0.65,
            delay: 0.1,
            repeat: isOverflowing ? Infinity : 0,
            ease: 'easeInOut',
          }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
        <motion.circle
          cx={14.3}
          cy={1.6}
          r={1.3}
          fill="currentColor"
          fillOpacity={0.85}
          stroke="none"
          initial={false}
          animate={
            isOverflowing
              ? { scale: [0.82, 1.1, 0.86] }
              : { scale: 0 }
          }
          transition={{
            duration: 0.75,
            delay: 0.15,
            repeat: isOverflowing ? Infinity : 0,
            ease: 'easeInOut',
          }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />

        {/* Left spilling overflow stream */}
        <motion.path
          d="M 9.1 2.2 C 7.2 2.4, 6.9 4.5, 6.9 7.2"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.65}
          initial={false}
          animate={
            isOverflowing
              ? { pathLength: 1, opacity: 0.95 }
              : { pathLength: 0, opacity: 0 }
          }
          transition={{ duration: 0.28, delay: isOverflowing ? 0.14 : 0, ease: 'easeOut' }}
        />

        {/* Right spilling overflow stream */}
        <motion.path
          d="M 14.9 2.2 C 16.9 2.4, 17.2 4.3, 17.2 6.6"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.65}
          initial={false}
          animate={
            isOverflowing
              ? { pathLength: 1, opacity: 0.95 }
              : { pathLength: 0, opacity: 0 }
          }
          transition={{ duration: 0.3, delay: isOverflowing ? 0.18 : 0, ease: 'easeOut' }}
        />

        {/* Falling overflow droplets on left & right */}
        <motion.circle
          cx={6.9}
          cy={8.6}
          r={0.95}
          fill="currentColor"
          stroke="none"
          initial={false}
          animate={
            isOverflowing
              ? { y: [0, 6.5], opacity: [0, 1, 0], scale: [0.7, 1, 0.6] }
              : { y: 0, opacity: 0, scale: 0 }
          }
          transition={{
            duration: 0.8,
            delay: 0.25,
            repeat: isOverflowing ? Infinity : 0,
            ease: 'easeIn',
          }}
        />
        <motion.circle
          cx={17.2}
          cy={8.0}
          r={0.9}
          fill="currentColor"
          stroke="none"
          initial={false}
          animate={
            isOverflowing
              ? { y: [0, 7.2], opacity: [0, 1, 0], scale: [0.7, 1, 0.6] }
              : { y: 0, opacity: 0, scale: 0 }
          }
          transition={{
            duration: 0.85,
            delay: 0.45,
            repeat: isOverflowing ? Infinity : 0,
            ease: 'easeIn',
          }}
        />

        {/* Tiny fizz bubbles popping upward above rim */}
        <motion.circle
          cx={11.1}
          cy={-0.6}
          r={0.75}
          fill="currentColor"
          stroke="none"
          initial={false}
          animate={
            isOverflowing
              ? { y: [1.5, -3.5], opacity: [0, 0.95, 0], scale: [0.5, 1, 0.4] }
              : { y: 0, opacity: 0, scale: 0 }
          }
          transition={{
            duration: 0.75,
            delay: 0.18,
            repeat: isOverflowing ? Infinity : 0,
            ease: 'easeOut',
          }}
        />
        <motion.circle
          cx={13.5}
          cy={-0.8}
          r={0.65}
          fill="currentColor"
          stroke="none"
          initial={false}
          animate={
            isOverflowing
              ? { y: [1.5, -4], opacity: [0, 0.9, 0], scale: [0.5, 1, 0.4] }
              : { y: 0, opacity: 0, scale: 0 }
          }
          transition={{
            duration: 0.85,
            delay: 0.4,
            repeat: isOverflowing ? Infinity : 0,
            ease: 'easeOut',
          }}
        />
      </motion.g>

      {/* Flask glass outline & rim */}
      <path d={flaskBodyPath} />
      <path d="M8.5 2h7" />
    </svg>
  );
}

export default function RdIntroContent({ dbContent }: RdIntroContentProps) {
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [hoveredDivision, setHoveredDivision] = useState<string | null>(null);
  const [pillSplit, setPillSplit] = useState(false);
  const [flaskOverflow, setFlaskOverflow] = useState(false);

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
                            onMouseEnter={
                              item.id === 'A'
                                ? () => setPillSplit(true)
                                : () => setFlaskOverflow(true)
                            }
                            onMouseLeave={
                              item.id === 'A'
                                ? () => setPillSplit(false)
                                : () => setFlaskOverflow(false)
                            }
                            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-all duration-300 cursor-pointer ${
                              isHovered
                                ? 'bg-brand-green text-white border-brand-green -translate-y-0.5 scale-105'
                                : 'bg-white text-brand-green border-slate-200'
                            }`}
                          >
                            {item.id === 'A' ? (
                              <SplitPillIcon isSplit={pillSplit} />
                            ) : (
                              <OverflowFlaskIcon isOverflowing={flaskOverflow} />
                            )}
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
