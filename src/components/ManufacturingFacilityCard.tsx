'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, ChevronLeft, Pause, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CdmoTextReveal from './CdmoTextReveal';

interface EquipmentColumn {
  id: string;
  scale: string;
  model: string;
  typeLine1: string;
  typeLine2: string;
  capacity: string;
  isHighlighted?: boolean;
}

interface FacilitySlide {
  id: string;
  image: string;
  imageAlt: string;
  tag: string;
  title: string;
  subtitle: string;
  group1Title: string;
  group2Title: string;
  columns: EquipmentColumn[];
  showFluidBedDiagram?: boolean;
}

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
      {/* Subtle top rim highlight */}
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
        {/* Left arc going up-right */}
        <path d="M 45 96 A 19 15 0 0 1 48 73" />
        <path d="M 43 72 L 50 72.5 L 47.5 78.5" strokeWidth="1.9" strokeLinejoin="round" />
        {/* Right arc going down-left */}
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
      {/* Re-draw orange arrow tip slightly overlapping cylinder top lid for 3D depth */}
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

const FACILITY_SLIDES: FacilitySlide[] = [
  {
    id: 'fluid-bed',
    image: '/facility-glatt.png',
    imageAlt: 'Glatt Multi Function Fluidized Bed System',
    tag: 'Fluid Bed System',
    title: 'Equipped with Fluid Bed System of Various Sizes',
    subtitle: 'Key Equipment / Multi Function Fluidized bed system',
    group1Title: 'GPCG / Glatt, Germany',
    group2Title: 'PFB / PTK, Korea',
    showFluidBedDiagram: true,
    columns: [
      {
        id: 'gpcg-300',
        scale: 'Commercial',
        model: 'GPCG-300',
        typeLine1: 'Dual',
        typeLine2: '(Top & Bottom)',
        capacity: '1,200L/782L',
        isHighlighted: true,
      },
      {
        id: 'gpcg-120',
        scale: 'Commercial',
        model: 'GPCG-120',
        typeLine1: 'Dual',
        typeLine2: '(Top & Bottom)',
        capacity: '420L/370L',
        isHighlighted: true,
      },
      {
        id: 'pfb-300',
        scale: 'Commercial',
        model: 'PFB300',
        typeLine1: 'Single',
        typeLine2: '(Top)',
        capacity: '1250L',
      },
      {
        id: 'pfb-60',
        scale: 'Commercial',
        model: 'PFB60',
        typeLine1: 'Dual',
        typeLine2: '(Top & Bottom)',
        capacity: '250L&100L/250L',
      },
      {
        id: 'gpcg-1',
        scale: 'Pilot/Commercial',
        model: 'GPCG-1',
        typeLine1: 'Dual',
        typeLine2: '(Top & Bottom)',
        capacity: '65L/78L',
      },
    ],
  },
];

const INITIAL_TOP_DOWN_MASK =
  'linear-gradient(180deg, rgba(0,0,0,1) -24%, rgba(0,0,0,0) 0%)';
const INITIAL_CARD_STYLE: React.CSSProperties = {
  opacity: 0,
  maskImage: INITIAL_TOP_DOWN_MASK,
  WebkitMaskImage: INITIAL_TOP_DOWN_MASK,
};

