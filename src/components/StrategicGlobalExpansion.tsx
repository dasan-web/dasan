'use client';

import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { registerCdmoCatch } from '@/lib/cdmoScrollCatch';

interface CountryTarget {
  id: string;
  name: string;
  enName: string;
  flag: string;
  region: 'latin' | 'asia' | 'europe_me';
  regionLabel: string;
  x: number; // percentage in SVG (0 to 100)
  y: number; // percentage in SVG (0 to 100)
  highlight?: boolean;
}

// 27 countries requested by the user (exact Miller projection coordinates matching public/world-map-pacific.svg)
const GLOBAL_COUNTRIES: CountryTarget[] = [
  // 1. 북미/중남미 (Americas - 16 countries)
  { id: 'us', name: '미국', enName: 'United States', flag: '🇺🇸', region: 'latin', regionLabel: '북미/중남미', x: 79.6, y: 34.4, highlight: true },
  { id: 'mx', name: '멕시코', enName: 'Mexico', flag: '🇲🇽', region: 'latin', regionLabel: '북미/중남미', x: 78.5, y: 45.4, highlight: true },
  { id: 'gt', name: '과테말라', enName: 'Guatemala', flag: '🇬🇹', region: 'latin', regionLabel: '북미/중남미', x: 81.9, y: 50.5 },
  { id: 'pa', name: '파나마', enName: 'Panama', flag: '🇵🇦', region: 'latin', regionLabel: '북미/중남미', x: 84.7, y: 55.2 },
  { id: 'do', name: '도미니카공화국', enName: 'Dominican Rep.', flag: '🇩🇴', region: 'latin', regionLabel: '북미/중남미', x: 87.5, y: 49.6 },
  { id: 'bb', name: '바베이도스', enName: 'Barbados', flag: '🇧🇧', region: 'latin', regionLabel: '북미/중남미', x: 90.4, y: 52.2 },
  { id: 'co', name: '콜롬비아', enName: 'Colombia', flag: '🇨🇴', region: 'latin', regionLabel: '북미/중남미', x: 86.0, y: 58.2 },
  { id: 've', name: '베네수엘라', enName: 'Venezuela', flag: '🇻🇪', region: 'latin', regionLabel: '북미/중남미', x: 88.4, y: 56.5 },
  { id: 'ec', name: '에콰도르', enName: 'Ecuador', flag: '🇪🇨', region: 'latin', regionLabel: '북미/중남미', x: 85.2, y: 61.7 },
  { id: 'pe', name: '페루', enName: 'Peru', flag: '🇵🇪', region: 'latin', regionLabel: '북미/중남미', x: 86.1, y: 66.3, highlight: true },
  { id: 'bo', name: '볼리비아', enName: 'Bolivia', flag: '🇧🇴', region: 'latin', regionLabel: '북미/중남미', x: 89.3, y: 70.9 },
  { id: 'py', name: '파라과이', enName: 'Paraguay', flag: '🇵🇾', region: 'latin', regionLabel: '북미/중남미', x: 90.7, y: 75.5, highlight: true },
  { id: 'br', name: '브라질', enName: 'Brazil', flag: '🇧🇷', region: 'latin', regionLabel: '북미/중남미', x: 92.5, y: 69.5, highlight: true },
  { id: 'uy', name: '우루과이', enName: 'Uruguay', flag: '🇺🇾', region: 'latin', regionLabel: '북미/중남미', x: 91.4, y: 81.7 },
  { id: 'cl', name: '칠레', enName: 'Chile', flag: '🇨🇱', region: 'latin', regionLabel: '북미/중남미', x: 87.3, y: 83.8 },
  { id: 'ar', name: '아르헨티나', enName: 'Argentina', flag: '🇦🇷', region: 'latin', regionLabel: '북미/중남미', x: 89.3, y: 85.9 },

  // 2. 아시아 (Asia - 7 countries)
  { id: 'jp', name: '일본', enName: 'Japan', flag: '🇯🇵', region: 'asia', regionLabel: '아시아', x: 45.4, y: 36.8, highlight: true },
  { id: 'cn', name: '중국', enName: 'China', flag: '🇨🇳', region: 'asia', regionLabel: '아시아', x: 37.2, y: 38.4, highlight: true },
  { id: 'vn', name: '베트남', enName: 'Vietnam', flag: '🇻🇳', region: 'asia', regionLabel: '아시아', x: 37.0, y: 51.6, highlight: true },
  { id: 'id', name: '인도네시아', enName: 'Indonesia', flag: '🇮🇩', region: 'asia', regionLabel: '아시아', x: 38.6, y: 62.2, highlight: true },
  { id: 'my', name: '말레이시아', enName: 'Malaysia', flag: '🇲🇾', region: 'asia', regionLabel: '아시아', x: 35.8, y: 57.4 },
  { id: 'tw', name: '대만', enName: 'Taiwan', flag: '🇹🇼', region: 'asia', regionLabel: '아시아', x: 40.6, y: 45.4, highlight: true },
  { id: 'bd', name: '방글라데시', enName: 'Bangladesh', flag: '🇧🇩', region: 'asia', regionLabel: '아시아', x: 32.1, y: 45.4 },

  // 3. 유럽 및 중동 (Europe & Middle East - 5 countries)
  { id: 'es', name: '스페인', enName: 'Spain', flag: '🇪🇸', region: 'europe_me', regionLabel: '유럽/중동', x: 5.9, y: 33.7, highlight: true },
  { id: 'ch', name: '스위스', enName: 'Switzerland', flag: '🇨🇭', region: 'europe_me', regionLabel: '유럽/중동', x: 9.5, y: 30.2 },
  { id: 'tr', name: '튀르키예', enName: 'Türkiye', flag: '🇹🇷', region: 'europe_me', regionLabel: '유럽/중동', x: 16.7, y: 34.7 },
  { id: 'ae', name: 'UAE', enName: 'United Arab Emirates', flag: '🇦🇪', region: 'europe_me', regionLabel: '유럽/중동', x: 22.1, y: 43.8, highlight: true },
  { id: 'ir', name: '이란', enName: 'Iran', flag: '🇮🇷', region: 'europe_me', regionLabel: '유럽/중동', x: 21.9, y: 39.5 },
];

