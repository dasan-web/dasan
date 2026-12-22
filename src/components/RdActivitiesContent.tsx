'use client';

import React, { useMemo } from 'react';
import { parseRdActivitiesData } from '@/lib/rdActivities';
import HistoryAccordion from '@/components/HistoryAccordion';

interface RdActivitiesContentProps {
  dbContent?: string | null;
}

export default function RdActivitiesContent({ dbContent }: RdActivitiesContentProps) {
  const data = useMemo(() => parseRdActivitiesData(dbContent), [dbContent]);

  return (
    <div className="w-full space-y-5 md:space-y-6 text-slate-800 font-pretendard">
      {/* ========================================================================= */}
      {/* 1. Hero Headline & Visual Banner */}
      {/* ========================================================================= */}
      <section>
        {(data.platformTitle || data.platformDesc) && (
          <div className="text-left space-y-3 pt-2 mb-5 md:mb-6">
            {data.platformTitle && (
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[38px] font-black text-slate-900 tracking-tight leading-tight break-keep whitespace-pre-line">
                {data.platformTitle}
              </h1>
            )}
            {data.platformDesc && (
              <p className="text-sm sm:text-base md:text-lg text-slate-500 font-normal leading-relaxed w-full break-keep whitespace-pre-line">
                {data.platformDesc}
              </p>
            )}
          </div>
        )}

        <div className="w-full aspect-[21/9] sm:aspect-[21/9] rounded-[24px] sm:rounded-[32px] md:rounded-[36px] overflow-hidden shadow-xl bg-slate-900 border border-gray-100/90 relative group">
          <img
            src={data.heroImage || '/rd_activities_hero.jpg?v=3'}
            alt="다산제약 첨단 DDS 제제 연구소 - 정밀 용액 제제 분석 연구"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. Multi-Stra™ 제제 플랫폼 소개 */}
      {/* ========================================================================= */}
      <section id="core-technologies" className="space-y-4">
        <div className="relative w-full text-slate-800">
          {/* Subtle Decorative Molecular Wave */}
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
            {Array.isArray(data.platformBullets) && data.platformBullets.some((b) => b.trim()) && (
              <ul className="space-y-3 pt-2 text-base sm:text-lg md:text-[20px] text-slate-700 leading-relaxed break-keep">
                {data.platformBullets.map((bullet, idx) => {
                  const trimmed = bullet.trim();
                  if (!trimmed) return null;
                  const segments = trimmed.split(/(\*\*[^*]+\*\*)/g);
                  return (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="mt-[10px] sm:mt-[11px] md:mt-[12px] w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-slate-900 shrink-0" />
                      <span>
                        {segments.map((seg, sIdx) =>
                          seg.startsWith('**') && seg.endsWith('**') ? (
                            <strong key={sIdx} className="font-extrabold text-slate-900">
                              {seg.slice(2, -2)}
                            </strong>
                          ) : (
                            <React.Fragment key={sIdx}>{seg}</React.Fragment>
                          )
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. 성장 연혁 (연구활동 리스트 - Company 연혁 동일 디자인) */}
      {/* ========================================================================= */}
      <section
        id="rd-history"
        className="space-y-5 bg-white pt-12 md:pt-16 pb-6 md:pb-12 px-0 relative overflow-hidden"
      >
        {/* Header (좌측 끝단 정렬) */}
        <div className="text-left mb-5 relative z-10 w-full">
          <h3
            className="text-2xl md:text-3xl lg:text-[34px] font-pretendard font-black text-gray-900 tracking-tight leading-tight animate-fade-in-up"
            style={{ animationDelay: '200ms' }}
          >
            {data.historyTitle || '연구 활동 연혁'}
          </h3>
          {data.historySubtitle && (
            <p
              className="text-gray-600 mt-2.5 text-sm md:text-base leading-relaxed animate-fade-in-up max-w-2xl break-keep"
              style={{ animationDelay: '300ms' }}
            >
              {data.historySubtitle}
            </p>
          )}
        </div>

        {/* Timeline Container with Category Filter (Company-연혁 동일 컴포넌트) */}
        <HistoryAccordion timelineData={data.historyEras} isEn={false} mode="rd" />
      </section>
    </div>
  );
}