export default function ManufacturingFacilityCard() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [progressKey, setProgressKey] = useState(0);
  const [cardRevealed, setCardRevealed] = useState(false);
  const [cardRevealDone, setCardRevealDone] = useState(false);
  const cardRevealRef = useRef<HTMLDivElement>(null);

  // Trigger smooth top-to-bottom reveal when card enters viewport
  useEffect(() => {
    const checkPos = () => {
      const el = cardRevealRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (!cardRevealed && rect.top <= vh * 0.84 && rect.bottom >= 0) {
        setCardRevealed(true);
      } else if (cardRevealed && rect.top > vh + 80) {
        setCardRevealed(false);
      }
    };

    checkPos();
    window.addEventListener('scroll', checkPos, { passive: true });
    window.addEventListener('resize', checkPos, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkPos);
      window.removeEventListener('resize', checkPos);
    };
  }, [cardRevealed]);

  // Smooth 60fps top-to-bottom (180deg) feathered reveal over 2.2s
  useEffect(() => {
    const el = cardRevealRef.current;
    if (!el) return;

    if (!cardRevealed) {
      setCardRevealDone(false);
      el.style.opacity = '0';
      el.style.maskImage = INITIAL_TOP_DOWN_MASK;
      el.style.webkitMaskImage = INITIAL_TOP_DOWN_MASK;
      return;
    }

    let rafId = 0;
    const durationMs = 2200;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = -(Math.cos(Math.PI * t) - 1) / 2;

      if (t >= 1) {
        el.style.opacity = '1';
        el.style.maskImage = 'none';
        el.style.webkitMaskImage = 'none';
        setCardRevealDone(true);
        return;
      }

      const opacity = Math.min(1, eased / 0.12);
      const inner = (-24 + eased * 126).toFixed(2);
      const outer = (eased * 126).toFixed(2);
      const grad = `linear-gradient(180deg, rgba(0,0,0,1) ${inner}%, rgba(0,0,0,0) ${outer}%)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.maskImage = grad;
      el.style.webkitMaskImage = grad;

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [cardRevealed]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setProgressKey((prev) => prev + 1);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % FACILITY_SLIDES.length);
    setProgressKey((prev) => prev + 1);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + FACILITY_SLIDES.length) % FACILITY_SLIDES.length);
    setProgressKey((prev) => prev + 1);
  };

  const slide = FACILITY_SLIDES[currentSlide];

  return (
    <section className="mt-16 sm:mt-20 md:mt-24 mb-8 w-full">
      {/* Section Header (matching What We Develop / WHY DASAN) */}
      <CdmoTextReveal y={32} duration={0.8} className="mb-6 sm:mb-8 text-left">
        <h3 className="text-[32px] md:text-[38px] font-black text-gray-900 tracking-tight">
          Manufacturing Facility
        </h3>
      </CdmoTextReveal>

      {/* Main Showcase Card Wrapper (상단 경계선부터 아래로 서서히 등장) */}
      <div
        ref={cardRevealRef}
        style={cardRevealDone ? undefined : INITIAL_CARD_STYLE}
        className="relative will-change-[opacity,mask-image]"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Left/Right Navigation Arrows (shown when multiple slides exist) */}
        {FACILITY_SLIDES.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="hidden xl:flex absolute -left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md items-center justify-center text-gray-600 hover:text-brand-green hover:border-brand-green transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="hidden xl:flex absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md items-center justify-center text-gray-600 hover:text-brand-green hover:border-brand-green transition-colors cursor-pointer"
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
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="grid grid-cols-1 lg:grid-cols-12 w-full items-stretch"
            >
              {/* Right Column (Desktop): Pure White Background + Full-Height Equipment Photo */}
              <div className="lg:col-span-3 lg:order-2 relative bg-white min-h-[380px] sm:min-h-[440px] lg:min-h-[460px] flex items-center justify-center p-2 border-b lg:border-b-0 lg:border-l border-gray-100 overflow-hidden">
                <img
                  src={slide.image}
                  alt={slide.imageAlt}
                  className="h-[360px] sm:h-[420px] lg:h-[calc(100%-12px)] lg:absolute lg:inset-y-1.5 lg:left-1/2 lg:-translate-x-1/2 w-auto max-w-[92%] object-contain"
                />
              </div>

              {/* Left Column (Desktop): Structured Content & Spec Table */}
              <div className="lg:col-span-9 lg:order-1 py-6 sm:py-8 lg:py-9 px-5 sm:px-8 lg:px-10 xl:px-12 flex flex-col justify-center bg-white">
                {/* Heading Block + Crisp Process Diagram on Top Right (그림 1 빨간 박스 위치) */}
                <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-2xl sm:text-[26px] lg:text-[29px] xl:text-[32px] font-black text-brand-blue tracking-tight leading-tight mb-2.5 break-keep">
                      {slide.title}
                    </h3>

                    <p className="inline-flex items-center gap-1.5 text-sm sm:text-[15px] text-gray-600 font-semibold italic">
                      <ChevronRight className="w-4 h-4 text-brand-green shrink-0 stroke-[2.5]" />
                      <span>{slide.subtitle}</span>
                    </p>
                  </div>

                  {slide.showFluidBedDiagram && (
                    <div className="shrink-0 flex items-center justify-center sm:justify-end">
                      <FluidBedProcessDiagram />
                    </div>
                  )}
                </div>

                {/* Specification Table */}
                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse text-center">
                    <thead>
                      <tr>
                        <th className="w-[15%] pb-2.5" />
                        <th
                          colSpan={2}
                          className="pb-2.5 text-xs sm:text-[13.5px] font-extrabold tracking-tight text-gray-800"
                        >
                          {slide.group1Title}
                        </th>
                        <th
                          colSpan={2}
                          className="pb-2.5 text-xs sm:text-[13.5px] font-extrabold tracking-tight text-gray-800"
                        >
                          {slide.group2Title}
                        </th>
                        <th className="pb-2.5" />
                      </tr>
                    </thead>
                    <tbody className="text-xs sm:text-[13.5px]">
                      {/* Row 1: Scale */}
                      <tr className="border-t border-gray-300">
                        <th className="py-3.5 px-2 font-extrabold text-gray-900 bg-white">
                          Scale
                        </th>
                        {slide.columns.map((col, idx) => {
                          const isGlattLeft = idx === 0;
                          const isGlattRight = idx === 1;
                          const isGlatt = Boolean(col.isHighlighted);
                          return (
                            <td
                              key={col.id}
                              className={`py-3.5 px-2 ${
                                isGlatt
                                  ? 'font-extrabold text-gray-900 bg-[#f6fbf7] border-t-2 border-t-[#007e3a]'
                                  : 'font-bold text-gray-800'
                              } ${isGlattLeft ? 'border-l-2 border-l-[#007e3a]' : ''} ${
                                isGlattRight ? 'border-r-2 border-r-[#007e3a]' : ''
                              }`}
                            >
                              {col.scale}
                            </td>
                          );
                        })}
                      </tr>

                      {/* Row 2: Model */}
                      <tr className="border-t border-gray-200 bg-gray-100/90">
                        <th className="py-3.5 px-2 font-extrabold text-gray-900">
                          Model
                        </th>
                        {slide.columns.map((col, idx) => {
                          const isGlattLeft = idx === 0;
                          const isGlattRight = idx === 1;
                          const isGlatt = Boolean(col.isHighlighted);
                          return (
                            <td
                              key={col.id}
                              className={`py-3.5 px-2 ${
                                isGlatt
                                  ? 'font-extrabold text-[#007e3a] bg-[#ebf6ee]'
                                  : 'font-semibold text-gray-800'
                              } ${isGlattLeft ? 'border-l-2 border-l-[#007e3a]' : ''} ${
                                isGlattRight ? 'border-r-2 border-r-[#007e3a]' : ''
                              }`}
                            >
                              {col.model}
                            </td>
                          );
                        })}
                      </tr>

                      {/* Row 3: Type */}
                      <tr className="border-t border-gray-200 bg-white">
                        <th className="py-3.5 px-2 font-extrabold text-gray-900">
                          Type
                        </th>
                        {slide.columns.map((col, idx) => {
                          const isGlattLeft = idx === 0;
                          const isGlattRight = idx === 1;
                          const isGlatt = Boolean(col.isHighlighted);
                          return (
                            <td
                              key={col.id}
                              className={`py-3.5 px-2 leading-snug ${
                                isGlatt
                                  ? 'font-extrabold text-gray-900 bg-[#f6fbf7]'
                                  : 'font-medium text-gray-700'
                              } ${isGlattLeft ? 'border-l-2 border-l-[#007e3a]' : ''} ${
                                isGlattRight ? 'border-r-2 border-r-[#007e3a]' : ''
                              }`}
                            >
                              <div>{col.typeLine1}</div>
                              <div className="text-[11.5px] sm:text-[12.5px]">{col.typeLine2}</div>
                            </td>
                          );
                        })}
                      </tr>

                      {/* Row 4: Capacity (Top/Bottom) */}
                      <tr className="border-t border-b border-gray-300 bg-white">
                        <th className="py-3.5 px-2 font-extrabold text-gray-900 leading-snug">
                          <div>Capacity</div>
                          <div className="text-[11.5px] sm:text-[12.5px]">(Top/Bottom)</div>
                        </th>
                        {slide.columns.map((col, idx) => {
                          const isGlattLeft = idx === 0;
                          const isGlattRight = idx === 1;
                          const isGlatt = Boolean(col.isHighlighted);
                          return (
                            <td
                              key={col.id}
                              className={`py-3.5 px-2 whitespace-nowrap ${
                                isGlatt
                                  ? 'font-extrabold text-gray-900 bg-[#f6fbf7] border-b-2 border-b-[#007e3a]'
                                  : 'font-semibold text-gray-800'
                              } ${isGlattLeft ? 'border-l-2 border-l-[#007e3a]' : ''} ${
                                isGlattRight ? 'border-r-2 border-r-[#007e3a]' : ''
                              }`}
                            >
                              {col.capacity}
                            </td>
                          );
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Slider Pagination Bars & Play/Pause Controller (그림 1 동일 스타일) */}
      <div
        className="mt-4 sm:mt-5 flex items-center justify-center gap-2.5 sm:gap-3"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {FACILITY_SLIDES.map((item, index) => {
          const isActive = currentSlide === index;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goToSlide(index)}
              aria-label={`Facility Slide ${index + 1}`}
              className={`h-2 rounded-full overflow-hidden transition-all duration-300 cursor-pointer relative bg-gray-200 ${
                isActive ? 'w-10 sm:w-12' : 'w-7 sm:w-8 hover:bg-gray-300'
              }`}
            >
              {isActive && (
                <div
                  key={`facility-progress-${currentSlide}-${progressKey}`}
                  onAnimationEnd={nextSlide}
                  className="absolute inset-y-0 left-0 bg-brand-green rounded-full"
                  style={{
                    animationName: 'coreBusinessProgress',
                    animationDuration: '10s',
                    animationTimingFunction: 'linear',
                    animationFillMode: 'forwards',
                    animationPlayState: isPlaying && !isHovered ? 'running' : 'paused',
                  }}
                />
              )}
            </button>
          );
        })}

        {/* Pause / Play Toggle Button */}
        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          aria-label={isPlaying ? 'Pause auto slide' : 'Start auto slide'}
          className="ml-2 w-7 h-7 rounded-full flex items-center justify-center text-gray-600 hover:text-brand-green hover:bg-gray-100 transition-colors cursor-pointer"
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
