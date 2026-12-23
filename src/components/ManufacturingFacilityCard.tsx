'use client';

import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, Pause, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CdmoFacilityData,
  CdmoFacilitySlide,
  DEFAULT_FACILITY_DATA,
  DEFAULT_FACILITY_SLIDES,
} from '@/lib/businessCdmo';

/** Razor-sharp vector SVG diagram of Fluid Bed Processor (INPUT -> COATING -> OUTPUT + Dual Coating Liquid) */
function FluidBedProcessDiagram() {
  return (
    <svg
      viewBox="0 0 228 156"
      className="w-[185px] sm:w-[210px] lg:w-[220px] h-auto shrink-0 select-none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Fluid Bed Processor Coating Diagram: Input, Coating Liquid Top and Bottom, Output"
    >
      <defs>
        <linearGradient id="fbInputGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#eff8e8" />
          <stop offset="100%" stopColor="#d9efc8" />
        </linearGradient>
        <linearGradient id="fbFunnelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#25993b" />
          <stop offset="48%" stopColor="#4cc45a" />
          <stop offset="100%" stopColor="#1e8433" />
        </linearGradient>
        <linearGradient id="fbOutputCylGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1f8a36" />
          <stop offset="50%" stopColor="#46bf55" />
          <stop offset="100%" stopColor="#1b7c2f" />
        </linearGradient>
        <linearGradient id="fbOutputLidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#a9e682" />
          <stop offset="100%" stopColor="#6ed058" />
        </linearGradient>
        <linearGradient id="fbOrangeArrow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#ea8a0c" />
        </linearGradient>
      </defs>

      {/* Top INPUT Box */}
      <rect
        x="22"
        y="4"
        width="84"
        height="21"
        rx="2"
        fill="url(#fbInputGrad)"
        stroke="#b4d89e"
        strokeWidth="1.1"
      />
      <text
        x="64"
        y="18.5"
        textAnchor="middle"
        fill="#1f2937"
        fontSize="10.5"
        fontWeight="700"
        letterSpacing="0.4"
      >
        INPUT
      </text>

      {/* Downward Light-Green Arrow (INPUT -> Funnel) */}
      <path d="M 59 25 H 69 V 33 H 74 L 64 41 L 54 33 H 59 Z" fill="#c7e8b0" />

      {/* Main Green Fluid Bed Processor Funnel (Trapezoid) */}
      <path
        d="M 14 40 H 114 L 101 102 C 100 105 97 107 93 107 H 35 C 31 107 28 105 27 102 Z"
        fill="url(#fbFunnelGrad)"
      />
      <line x1="15" y1="41" x2="113" y2="41" stroke="#8de08f" strokeWidth="1.2" opacity="0.8" />

      {/* Funnel Header Label */}
      <text
        x="64"
        y="55"
        textAnchor="middle"
        fill="#0f2916"
        fontSize="8.8"
        fontWeight="800"
        letterSpacing="0.2"
      >
        FLUID BED
      </text>
      <text
        x="64"
        y="65"
        textAnchor="middle"
        fill="#14361d"
        fontSize="8.5"
        fontWeight="700"
      >
        processor
      </text>

      {/* Circular Fluidizing Arrows around COATING */}
      <g fill="none" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" opacity="0.92">
        <path d="M 45 96 A 19 15 0 0 1 48 73" />
        <path d="M 43 72 L 50 72.5 L 47.5 78.5" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M 83 74 A 19 15 0 0 1 80 97" />
        <path d="M 85 98 L 78 97.5 L 80.5 91.5" strokeWidth="1.9" strokeLinejoin="round" />
      </g>

      {/* Center COATING Text */}
      <text
        x="64"
        y="88.5"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="9.5"
        fontWeight="800"
        letterSpacing="0.3"
      >
        COATING
      </text>

      {/* Right Top Coating Liquid Feed */}
      <text
        x="182"
        y="37"
        textAnchor="middle"
        fill="#1f2937"
        fontSize="9.5"
        fontWeight="700"
      >
        Coating Liquid
      </text>
      <path
        d="M 182 43 V 57 H 122"
        fill="none"
        stroke="#ea8c1e"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="116,57 124.5,52.5 124.5,61.5" fill="#ea8c1e" />

      {/* Right Bottom Coating Liquid Feed */}
      <path
        d="M 182 103 V 88 H 116"
        fill="none"
        stroke="#ea8c1e"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="110,88 118.5,83.5 118.5,92.5" fill="#ea8c1e" />
      <text
        x="182"
        y="115"
        textAnchor="middle"
        fill="#1f2937"
        fontSize="9.5"
        fontWeight="700"
      >
        Coating Liquid
      </text>

      {/* Bottom Orange Downward Arrow (Funnel -> OUTPUT) */}
      <path
        d="M 54 107 H 74 V 117 H 82 L 64 128 L 46 117 H 54 Z"
        fill="url(#fbOrangeArrow)"
      />

      {/* Bottom 3D OUTPUT Cylinder */}
      <path
        d="M 20 129 V 146 C 20 151 39.7 154.5 64 154.5 C 88.3 154.5 108 151 108 146 V 129 Z"
        fill="url(#fbOutputCylGrad)"
      />
      <ellipse cx="64" cy="129" rx="44" ry="7" fill="url(#fbOutputLidGrad)" />
      <path
        d="M 55 116 H 73 V 118 H 80 L 64 128 L 48 118 H 55 Z"
        fill="url(#fbOrangeArrow)"
      />
      <text
        x="64"
        y="146.5"
        textAnchor="middle"
        fill="#0f2916"
        fontSize="9.8"
        fontWeight="800"
        letterSpacing="0.4"
      >
        OUTPUT
      </text>
    </svg>
  );
}

