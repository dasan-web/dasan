'use client';

import React, { useRef, useEffect, useLayoutEffect, useState } from 'react';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { usePathname } from 'next/navigation';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ScrollVideoProps {
  src?: string;
  poster?: string;
  unexpandedHeight?: number;
  borderRadius?: string;
  className?: string;
  isPreview?: boolean;
  onExpandChange?: (expanded: boolean) => void;
  /** Pin the initial viewport in place from scrollY=0 and smoothly expand video to fullscreen as the user scrolls down */
  stickyExpand?: boolean;
  /** Optional centered page heading rendered inside the pinned hero stage above the video (used with stickyExpand) */
  heroTitle?: string;
  /** Optional custom header content (title, tab bar, slogan) rendered inside the pinned hero stage above the video */
  heroContent?: React.ReactNode;
  /** Standard React children slot for custom hero header content above the video (used with stickyExpand) */
  children?: React.ReactNode;
}

function StickyExpandScrollVideo({
  src = '/20260714.mp4',
  poster = '/poster_overview.jpg',
  unexpandedHeight = 500,
  borderRadius = '2rem',
  className = '',
  onExpandChange,
  heroTitle,
  heroContent,
  children,
}: ScrollVideoProps) {
  const customHero = children ?? heroContent;
  const hasCustomHero = Boolean(customHero);

  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const onExpandChangeRef = useRef(onExpandChange);
  onExpandChangeRef.current = onExpandChange;
  const expandedReportedRef = useRef(false);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const rafRef = useRef<number>(0);

  const metricsRef = useRef({
    headerH: 108,
    vh: 1080,
    vw: 1912,
    travel: 1180,
    initLeft: 92,
    initTop: 351,
    initW: 1728,
    initH: unexpandedHeight,
    initRadius: 32,
  });

  useIsomorphicLayoutEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const titleEl = titleRef.current;
    const box = boxRef.current;
    if (!runway || !stage || !box) return;

    const mountedAt = performance.now();

    const clearDesktopInlineStyles = () => {
      runway.style.marginTop = '';
      runway.style.height = '';
      stage.style.zIndex = '';
      if (titleEl) {
        titleEl.style.top = '';
        titleEl.style.pointerEvents = '';
      }
      box.style.left = '';
      box.style.top = '';
      box.style.width = '';
      box.style.height = '';
      box.style.borderRadius = borderRadius;
      box.style.borderWidth = '';
    };

    const parseRadiusPx = (r: string) => {
      const trimmed = r.trim();
      if (trimmed.endsWith('rem')) return parseFloat(trimmed) * 16;
      if (trimmed.endsWith('px')) return parseFloat(trimmed);
      return 32;
    };

    const applyFrame = (p: number) => {
      const m = metricsRef.current;
      // 0.00 -> 0.78: smooth continuous expansion from initial rounded box to full 100% x 100vh
      // 0.78 -> 1.00: brief fullscreen hold before scrolling smoothly into the next section
      const expandRaw = Math.max(0, Math.min(1, p / 0.78));
      const t = 1 - Math.pow(1 - expandRaw, 2.2);

      const left = m.initLeft * (1 - t);
      const top = m.initTop * (1 - t);
      const width = m.initW + (m.vw - m.initW) * t;
      const height = m.initH + (m.vh - m.initH) * t;
      const radius = m.initRadius * (1 - t);

      box.style.left = `${left.toFixed(2)}px`;
      box.style.top = `${top.toFixed(2)}px`;
      box.style.width = `${width.toFixed(2)}px`;
      box.style.height = `${height.toFixed(2)}px`;
      box.style.borderRadius = `${radius.toFixed(2)}px`;
      box.style.borderWidth = t > 0.92 ? '0px' : '1px';

      // Keep titleEl permanently at full opacity (z-10) so the expanding opaque video (z-20)
      // glides cleanly over it on scroll down and uncovers it immediately on scroll back up —
      // preventing any invisible/blank header state or Windows GPU compositing layer drop.
      if (titleEl) {
        titleEl.style.pointerEvents = expandRaw < 0.08 ? 'auto' : 'none';
      }

      // Keep stage below fixed Header (z-50) while video top is below the header so GNB mega-menus stay on top;
      // seamlessly elevate to z-[90] once the expanding video glides across the header line (and drop back once exited).
      const runwayRect = runway.getBoundingClientRect();
      const exitedAbove = runwayRect.bottom <= m.headerH + 4;
      const coversHeader = !exitedAbove && top < m.headerH - 2;
      stage.style.zIndex = coversHeader ? '90' : '40';

      const isExpandedNow = expandRaw >= 0.85 || p >= 0.85;
      if (isExpandedNow !== expandedReportedRef.current) {
        expandedReportedRef.current = isExpandedNow;
        onExpandChangeRef.current?.(isExpandedNow);
      }
    };

    const computeMetrics = () => {
      if (window.innerWidth < 768) {
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
        clearDesktopInlineStyles();
        if (!expandedReportedRef.current) {
          expandedReportedRef.current = true;
          onExpandChangeRef.current?.(true);
        }
        return;
      }

      const headerEl = document.getElementById('main-header');
      const headerH = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 108;
      const vh = window.innerHeight;
      const vw = stage.clientWidth || document.documentElement.clientWidth || window.innerWidth;

      let padX = 24;
      if (vw >= 1024) padX = 96;
      else if (vw >= 768) padX = 64;

      const initW = Math.max(280, vw - padX * 2);
      const initLeft = Math.max(0, (vw - initW) / 2);

      const isTallDesktop = vh >= 900;
      let titleTop: number;
      let initTop: number;

      if (hasCustomHero && titleEl) {
        titleTop = headerH + (isTallDesktop ? 28 : 16);
        const contentH = Math.max(160, Math.round(titleEl.offsetHeight));
        initTop = titleTop + contentH + (isTallDesktop ? 26 : 16);
      } else {
        // Match exact initial visual placement from the CDMO desktop reference (header 108 -> title 189 -> video 351)
        titleTop = headerH + (isTallDesktop ? 81 : Math.round(Math.max(24, vh * 0.055)));
        initTop = headerH + (isTallDesktop ? 243 : Math.round(Math.max(104, vh * 0.175)));
      }

      const maxFitH = Math.max(260, vh - initTop - 28);
      const initH = Math.min(unexpandedHeight, maxFitH);

      const travel = Math.round(vh * 1.05);

      metricsRef.current = {
        headerH,
        vh,
        vw,
        travel,
        initLeft,
        initTop,
        initW,
        initH,
        initRadius: parseRadiusPx(borderRadius),
      };

      // Pull runway up by headerH so runway top sits at document y=0 and sticky stage locks at top:0 from scrollY=0!
      runway.style.marginTop = `-${headerH}px`;
      runway.style.height = `${vh + travel}px`;

      if (titleEl) {
        titleEl.style.top = `${titleTop}px`;
      }

      const runwayRect = runway.getBoundingClientRect();
      const rawP = window.scrollY <= 1
        ? 0
        : Math.max(0, Math.min(1, -runwayRect.top / Math.max(1, travel)));
      targetProgressRef.current = rawP;
      currentProgressRef.current = rawP;
      applyFrame(rawP);
    };

    const tick = () => {
      const target = targetProgressRef.current;
      const prev = currentProgressRef.current;
      const diff = target - prev;

      if (Math.abs(diff) < 0.001) {
        currentProgressRef.current = target;
        applyFrame(target);
        rafRef.current = 0;
        return;
      }

      // Smooth damped interpolation so mouse-wheel ticks zoom cleanly without sluggish lag
      const next = prev + diff * 0.22;
      currentProgressRef.current = next;
      applyFrame(next);
      rafRef.current = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (window.innerWidth < 768) return;
      const m = metricsRef.current;
      const runwayRect = runway.getBoundingClientRect();
      const rawP = window.scrollY <= 1
        ? 0
        : Math.max(0, Math.min(1, -runwayRect.top / Math.max(1, m.travel)));

      // If ScrollToTop resets scroll to 0 right after navigation/reload, snap immediately without spring bounce
      if (rawP === 0 && performance.now() - mountedAt < 400) {
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
        targetProgressRef.current = 0;
        currentProgressRef.current = 0;
        applyFrame(0);
        return;
      }

      targetProgressRef.current = rawP;
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    computeMetrics();
    const initRaf = requestAnimationFrame(computeMetrics);
    const headerEl = document.getElementById('main-header');
    const ro = new ResizeObserver(computeMetrics);
    ro.observe(document.documentElement);
    if (headerEl) ro.observe(headerEl);
    if (titleEl) ro.observe(titleEl);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', computeMetrics, { passive: true });

    return () => {
      cancelAnimationFrame(initRaf);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', computeMetrics);
      clearDesktopInlineStyles();
    };
  }, [unexpandedHeight, borderRadius, hasCustomHero]);

  return (
    <div
      ref={runwayRef}
      className={`relative w-full max-md:pt-8 max-md:pb-2 max-md:px-5 ${className}`}
    >
      <div
        ref={stageRef}
        className="w-full md:sticky md:top-0 md:h-screen md:pointer-events-none select-none md:overflow-clip md:z-40"
      >
        {/* Centered Page Heading / Custom Hero Content (mobile: static compact flow; desktop: z-10 under expanding video) */}
        {(customHero || heroTitle) && (
          <div
            ref={titleRef}
            className={`text-center max-md:mb-6 md:absolute md:inset-x-0 md:z-10 md:px-4 md:pointer-events-auto ${
              hasCustomHero ? 'md:top-[136px]' : 'md:top-[189px]'
            }`}
          >
            {customHero ? (
              customHero
            ) : (
              <h2 className="text-3xl md:text-4xl font-black text-brand-blue tracking-tight text-center">
                {heroTitle}
              </h2>
            )}
          </div>
        )}

        {/* Video Box (mobile: pure CSS 4:3 from frame 0 with zero SSR flash; desktop: smooth sticky expansion) */}
        <div
          ref={boxRef}
          className="w-full aspect-[4/3] md:aspect-auto md:absolute md:z-20 md:left-24 md:top-[351px] md:w-[calc(100%-192px)] md:h-[500px] overflow-hidden shadow-xl md:shadow-2xl bg-black border border-gray-200 pointer-events-auto"
          style={{ borderRadius }}
        >
          <video
            className="w-full h-full object-cover"
            src={src}
            poster={poster}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
        </div>
      </div>
    </div>
  );
}