// Origin Hub: 대한민국 다산제약 본사
const HQ_POINT = {
  name: '다산제약 본사 (한국)',
  enName: 'Dasan HQ (Korea)',
  x: 42.4,
  y: 36.7,
};

// Map SVG viewBox is "0 -16 1000 520" so northern Russia (minY = -11.2) and southern tip (maxY = 498.3) are never clipped
const MAP_VIEWBOX_MIN_Y = -16;
const MAP_VIEWBOX_HEIGHT = 520;
const toMapTopPct = (origYPct: number) =>
  ((origYPct * 5 - MAP_VIEWBOX_MIN_Y) / MAP_VIEWBOX_HEIGHT) * 100;
const HQ_TOP_PCT = toMapTopPct(HQ_POINT.y).toFixed(3);

interface PrecomputedArc {
  id: string;
  startX: number;
  startY: number;
  midX: number;
  midY: number;
  adjEndX: number;
  adjEndY: number;
  fullD: string;
  launchAt: number;
  flightDur: number;
}

// Custom quadratic control points for South/Southeast Asian destinations so each arc fans gracefully
// through open space (without passing behind neighboring pins) and enters each pin tip from the right
const SE_ASIA_CUSTOM_MID: Record<string, { midX: number; midY: number }> = {
  bd: { midX: 372, midY: 224 },
  tw: { midX: 426, midY: 216 },
  vn: { midX: 438, midY: 244 },
  my: { midX: 452, midY: 272 },
  id: { midX: 472, midY: 284 },
};

// Precompute exact quadratic Bezier trajectory geometry & Stage 4 launch timing for all 28 countries
const COUNTRY_ARCS: PrecomputedArc[] = GLOBAL_COUNTRIES.map((country) => {
  const startX = HQ_POINT.x * 10;
  const startY = HQ_POINT.y * 5;
  const endX = country.x * 10;
  const endY = country.y * 5;

  const customMid = SE_ASIA_CUSTOM_MID[country.id];
  const midX = customMid ? customMid.midX : (startX + endX) / 2;
  const isSouthAmerica = country.x > 80 && country.y > 55;
  const midY = customMid
    ? customMid.midY
    : isSouthAmerica
    ? Math.max(startY, endY) + Math.abs(startX - endX) * 0.14
    : Math.min(startY, endY) - Math.abs(startX - endX) * 0.22;

  const dx = endX - midX;
  const dy = endY - midY;
  const tangentLen = Math.hypot(dx, dy) || 1;
  // Pull endpoint back cleanly outside the pointed tip of each destination teardrop pin so the arrowhead stays crisp & unobstructed
  const pullback = customMid ? Math.min(5.5, tangentLen * 0.22) : Math.min(4.5, tangentLen * 0.22);
  const adjEndX = endX - (dx / tangentLen) * pullback;
  const adjEndY = endY - (dy / tangentLen) * pullback;

  const dist = Math.hypot(adjEndX - startX, adjEndY - startY);
  const distNorm = Math.min(1, dist / 540);

  return {
    id: country.id,
    startX,
    startY,
    midX,
    midY,
    adjEndX,
    adjEndY,
    fullD: `M ${startX} ${startY} Q ${midX} ${midY} ${adjEndX.toFixed(1)} ${adjEndY.toFixed(1)}`,
    launchAt: distNorm * 0.06,
    flightDur: 0.38 + distNorm * 0.46,
  };
});

const INITIAL_WORLD_STYLE: React.CSSProperties = {
  opacity: 0,
  maskImage: `radial-gradient(circle farthest-corner at ${HQ_POINT.x}% ${HQ_TOP_PCT}%, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 100%)`,
  WebkitMaskImage: `radial-gradient(circle farthest-corner at ${HQ_POINT.x}% ${HQ_TOP_PCT}%, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 100%)`,
  transform: 'scale(0.985)',
};

const INITIAL_ARROWS_STYLE: React.CSSProperties = {
  opacity: 0,
  visibility: 'hidden',
};

const INITIAL_COUNTRY_FLAG_STYLE: React.CSSProperties = {
  opacity: 0,
  transform: 'scale(0.45)',
};

const INITIAL_LOGO_STYLE: React.CSSProperties = {
  opacity: 0,
  transform: 'translateY(8px) scale(0.88)',
};

const INITIAL_FLAG_STYLE: React.CSSProperties = {
  opacity: 0,
  transform: 'translateY(-6px) scale(0.65)',
};

function FlagIcon({
  code,
  name,
  className = 'w-4 h-3 rounded-[2px] object-cover shadow-xs border border-black/10',
}: {
  code: string;
  name: string;
  className?: string;
}) {
  return (
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      srcSet={`https://flagcdn.com/w80/${code.toLowerCase()}.png 2x`}
      alt={`${name} 국기`}
      loading="lazy"
      decoding="async"
      className={`inline-block shrink-0 ${className}`}
    />
  );
}

