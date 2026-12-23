'use client';

import React from 'react';
import Image from 'next/image';

interface Props {
  lang?: 'ko' | 'en';
  imageUrl?: string;
  heroTitle?: string;
  heroSubtitle?: string;
}

export default function ScrollEnvironmentImage({ lang = 'ko', imageUrl, heroTitle, heroSubtitle }: Props) {
  const isEn = lang === 'en';

  return (
    <div className="w-full relative mb-8 sm:mb-12 lg:mb-20">
      <div 
        style={{
          width: '100vw',
          marginLeft: 'calc(50% - 50vw)',
        }}
        className="relative min-h-[340px] sm:min-h-[420px] md:min-h-[520px] lg:h-[660px] overflow-hidden bg-slate-900 shadow-sm"
      >
        <Image
          src={imageUrl || "/images/environment_banner.png"}
          alt={isEn ? "Dasan Pharmaceutical's Environmental Management Policy" : "다산제약 환경경영방침"}
          fill
          priority
          className="object-cover object-[center_bottom] sm:object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/40 via-[50%] to-transparent to-[80%] pointer-events-none z-0" />

        <div className="absolute inset-0 z-10 flex items-start justify-start pointer-events-none">
          <div className="w-full px-5 sm:px-10 md:px-12 lg:px-16 xl:px-20 pt-5 sm:pt-8 md:pt-12 lg:pt-14 pb-6 sm:pb-8 pointer-events-auto">
            <div className="max-w-xl lg:max-w-2xl xl:max-w-3xl space-y-2.5 sm:space-y-4 lg:space-y-6 text-left">
              <h3 className="text-[19px] sm:text-2xl md:text-4xl lg:text-[42px] xl:text-[46px] font-black text-white tracking-tight leading-[1.28] sm:leading-[1.25] break-keep drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]">
                {isEn 
                  ? 'Environmental Management for a Sustainable Future of Nature & Humanity' 
                  : (heroTitle || '자연과 인류의 지속 가능한 미래를 위한 환경경영')}
              </h3>

              <p className="text-xs sm:text-sm md:text-lg lg:text-[20px] xl:text-[22px] text-white leading-[1.6] sm:leading-[1.7] lg:leading-[1.75] font-semibold break-keep tracking-[-0.015em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] whitespace-pre-line">
                {isEn ? (
                  <>
                    Dasan Pharmaceutical embraces environmental conservation as a core corporate value across all business operations, creating a clean and safe environment through eco-friendly processes and proactive pollution prevention.
                  </>
                ) : (
                  heroSubtitle || '다산제약은 모든 경영활동에서 환경보전을 기업의 핵심 가치로 삼고, 친환경적 공정과 철저한 환경오염 예방을 통해 깨끗하고 안전한 환경을 만들어갑니다.'
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