function LegacyExpandScrollVideo({
  src,
  poster,
  unexpandedHeight,
  borderRadius,
  className,
  onExpandChange,
}: {
  src: string;
  poster: string;
  unexpandedHeight: number;
  borderRadius: string;
  className: string;
  onExpandChange?: (expanded: boolean) => void;
}) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [offsetLeft, setOffsetLeft] = useState(0);
  const [initialTop, setInitialTop] = useState(0);
  const [windowHeight, setWindowHeight] = useState(0);
  const [windowWidth, setWindowWidth] = useState(0);

  const [isExpanded, setIsExpanded] = useState(false);
  const isExpandedRef = useRef(false);
  const onExpandChangeRef = useRef(onExpandChange);
  onExpandChangeRef.current = onExpandChange;
  const [expandedScrollY, setExpandedScrollY] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const canExpandRef = useRef(false);

  // 뷰포트 기준 왼쪽 여백 및 상단 절대 위치를 계산하여 확장 시 100vw를 꽉 채우고 상단을 덮도록 함 (PC 전용, 모바일은 확대 비활성화)
  useEffect(() => {
    const updatePosition = () => {
      if (triggerRef.current) {
        const w = window.innerWidth;
        setWindowHeight(window.innerHeight);
        setWindowWidth(w);
        if (w < 768 && isExpandedRef.current) {
          isExpandedRef.current = false;
          setIsExpanded(false);
          onExpandChangeRef.current?.(false);
        }
        const rect = triggerRef.current.getBoundingClientRect();
        setOffsetLeft(rect.left);
        setInitialTop(rect.top + window.scrollY);
        setIsReady(true);
      }
    };

    const posTimer = setTimeout(updatePosition, 100);
    window.addEventListener('resize', updatePosition);

    const timer = setTimeout(() => {
      canExpandRef.current = true;
      if (window.innerWidth < 768) return;
      if (triggerRef.current && window.scrollY > 0) {
        const rect = triggerRef.current.getBoundingClientRect();
        if (rect.top <= 120 && !isExpandedRef.current) {
          isExpandedRef.current = true;
          setIsExpanded(true);
          setExpandedScrollY(window.scrollY);
          onExpandChangeRef.current?.(true);
        }
      }
    }, 500);

    return () => {
      clearTimeout(posTimer);
      window.removeEventListener('resize', updatePosition);
      clearTimeout(timer);
    };
  }, []);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (!canExpandRef.current || window.innerWidth < 768) return;

    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      if (rect.top <= 120) {
        if (!isExpandedRef.current) {
          isExpandedRef.current = true;
          setIsExpanded(true);
          setExpandedScrollY(latest);
          onExpandChangeRef.current?.(true);
        }
      } else {
        if (isExpandedRef.current) {
          isExpandedRef.current = false;
          setIsExpanded(false);
          onExpandChangeRef.current?.(false);
        }
      }
    }
  });

  if (windowWidth === 0 || windowWidth < 768) {
    return (
      <div ref={triggerRef} className={`w-full flex flex-col ${className}`}>
        <div
          className="w-full aspect-[4/3] md:aspect-auto md:h-[500px] overflow-hidden shadow-xl md:shadow-2xl bg-black border border-gray-200 relative z-20"
          style={{ borderRadius }}
        >
          <video
            className="w-full h-full object-cover"
            src={src}
            poster={poster}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
        </div>
      </div>
    );
  }

  let currentPadding = 24;
  if (windowWidth >= 1024) currentPadding = 96;
  else if (windowWidth >= 768) currentPadding = 64;

  const unexpandedWidth = windowWidth > 0 ? (windowWidth - currentPadding * 2) : 1200;
  const centerOffsetX = windowWidth > 0 ? (windowWidth - unexpandedWidth) / 2 - offsetLeft : 0;

  return (
    <div ref={triggerRef} className={`w-full flex flex-col ${className}`}>
      <motion.div
        ref={containerRef}
        className={`relative w-full mb-0 ${isExpanded ? 'z-[90]' : 'z-40'}`}
        animate={{ marginTop: isExpanded ? `${expandedScrollY - initialTop}px` : '0px' }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      >
        <motion.div
          initial={{ height: `${unexpandedHeight}px`, width: '100%', borderRadius, border: '1px solid #E5E7EB' }}
          animate={{
            width: isExpanded ? '100vw' : (windowWidth > 0 ? `${unexpandedWidth}px` : '100%'),
            height: isExpanded ? (windowHeight > 0 ? `${Math.max(windowHeight, windowWidth * 9 / 16)}px` : '100vh') : `${unexpandedHeight}px`,
            borderRadius: isExpanded ? '0rem' : borderRadius,
            border: isExpanded ? '0px solid transparent' : '1px solid #E5E7EB',
            x: isExpanded ? -offsetLeft : centerOffsetX,
          }}
          transition={{ duration: isReady ? 0.6 : 0, ease: "easeInOut" }}
          className="overflow-hidden shadow-2xl bg-black relative z-[40]"
        >
          <video
            className="w-full h-full object-cover"
            src={src}
            poster={poster}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function ScrollVideo({
  src = '/20260714.mp4',
  poster = '/poster_overview.jpg',
  unexpandedHeight = 500,
  borderRadius = '2rem',
  className = '',
  isPreview = false,
  onExpandChange,
  stickyExpand = false,
  heroTitle,
  heroContent,
  children,
}: ScrollVideoProps = {}) {
  const pathname = usePathname();
  const isManagement = pathname?.includes('/management');
  const disabled = isPreview || isManagement;

  if (disabled) {
    return (
      <div className={`w-full rounded-2xl overflow-hidden shadow-sm bg-black border border-gray-200 relative aspect-video ${className}`}>
        <video
          className="w-full h-full object-cover"
          src={src}
          poster={poster}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        />
      </div>
    );
  }

  if (stickyExpand) {
    return (
      <StickyExpandScrollVideo
        src={src}
        poster={poster}
        unexpandedHeight={unexpandedHeight}
        borderRadius={borderRadius}
        className={className}
        onExpandChange={onExpandChange}
        heroTitle={heroTitle}
        heroContent={heroContent}
      >
        {children}
      </StickyExpandScrollVideo>
    );
  }

  return (
    <LegacyExpandScrollVideo
      src={src}
      poster={poster}
      unexpandedHeight={unexpandedHeight}
      borderRadius={borderRadius}
      className={className}
      onExpandChange={onExpandChange}
    />
  );
}