function renderMultiline(value: string) {
  const lines = (value || '').split('\n');
  if (lines.length <= 1) return value;
  return (
    <>
      <div>{lines[0]}</div>
      {lines.slice(1).map((line, i) => (
        <div key={i} className="text-[12px] sm:text-[13px] font-bold leading-snug mt-0.5">
          {line}
        </div>
      ))}
    </>
  );
}

export default function ManufacturingFacilityCard({
  facilityData,
  isPreview = false,
  controlledSlideIndex,
}: {
  facilityData?: CdmoFacilityData;
  isPreview?: boolean;
  controlledSlideIndex?: number;
} = {}) {
  const [currentSlide, setCurrentSlide] = useState(controlledSlideIndex ?? 0);
  const [isPlaying, setIsPlaying] = useState(!isPreview);
  const [isHovered, setIsHovered] = useState(false);
  const [progressKey, setProgressKey] = useState(0);

  useEffect(() => {
    if (typeof controlledSlideIndex === 'number') {
      setCurrentSlide(controlledSlideIndex);
      setProgressKey((prev) => prev + 1);
    }
  }, [controlledSlideIndex]);

  const resolvedFacility = facilityData || DEFAULT_FACILITY_DATA;
  const resolvedSlides: CdmoFacilitySlide[] =
    Array.isArray(resolvedFacility.slides) && resolvedFacility.slides.length > 0
      ? resolvedFacility.slides
      : DEFAULT_FACILITY_SLIDES;

  const safeIndex = currentSlide < resolvedSlides.length ? currentSlide : 0;
  const slide = resolvedSlides[safeIndex] || resolvedSlides[0];
  const hasPhoto = Boolean(slide.image);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setProgressKey((prev) => prev + 1);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % resolvedSlides.length);
    setProgressKey((prev) => prev + 1);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + resolvedSlides.length) % resolvedSlides.length);
    setProgressKey((prev) => prev + 1);
  };

  return (
    <section className="w-full">
      {/* Section Header */}
      <div className="mb-6 sm:mb-8 flex items-end justify-between gap-2 sm:gap-4 text-left">
        <h3 className="text-[clamp(20px,5.6vw,32px)] md:text-[38px] font-black text-gray-900 tracking-tight whitespace-nowrap">
          {resolvedFacility.sectionTitle ?? 'Manufacturing Facility'}
        </h3>
        {resolvedSlides.length > 1 && (
          <span className="text-xs sm:text-sm font-bold text-slate-500 tabular-nums pb-1 whitespace-nowrap shrink-0">
            <span className="text-[#046A38] font-extrabold">
              {String(safeIndex + 1).padStart(2, '0')}
            </span>
            <span className="mx-1 text-slate-300">/</span>
            <span>{String(resolvedSlides.length).padStart(2, '0')}</span>
          </span>
        )}
      </div>

      {/* Main Showcase Card Wrapper */}
      <div
        className="relative"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Left/Right Navigation Arrows */}
        {resolvedSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="이전 설비 페이지"
              className={`hidden md:flex absolute ${
                isPreview ? 'left-2.5' : '-left-5'
              } top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 border border-gray-200 shadow-md items-center justify-center text-gray-600 hover:text-[#046A38] hover:border-[#046A38] hover:scale-105 transition-all cursor-pointer`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="다음 설비 페이지"
              className={`hidden md:flex absolute ${
                isPreview ? 'right-2.5' : '-right-5'
              } top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 border border-gray-200 shadow-md items-center justify-center text-gray-600 hover:text-[#046A38] hover:border-[#046A38] hover:scale-105 transition-all cursor-pointer`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Main Showcase Card */}
        <div className="bg-white rounded-3xl overflow-hidden border border-gray-200/80 shadow-lg">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={
                hasPhoto
                  ? isPreview
                    ? 'cdmo-preview-facility-grid'
                    : 'grid grid-cols-1 lg:grid-cols-12 w-full items-stretch lg:min-h-[568px]'
                  : isPreview
                  ? 'w-full min-h-[380px] flex flex-col justify-center'
                  : 'w-full lg:min-h-[568px] flex flex-col justify-center'
              }
            >
              {/* Right Column (Slide 1 Equipment Photo) */}
              {hasPhoto && (
                <div
                  className={
                    isPreview
                      ? 'cdmo-preview-facility-photo relative bg-white min-h-[260px] flex items-center justify-center p-2 border-b border-gray-100 overflow-hidden'
                      : 'lg:col-span-3 lg:order-2 relative bg-white min-h-[360px] sm:min-h-[420px] lg:min-h-[568px] flex items-center justify-center p-2 border-b lg:border-b-0 lg:border-l border-gray-100 overflow-hidden'
                  }
                >
                  <img
                    src={slide.image}
                    alt={slide.imageAlt || slide.title}
                    className={
                      isPreview
                        ? 'h-[240px] w-auto max-w-[92%] object-contain'
                        : 'h-[340px] sm:h-[400px] lg:h-[calc(100%-12px)] lg:absolute lg:inset-y-1.5 lg:left-1/2 lg:-translate-x-1/2 w-auto max-w-[92%] object-contain'
                    }
                  />
                </div>
              )}

              {/* Content & Spec Table Column */}
              <div
                className={
                  hasPhoto
                    ? isPreview
                      ? 'cdmo-preview-facility-body py-6 px-5 sm:px-7 flex flex-col justify-center bg-white min-w-0'
                      : 'lg:col-span-9 lg:order-1 py-6 sm:py-8 lg:py-9 px-5 sm:px-8 lg:px-10 xl:px-12 flex flex-col justify-center bg-white'
                    : isPreview
                    ? 'w-full py-7 px-5 sm:px-8 flex flex-col justify-center bg-white min-w-0'
                    : 'w-full py-8 sm:py-10 lg:py-11 px-6 sm:px-10 lg:px-14 xl:px-16 flex flex-col justify-center bg-white'
                }
              >
                {/* Heading Block + Optional Process Diagram (Slide 1) */}
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h4 className="text-2xl sm:text-[26px] lg:text-[28px] xl:text-[31px] font-extrabold text-[#046A38] tracking-tight leading-tight mb-2 break-keep">
                      {slide.title}
                    </h4>

                    <p className="inline-flex items-center gap-2 text-sm sm:text-[15.5px] text-slate-600 font-medium italic">
                      <svg
                        viewBox="0 0 8 10"
                        className="w-2.5 h-3 shrink-0 fill-[#0f172a]"
                        aria-hidden="true"
                      >
                        <polygon points="0,0 8,5 0,10" />
                      </svg>
                      <span>{slide.subtitle}</span>
                    </p>
                  </div>

                  {slide.showFluidBedDiagram && (
                    <div className="shrink-0 flex items-center justify-center sm:justify-end">
                      <FluidBedProcessDiagram />
                    </div>
                  )}
                </div>

                {/* Specification Table (Clean 4-Row Layout) */}
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-center table-fixed">
                    <thead>
                      <tr>
                        <th className="w-[22%] pb-3" />
                        <th
                          colSpan={slide.columns.length}
                          className="pb-3 text-sm sm:text-[16px] font-extrabold tracking-tight text-slate-800"
                        >
                          {slide.tableHeader}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="text-[13px] sm:text-[14.5px]">
                      {slide.rowLabels.map((rowLabel, rowIdx) => {
                        const isAltBg = rowIdx === 1 || rowIdx === 3;
                        const isGreenRow = rowIdx === 1;
                        const isFirstRow = rowIdx === 0;
                        const isLastRow = rowIdx === slide.rowLabels.length - 1;

                        return (
                          <tr
                            key={rowIdx}
                            className={`${isAltBg ? 'bg-[#f3f4f6]' : 'bg-white'} ${
                              isFirstRow ? 'border-t border-gray-300' : 'border-t border-gray-300/90'
                            } ${isLastRow ? 'border-b border-gray-300' : ''}`}
                          >
                            <th className="py-4 px-3 font-extrabold text-gray-900 leading-snug">
                              {renderMultiline(rowLabel)}
                            </th>
                            {slide.columns.map((col, colIdx) => (
                              <td
                                key={col.id || colIdx}
                                className={`py-4 px-3 font-bold leading-snug ${
                                  isGreenRow ? 'text-[#046A38] font-extrabold' : 'text-gray-900'
                                }`}
                              >
                                {renderMultiline(col.values[rowIdx] || '')}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Slider Navigation, Pagination Progress Bars & Play/Pause Controller */}
      <div
        className="mt-4 sm:mt-5 flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {resolvedSlides.length > 1 && (
          <button
            type="button"
            onClick={prevSlide}
            aria-label="이전 페이지"
            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-500 hover:text-[#046A38] hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {resolvedSlides.map((item, index) => {
          const isActive = safeIndex === index;
          return (
            <button
              key={item.id || index}
              type="button"
              onClick={() => goToSlide(index)}
              title={`${index + 1}. ${item.title}`}
              aria-label={`Facility Slide ${index + 1}: ${item.title}`}
              className={`h-2 rounded-full overflow-hidden transition-all duration-300 cursor-pointer relative bg-gray-200 ${
                isActive ? 'w-10 sm:w-12' : 'w-6 sm:w-7 hover:bg-gray-300'
              }`}
            >
              {isActive && (
                <div
                  key={`facility-progress-${safeIndex}-${progressKey}`}
                  onAnimationEnd={nextSlide}
                  className="absolute inset-y-0 left-0 bg-[#046A38] rounded-full"
                  style={{
                    animationName: 'coreBusinessProgress',
                    animationDuration: '8s',
                    animationTimingFunction: 'linear',
                    animationFillMode: 'forwards',
                    animationPlayState: isPlaying && !isHovered ? 'running' : 'paused',
                  }}
                />
              )}
            </button>
          );
        })}

        {resolvedSlides.length > 1 && (
          <button
            type="button"
            onClick={nextSlide}
            aria-label="다음 페이지"
            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-500 hover:text-[#046A38] hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Pause / Play Toggle Button */}
        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          aria-label={isPlaying ? 'Pause auto slide' : 'Start auto slide'}
          className="ml-1 w-7 h-7 rounded-full flex items-center justify-center text-gray-600 hover:text-[#046A38] hover:bg-gray-100 transition-colors cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-current stroke-none" />
          ) : (
            <Play className="w-4 h-4 fill-current stroke-none ml-0.5" />
          )}
        </button>
      </div>
    </section>
  );
}