// Tailored focal framing so emblems/cantons (stars, trigrams, crests) stay crisp & unclipped inside circular pins
const FLAG_PIN_IMG_CLASS: Record<string, string> = {
  kr: 'object-contain bg-white p-[1.5px]',
  jp: 'object-contain bg-white p-[1px]',
  cn: 'object-cover object-[14%_center]',
  us: 'object-cover object-[18%_center]',
  tw: 'object-cover object-[16%_center]',
  my: 'object-cover object-[16%_center]',
  cl: 'object-cover object-[18%_center]',
  uy: 'object-cover object-[14%_center]',
  ae: 'object-cover object-[18%_center]',
  es: 'object-cover object-[35%_center]',
  tr: 'object-cover object-[35%_center]',
  bd: 'object-cover object-[42%_center]',
};

// High-precision teardrop map pin shell matching clean metallic/brand-green cartographic design
const TEARDROP_PIN_PATH =
  'M 35.45 27.22 C 31.2 35.2, 24.4 42.6, 21.1 46.8 Q 20 48.3, 18.9 46.8 C 15.6 42.6, 8.8 35.2, 4.55 27.22 A 17.5 17.5 0 1 1 35.45 27.22 Z';

function CountryFlagPin({
  code,
  name,
  variant = 'default',
  sizeClass = 'w-[14px] h-[17.5px] sm:w-[21px] sm:h-[26.25px] md:w-[28px] md:h-[35px]',
}: {
  code: string;
  name: string;
  variant?: 'default' | 'active' | 'hq';
  sizeClass?: string;
}) {
  const lower = code.toLowerCase();
  const isGreen = variant === 'active' || variant === 'hq';
  const imgFitClass = FLAG_PIN_IMG_CLASS[lower] || 'object-cover object-center';

  return (
    <span className={`relative inline-block shrink-0 select-none ${sizeClass}`}>
      {/* Teardrop Pin Body SVG (outer satin metallic/green body + recessed white circular bezel) */}
      <svg
        viewBox="0 0 40 50"
        className="w-full h-full overflow-visible drop-shadow-[0_2px_3px_rgba(15,23,42,0.28)]"
        aria-hidden="true"
      >
        {/* Subtle ground contact shadow right beneath pin tip */}
        <ellipse cx="20" cy="48.8" rx="5.2" ry="1.35" fill="rgba(15, 23, 42, 0.22)" />

        {/* Teardrop outer shell */}
        <path
          d={TEARDROP_PIN_PATH}
          fill={isGreen ? 'url(#dasan-pin-green)' : 'url(#dasan-pin-silver)'}
          stroke={isGreen ? '#0b4f27' : '#8b95a2'}
          strokeWidth="0.7"
        />

        {/* Delicate top-edge specular rim highlight */}
        <path
          d="M 5.6 15.5 A 15.4 15.4 0 0 1 34.4 15.5"
          fill="none"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1.05"
          strokeLinecap="round"
        />

        {/* Crisp pure-white circular collar framing the flag */}
        <circle
          cx="20"
          cy="19"
          r="13.5"
          fill="#ffffff"
          stroke={isGreen ? 'rgba(11, 79, 39, 0.35)' : 'rgba(100, 116, 139, 0.45)'}
          strokeWidth="0.85"
        />
      </svg>

      {/* High-resolution Circular Flag inset concentrically at (20, 19) with radius 12.6 in 40x50 viewBox */}
      <span
        className="absolute rounded-full overflow-hidden bg-white"
        style={{
          left: '18.5%',
          top: '12.8%',
          width: '63%',
          height: '50.4%',
        }}
      >
        <img
          src={`https://flagcdn.com/w160/${lower}.png`}
          alt={`${name} 국기`}
          loading="lazy"
          decoding="async"
          className={`w-full h-full block ${imgFitClass}`}
        />
        {/* Subtle 3D glass/enamel sheen & recessed inner edge ring */}
        <span
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 46%, rgba(15,23,42,0.08) 100%)',
            boxShadow: 'inset 0 0 0 0.75px rgba(15,23,42,0.14)',
          }}
        />
      </span>
    </span>
  );
}

const INITIAL_MELT_MASK =
  'linear-gradient(0deg, rgba(0,0,0,1) -35%, rgba(0,0,0,0) 0%)';
const INITIAL_MELT_STYLE: React.CSSProperties = {
  opacity: 0,
  transform: 'translateY(38px)',
  maskImage: INITIAL_MELT_MASK,
  WebkitMaskImage: INITIAL_MELT_MASK,
};

function MeltingTextLine({
  active,
  delayMs = 0,
  durationMs = 1150,
  className = '',
  children,
}: {
  active: boolean;
  delayMs?: number;
  durationMs?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    if (!active) {
      setDone(false);
      el.style.opacity = '0';
      el.style.transform = 'translateY(38px)';
      el.style.maskImage = INITIAL_MELT_MASK;
      el.style.webkitMaskImage = INITIAL_MELT_MASK;
      return;
    }

    let rafId = 0;
    const startAt = performance.now() + delayMs;

    const step = (now: number) => {
      if (now < startAt) {
        rafId = requestAnimationFrame(step);
        return;
      }
      const t = Math.min(1, (now - startAt) / durationMs);
      const eased = 1 - Math.pow(1 - t, 2.8);

      if (t >= 1) {
        el.style.opacity = '1';
        el.style.transform = 'none';
        el.style.maskImage = 'none';
        el.style.webkitMaskImage = 'none';
        setDone(true);
        return;
      }

      const opacity = Math.min(1, eased * 1.25);
      const ty = 38 * (1 - eased);
      const inner = (-35 + eased * 145).toFixed(2);
      const outer = (eased * 145).toFixed(2);
      const grad = `linear-gradient(0deg, rgba(0,0,0,1) ${inner}%, rgba(0,0,0,0) ${outer}%)`;

      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translateY(${ty.toFixed(2)}px)`;
      el.style.maskImage = grad;
      el.style.webkitMaskImage = grad;

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, delayMs, durationMs]);

  return (
    <div
      ref={elRef}
      style={done ? undefined : INITIAL_MELT_STYLE}
      className={`origin-bottom will-change-[transform,opacity,mask-image] ${className}`}
    >
      {children}
    </div>
  );
}

// Uniform desktop sticky offset across all CDMO sections (96px fixed header + 40px clean top gap)
const CDMO_STICKY_TOP_DESKTOP = 136;
const CDMO_STICKY_TOP_MOBILE = 112;

export default function StrategicGlobalExpansion({
  videoExpanded = true,
  isPreview = false,
  title = '전략적 글로벌 확장',
  subtitle = '국가별 규제 및 시장 특성을 반영한 맞춤형 글로벌 진출 전략',
}: {
  videoExpanded?: boolean;
  isPreview?: boolean;
  title?: string;
  subtitle?: string;
} = {}) {
  const [hoveredCountry, setHoveredCountry] = useState<CountryTarget | null>(null);
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [revealDone, setRevealDone] = useState(isPreview);
  const [videoExpandedReady, setVideoExpandedReady] = useState(isPreview || videoExpanded);
  const [titleActive, setTitleActive] = useState(isPreview);
  const filteredCountries = GLOBAL_COUNTRIES;
  const sectionRef = useRef<HTMLElement>(null);
  const titleGroupRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const worldLayerRef = useRef<HTMLDivElement>(null);
  const arrowsLayerRef = useRef<SVGSVGElement>(null);
  const arcPathRefs = useRef<(SVGPathElement | null)[]>([]);
  const flagRevealRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dasanLogoRef = useRef<HTMLDivElement>(null);
  const koreaFlagRef = useRef<HTMLSpanElement>(null);
  const targetProgressRef = useRef(isPreview ? 1 : 0);
  const currentProgressRef = useRef(isPreview ? 1 : 0);
  const revealDoneRef = useRef(isPreview);
  const expandedModeRef = useRef(!isPreview);

  const activeCountryId = hoveredCountry?.id || selectedCountryId;

  // Sequenced 4-stage visual update driven at 60fps:
  // Stage 1 (v: 0.00 -> 0.11): DASAN Logo appears first alone
  // Stage 2 (v: 0.11 -> 0.22): Taegeukgi (South Korea flag) appears second beneath DASAN Logo
  // Stage 3 (v: 0.24 -> 0.58): World Map ONLY radiates outward from Korea until 100% revealed
  // Stage 4 (v: 0.62 -> 0.98): Curved flight arrows shoot outward from Taegeukgi -> Country flags bloom on arrival
  const applyVisualState = (v: number) => {
    const logoEl = dasanLogoRef.current;
    const flagEl = koreaFlagRef.current;
    const worldEl = worldLayerRef.current;
    const arrowsEl = arrowsLayerRef.current;

    // 1. DASAN Logo (v: 0.00 -> 0.11)
    if (logoEl) {
      const lp = Math.max(0, Math.min(1, v / 0.11));
      if (lp >= 0.999) {
        logoEl.style.opacity = '1';
        logoEl.style.transform = 'none';
      } else {
        const lpEase = 1 - Math.pow(1 - lp, 2);
        logoEl.style.opacity = lpEase.toFixed(3);
        logoEl.style.transform = `translateY(${((1 - lpEase) * 8).toFixed(2)}px) scale(${(0.88 + lpEase * 0.12).toFixed(4)})`;
      }
    }

    // 2. Taegeukgi / Korea Flag (v: 0.11 -> 0.22)
    if (flagEl) {
      const fp = Math.max(0, Math.min(1, (v - 0.11) / 0.11));
      const fpEase = 1 - Math.pow(1 - fp, 2);
      flagEl.style.opacity = fpEase.toFixed(3);
      flagEl.style.transform = `translateY(${((1 - fpEase) * -6).toFixed(2)}px) scale(${(0.65 + fpEase * 0.35).toFixed(4)})`;
    }

    // 3. World Map ONLY radiates outward from Korea HQ (v: 0.24 -> 0.58)
    if (worldEl) {
      if (v >= 0.58) {
        worldEl.style.opacity = '1';
        worldEl.style.maskImage = 'none';
        worldEl.style.webkitMaskImage = 'none';
        worldEl.style.transform = 'scale(1)';
      } else {
        const mp = Math.max(0, Math.min(1, (v - 0.24) / 0.34));
        if (mp <= 0.001) {
          worldEl.style.opacity = '0';
          const closed = `radial-gradient(circle farthest-corner at ${HQ_POINT.x}% ${HQ_TOP_PCT}%, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 100%)`;
          worldEl.style.maskImage = closed;
          worldEl.style.webkitMaskImage = closed;
          worldEl.style.transform = 'scale(0.985)';
        } else {
          const worldOpacity = Math.min(1, mp / 0.16);
          const inner = (-18 + mp * 126).toFixed(2);
          const outer = (mp * 124).toFixed(2);
          const grad = `radial-gradient(circle farthest-corner at ${HQ_POINT.x}% ${HQ_TOP_PCT}%, rgba(0,0,0,1) ${inner}%, rgba(0,0,0,0) ${outer}%)`;
          worldEl.style.opacity = worldOpacity.toFixed(3);
          worldEl.style.maskImage = grad;
          worldEl.style.webkitMaskImage = grad;
          worldEl.style.transform = `scale(${(0.985 + mp * 0.015).toFixed(4)})`;
        }
      }
    }

    // 4. Flight Arrows shooting outward from Taegeukgi + Country Flags blooming on arrival (v: 0.62 -> 0.98)
    const ap = Math.max(0, Math.min(1, (v - 0.62) / 0.36));

    if (arrowsEl) {
      if (ap <= 0.002) {
        arrowsEl.style.opacity = '0';
        arrowsEl.style.visibility = 'hidden';
      } else {
        arrowsEl.style.opacity = Math.min(1, ap / 0.08).toFixed(3);
        arrowsEl.style.visibility = 'visible';
      }
    }

    for (let i = 0; i < COUNTRY_ARCS.length; i++) {
      const arc = COUNTRY_ARCS[i];
      const pathEl = arcPathRefs.current[i];
      const flagWrap = flagRevealRefs.current[i];

      if (ap <= 0.002) {
        if (pathEl) {
          pathEl.style.visibility = 'hidden';
        }
        if (flagWrap) {
          flagWrap.style.opacity = '0';
          flagWrap.style.transform = 'scale(0.45)';
        }
        continue;
      }

      const rawT = Math.max(0, Math.min(1, (ap - arc.launchAt) / arc.flightDur));

      if (pathEl) {
        if (rawT <= 0.004) {
          pathEl.style.visibility = 'hidden';
        } else if (rawT >= 0.999) {
          pathEl.style.visibility = 'visible';
          pathEl.setAttribute('d', arc.fullD);
        } else {
          // Exact de Casteljau quadratic Bezier sub-curve [0..t] so arrowhead flies live along trajectory
          const t = 1 - Math.pow(1 - rawT, 1.85);
          const om = 1 - t;
          const q1x = arc.startX + (arc.midX - arc.startX) * t;
          const q1y = arc.startY + (arc.midY - arc.startY) * t;
          const q2x = om * om * arc.startX + 2 * om * t * arc.midX + t * t * arc.adjEndX;
          const q2y = om * om * arc.startY + 2 * om * t * arc.midY + t * t * arc.adjEndY;
          pathEl.style.visibility = 'visible';
          pathEl.setAttribute(
            'd',
            `M ${arc.startX} ${arc.startY} Q ${q1x.toFixed(1)} ${q1y.toFixed(1)} ${q2x.toFixed(1)} ${q2y.toFixed(1)}`
          );
        }
      }

      if (flagWrap) {
        const flagStart = arc.launchAt + arc.flightDur * 0.82;
        const flagP = Math.max(0, Math.min(1, (ap - flagStart) / 0.14));
        if (flagP <= 0.002) {
          flagWrap.style.opacity = '0';
          flagWrap.style.transform = 'scale(0.45)';
        } else if (flagP >= 0.998) {
          flagWrap.style.opacity = '1';
          flagWrap.style.transform = 'scale(1)';
        } else {
          const flagEase = 1 - Math.pow(1 - flagP, 2.2);
          flagWrap.style.opacity = flagEase.toFixed(3);
          flagWrap.style.transform = `scale(${(0.45 + flagEase * 0.55).toFixed(4)})`;
        }
      }
    }
  };

  const handleToggleCountry = (countryId: string) => {
    targetProgressRef.current = 1;
    currentProgressRef.current = 1;
    applyVisualState(1);
    if (!revealDoneRef.current) {
      revealDoneRef.current = true;
      setRevealDone(true);
    }
    setSelectedCountryId((prev) => (prev === countryId ? null : countryId));
  };

  // Gate title visibility until top ScrollVideo finishes expanding to full screen (0.6s transition)
  useEffect(() => {
    if (isPreview) {
      setVideoExpandedReady(true);
      setTitleActive(true);
      return;
    }
    if (!videoExpanded) {
      setVideoExpandedReady(false);
      setTitleActive(false);
      return;
    }
    if (videoExpandedReady) return;
    const timer = window.setTimeout(() => {
      setVideoExpandedReady(true);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [videoExpanded, videoExpandedReady, isPreview]);

  // Trigger sequential downward melting title reveal ONLY after top video has expanded to full screen
  useEffect(() => {
    if (isPreview) {
      setTitleActive(true);
      return;
    }
    if (!videoExpandedReady) {
      setTitleActive(false);
      return;
    }

    const checkTitle = () => {
      const el = titleGroupRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (!titleActive && rect.top <= vh * 0.9 && rect.bottom >= 0) {
        setTitleActive(true);
      } else if (titleActive && rect.top > vh + 80) {
        setTitleActive(false);
      }
    };

    checkTitle();
    window.addEventListener('scroll', checkTitle, { passive: true });
    window.addEventListener('resize', checkTitle, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkTitle);
      window.removeEventListener('resize', checkTitle);
    };
  }, [titleActive, videoExpandedReady, isPreview]);

  // Re-sync imperative DOM styles synchronously before paint when revealDone toggles (prevents 1-frame blink on reverse scroll)
  useLayoutEffect(() => {
    applyVisualState(currentProgressRef.current);
  }, [revealDone]);

  // Clear selection when clicking outside selectable cards / country pins
  useEffect(() => {
    if (!selectedCountryId) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-global-interactive="true"]')) {
        setSelectedCountryId(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [selectedCountryId]);

  // Dynamically size the sticky scroll runway (downward scroll catches; upward scroll collapses atomically with 0px jump)
  useEffect(() => {
    const section = sectionRef.current;
    const runway = runwayRef.current;
    const sticky = stickyRef.current;
    if (!runway || !sticky) return;

    if (isPreview) {
      expandedModeRef.current = false;
      runway.style.height = '';
      sticky.style.position = 'static';
      targetProgressRef.current = 1;
      currentProgressRef.current = 1;
      revealDoneRef.current = true;
      setRevealDone(true);
      applyVisualState(1);
      return;
    }

    const getStickyTop = () =>
      window.innerWidth >= 1024 ? CDMO_STICKY_TOP_DESKTOP : CDMO_STICKY_TOP_MOBILE;

    const computeRawProgress = () => {
      if (!expandedModeRef.current) return 1;
      const runwayRect = runway.getBoundingClientRect();
      const maxTravel = Math.max(1, runwayRect.height - sticky.offsetHeight);
      const scrolled = getStickyTop() - runwayRect.top;
      return Math.max(0, Math.min(1, scrolled / (maxTravel * 0.88)));
    };

    const applyMode = (expanded: boolean) => {
      expandedModeRef.current = expanded;
      const isDesktop = window.innerWidth >= 1024;
      const stickyTop = getStickyTop();
      if (section) {
        section.dataset.stickyTop = String(stickyTop);
      }

      if (!expanded) {
        runway.style.height = '';
        sticky.style.position = 'static';
        targetProgressRef.current = 1;
        currentProgressRef.current = 1;
        applyVisualState(1);
        if (!revealDoneRef.current) {
          revealDoneRef.current = true;
          setRevealDone(true);
        }
        return;
      }

      sticky.style.position = '';
      const stickyH = sticky.offsetHeight;
      const travel = isDesktop
        ? Math.round(window.innerHeight * 1.85)
        : Math.round(window.innerHeight * 1.2);
      runway.style.height = `${stickyH + travel}px`;

      const nextProgress = computeRawProgress();
      targetProgressRef.current = nextProgress;
      currentProgressRef.current = nextProgress;
      applyVisualState(nextProgress);
      const done = nextProgress >= 0.995;
      if (done !== revealDoneRef.current) {
        revealDoneRef.current = done;
        setRevealDone(done);
      }
    };

    const updateRunwayHeight = () => {
      applyMode(expandedModeRef.current);
    };

    expandedModeRef.current = true;
    updateRunwayHeight();

    const unregister = registerCdmoCatch({
      id: 'cdmo-global',
      getRunway: () => runwayRef.current,
      getSticky: () => stickyRef.current,
      getStickyTop,
      // Only re-arm the 4-stage map animation once the section is back below the viewport
      // so reversing direction mid-map never flashes the completed map blank
      getReexpandMinTop: () => Math.round(window.innerHeight * 0.72),
      applyMode,
      isExpanded: () => expandedModeRef.current,
    });

    const ro = new ResizeObserver(updateRunwayHeight);
    ro.observe(sticky);
    window.addEventListener('resize', updateRunwayHeight, { passive: true });
    return () => {
      unregister();
      ro.disconnect();
      window.removeEventListener('resize', updateRunwayHeight);
    };
  }, [isPreview]);

  // Pin title + map together via CSS sticky at uniform top gap; smoothly damp 4-stage reveal at 60fps
  useEffect(() => {
    if (isPreview) {
      targetProgressRef.current = 1;
      currentProgressRef.current = 1;
      revealDoneRef.current = true;
      setRevealDone(true);
      applyVisualState(1);
      return;
    }
    let rafId = 0;

    const computeTarget = () => {
      if (!expandedModeRef.current) return 1;
      const runway = runwayRef.current;
      const sticky = stickyRef.current;
      if (!runway || !sticky) return 0;
      const stickyTop =
        window.innerWidth >= 1024 ? CDMO_STICKY_TOP_DESKTOP : CDMO_STICKY_TOP_MOBILE;
      const runwayRect = runway.getBoundingClientRect();
      const maxTravel = Math.max(1, runwayRect.height - sticky.offsetHeight);
      const scrolled = stickyTop - runwayRect.top;
      // Begin map reveal right when the title + map block catches at stickyTop (uniform 40px below header),
      // so the catch point frames '전략적 글로벌 확장' cleanly before DASAN logo -> Taegeukgi -> World Map -> Arrows unfold
      const raw = scrolled / (maxTravel * 0.88);
      return Math.max(0, Math.min(1, raw));
    };

    const tick = () => {
      const target = targetProgressRef.current;
      const prev = currentProgressRef.current;
      const diff = target - prev;

      if (Math.abs(diff) < 0.001) {
        currentProgressRef.current = target;
        applyVisualState(target);
        const done = target >= 0.995;
        if (done !== revealDoneRef.current) {
          revealDoneRef.current = done;
          setRevealDone(done);
        }
        rafId = 0;
        return;
      }

      // Smooth damped interpolation so even notched mouse wheel clicks glide like silk
      const next = prev + diff * 0.085;
      currentProgressRef.current = next;
      applyVisualState(next);

      const done = next >= 0.995;
      if (done !== revealDoneRef.current) {
        revealDoneRef.current = done;
        setRevealDone(done);
      }

      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgressRef.current = computeTarget();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Initialize immediately on mount
    const initProgress = computeTarget();
    targetProgressRef.current = initProgress;
    currentProgressRef.current = initProgress;
    applyVisualState(initProgress);
    if (initProgress >= 0.995) {
      revealDoneRef.current = true;
      setRevealDone(true);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isPreview]);

  return (
    <section
      ref={sectionRef}
      id={isPreview ? undefined : 'cdmo-global'}
      data-sticky-top={CDMO_STICKY_TOP_DESKTOP}
      style={{ overflowAnchor: 'none' }}
      className={
        isPreview
          ? 'w-full mx-auto mt-8 mb-8 font-pretendard'
          : 'w-full max-w-[1580px] mx-auto mt-10 md:mt-28 lg:mt-44 mb-16 md:mb-20 font-pretendard'
      }
    >
      {/* Sticky Scroll Runway: Keeps Title + Map fixed together at uniform 40px below header while 1) DASAN Logo -> 2) Taegeukgi -> 3) World Map -> 4) Arrows & Flags reveal */}
      <div ref={runwayRef} className="relative w-full">
        <div
          ref={stickyRef}
          className={
            isPreview
              ? 'relative w-full bg-white p-0'
              : 'sticky top-[112px] lg:top-[136px] w-full bg-white p-0'
          }
        >
          {/* Title Header: '전략적 글로벌 확장' & subtitle rise smoothly together from bottom to top */}
          <div
            ref={titleGroupRef}
            className="text-center max-w-4xl mx-auto mb-4 md:mb-5 px-4"
          >
            {isPreview ? (
              <div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                  {title}
                </h2>
                <p className="mt-2.5 sm:mt-3 text-sm sm:text-base md:text-lg font-semibold text-[#107038] tracking-tight">
                  {subtitle}
                </p>
              </div>
            ) : (
              <MeltingTextLine active={titleActive} delayMs={0} durationMs={1150}>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                  {title}
                </h2>
                <p className="mt-2.5 sm:mt-3 text-sm sm:text-base md:text-lg font-semibold text-[#107038] tracking-tight">
                  {subtitle}
                </p>
              </MeltingTextLine>
            )}
          </div>

          {/* Map Canvas Aspect Ratio Box (1000:520 ratio matching "0 -16 1000 520" SVG so northern Russia is completely unclipped) */}
          <div
            className={
              isPreview
                ? 'relative w-full mx-auto overflow-hidden aspect-[1000/520]'
                : 'relative w-full mx-auto overflow-hidden aspect-[1000/520] lg:max-w-[clamp(640px,calc((100vh-260px)*1000/520),1580px)]'
            }
          >
            {/* Shared SVG gradients for all 29 teardrop map pins (1x1 opacity-0 ensures cross-browser url(#id) resolution) */}
            <svg className="absolute w-px h-px opacity-0 pointer-events-none overflow-hidden" aria-hidden="true">
              <defs>
                <linearGradient id="dasan-pin-silver" x1="25%" y1="0%" x2="75%" y2="100%">
                  <stop offset="0%" stopColor="#d1d6dd" />
                  <stop offset="48%" stopColor="#b4bcc6" />
                  <stop offset="100%" stopColor="#949da8" />
                </linearGradient>
                <linearGradient id="dasan-pin-green" x1="25%" y1="0%" x2="75%" y2="100%">
                  <stop offset="0%" stopColor="#1ca352" />
                  <stop offset="50%" stopColor="#107038" />
                  <stop offset="100%" stopColor="#0a4f27" />
                </linearGradient>
              </defs>
            </svg>

            {/* Stage 3: World Map ONLY radiates outward from Korea HQ */}
            <div
              ref={worldLayerRef}
              style={revealDone ? undefined : INITIAL_WORLD_STYLE}
              className="absolute inset-0 will-change-[transform,opacity,mask-image]"
            >
              {/* Real Pacific-Centered Political World Map SVG (그림 2 스타일) */}
              <img
                src="/world-map-pacific.svg?v=6"
                alt="Global Expansion World Map"
                className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
              />
            </div>

            {/* Stage 4: Flight / Trajectory Arrows shoot outward from Taegeukgi ONLY after World Map finishes spreading */}
            <svg
              ref={arrowsLayerRef}
              style={revealDone ? undefined : INITIAL_ARROWS_STYLE}
              className="absolute inset-0 w-full h-full pointer-events-none select-none z-10"
              viewBox="0 -16 1000 520"
              preserveAspectRatio="none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <style>{`
                @keyframes dasanDashFlow {
                  from { stroke-dashoffset: 0; }
                  to { stroke-dashoffset: -28; }
                }
                .dasan-arc-flow {
                  animation: dasanDashFlow 2.4s linear infinite;
                }
                @keyframes dasanPinRipple {
                  0% { transform: scale(0.85); opacity: 0.8; }
                  75%, 100% { transform: scale(1.6); opacity: 0; }
                }
                .dasan-pin-ripple {
                  animation: dasanPinRipple 1.2s cubic-bezier(0, 0, 0.2, 1) infinite;
                }
              `}</style>
              <defs>
                <marker
                  id="dasan-arrow-default"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6.2"
                  refY="4"
                  orient="auto"
                  markerUnits="userSpaceOnUse"
                >
                  <path d="M 0 0.9 L 7 4 L 0 7.1 L 1.6 4 Z" fill="#f97316" />
                </marker>
                <marker
                  id="dasan-arrow-active"
                  markerWidth="9.5"
                  markerHeight="9.5"
                  refX="7.2"
                  refY="4.75"
                  orient="auto"
                  markerUnits="userSpaceOnUse"
                >
                  <path d="M 0 1 L 8.2 4.75 L 0 8.5 L 1.9 4.75 Z" fill="#ea580c" />
                </marker>
              </defs>
              <g fill="none">
                {COUNTRY_ARCS.map((arc, idx) => {
                  const isActive = activeCountryId === arc.id;

                  return (
                    <path
                      key={`arc-${arc.id}`}
                      ref={(el) => {
                        arcPathRefs.current[idx] = el;
                      }}
                      d={revealDone ? arc.fullD : undefined}
                      className="dasan-arc-flow transition-opacity duration-300"
                      stroke={isActive ? '#ea580c' : '#f97316'}
                      strokeWidth={isActive ? 2.2 : 1.45}
                      strokeDasharray="4 3"
                      opacity={isActive ? 0.95 : activeCountryId ? 0.16 : 0.55}
                      markerEnd={isActive ? 'url(#dasan-arrow-active)' : 'url(#dasan-arrow-default)'}
                    />
                  );
                })}
              </g>
            </svg>

            {/* Stage 4 (Arrival): Teardrop Country Flag Pins bloom upward from each country coordinate as arrows arrive */}
            {filteredCountries.map((country, idx) => {
              const isSelected = selectedCountryId === country.id;
              const isActive = activeCountryId === country.id;
              return (
                <div
                  key={country.id}
                  data-global-interactive="true"
                  onClick={() => handleToggleCountry(country.id)}
                  className={`absolute -translate-x-1/2 -translate-y-full origin-bottom transition-all duration-200 ${
                    revealDone ? 'cursor-pointer pointer-events-auto' : 'pointer-events-none'
                  } ${
                    isActive
                      ? 'z-40 scale-125 opacity-100'
                      : activeCountryId
                      ? `${country.id === 'jp' ? 'z-[25]' : 'z-20'} opacity-45 hover:opacity-100 hover:z-30 hover:scale-120`
                      : `${country.id === 'jp' ? 'z-[25]' : 'z-20'} hover:z-30 hover:scale-120`
                  }`}
                  style={{ left: `${country.x}%`, top: `${toMapTopPct(country.y)}%` }}
                  onMouseEnter={() => setHoveredCountry(country)}
                  onMouseLeave={() => setHoveredCountry(null)}
                >
                  <div
                    ref={(el) => {
                      flagRevealRefs.current[idx] = el;
                    }}
                    style={revealDone ? undefined : INITIAL_COUNTRY_FLAG_STYLE}
                    className="relative flex flex-col items-center justify-end origin-bottom will-change-[transform,opacity]"
                  >
                    {/* Compact red radar ripple right at the pin tip when selected */}
                    {isSelected && (
                      <span className="absolute -bottom-0.5 left-0 right-0 mx-auto w-2.5 h-1.5 rounded-full bg-red-500/70 pointer-events-none dasan-pin-ripple" />
                    )}

                    {/* Premium Teardrop Flag Pin */}
                    <CountryFlagPin
                      code={country.id}
                      name={country.name}
                      variant={isActive ? 'active' : 'default'}
                    />

                    {/* Hover or Selected Country Card Popup */}
                    <div
                      className={`absolute ${
                        country.id === 'jp' || country.id === 'tw'
                          ? 'left-full ml-2 top-1/2 -translate-y-1/2'
                          : country.id === 'cn'
                          ? 'right-full mr-2 top-1/2 -translate-y-1/2'
                          : 'bottom-full mb-2 left-1/2 -translate-x-1/2'
                      } px-2.5 py-1.5 rounded-xl bg-white/95 backdrop-blur-xs text-slate-900 border border-slate-300/90 shadow-sm transition-all duration-200 pointer-events-none whitespace-nowrap z-50 ${
                        isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <FlagIcon code={country.id} name={country.name} className="w-5 h-3.5 rounded-[2px] object-cover border border-slate-200" />
                        <span>{country.name}</span>
                        <span className="text-[10px] text-slate-500 font-medium">({country.enName})</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Dedicated Korea HQ Layer (Unmasked): Stage 1 DASAN Logo -> Stage 2 Taegeukgi Teardrop Pin */}
            <div 
              className="absolute z-20 -translate-x-1/2 -translate-y-full pointer-events-auto"
              style={{ left: `${HQ_POINT.x}%`, top: `${HQ_TOP_PCT}%` }}
            >
              <div className="relative group flex flex-col items-center">
                {/* Stage 1: DASAN Logo appears FIRST (gray-bordered badge + sharp vector Pharmaceutical subtext) */}
                <div className="absolute bottom-full mb-1 sm:mb-1.5 pointer-events-none select-none flex justify-center">
                  <div
                    ref={dasanLogoRef}
                    style={revealDone ? undefined : INITIAL_LOGO_STYLE}
                    className={revealDone ? '' : 'will-change-[transform,opacity]'}
                  >
                    <span className="inline-flex items-center justify-center bg-white border border-slate-300 px-1.5 py-1 sm:px-2.5 sm:py-1.5 rounded-md sm:rounded-lg shadow-xs">
                      <svg
                        viewBox="2 16 1015 366"
                        className="w-[52px] h-[19px] sm:w-[74px] sm:h-[27px] md:w-[89px] md:h-[32px] shrink-0 block"
                        role="img"
                        aria-label="DASAN Pharmaceutical"
                      >
                        <image
                          href="/dasan_logo_new_1.png"
                          x="0"
                          y="0"
                          width="1024"
                          height="388"
                          preserveAspectRatio="xMidYMid meet"
                        />
                        {/* Mask faint rasterized subtext and render crisp vector typography */}
                        <rect x="0" y="308" width="620" height="80" fill="#ffffff" />
                        <text
                          x="4"
                          y="378"
                          fill="#1f2937"
                          fontSize="78"
                          fontWeight="700"
                          fontFamily="Pretendard, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
                          textLength="590"
                          lengthAdjust="spacingAndGlyphs"
                        >
                          Pharmaceutical
                        </text>
                      </svg>
                    </span>
                  </div>
                </div>

                {/* Stage 2: Taegeukgi (South Korea Flag) Premium Teardrop Pin appears SECOND */}
                <span
                  ref={koreaFlagRef}
                  style={revealDone ? undefined : INITIAL_FLAG_STYLE}
                  className="inline-flex items-end justify-center origin-bottom will-change-[transform,opacity]"
                >
                  <span className="inline-flex hover:scale-110 origin-bottom transition-transform cursor-pointer">
                    <CountryFlagPin
                      code="kr"
                      name="대한민국"
                      variant="hq"
                      sizeClass="w-[20px] h-[25px] sm:w-[30px] sm:h-[37.5px] md:w-[40px] md:h-[50px]"
                    />
                  </span>
                </span>

                {/* Headquarters Tooltip */}
                <div className="absolute top-full mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 backdrop-blur-xs text-slate-900 border border-slate-300/80 text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-sm whitespace-nowrap pointer-events-none z-30">
                  다산제약(대한민국)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
