'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { usePathname } from 'next/navigation';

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

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const titleEl = titleRef.current;
    const box = boxRef.current;
    if (!runway || !stage || !box) return;

    const mountedAt = performance.now();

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
    };
  }, [unexpandedHeight, borderRadius, hasCustomHero]);

  return (
    <div ref={runwayRef} className={`relative w-full ${className}`}>
      <div
        ref={stageRef}
        className="sticky top-0 w-full h-screen pointer-events-none select-none overflow-clip"
        style={{ zIndex: 40 }}
      >
        {/* Centered Page Heading / Custom Hero Content (stays crisp at z-10 while expanding video at z-20 glides over it) */}
        {(customHero || heroTitle) && (
          <div
            ref={titleRef}
            className="absolute inset-x-0 z-10 text-center px-4 pointer-events-auto"
            style={{ top: hasCustomHero ? '136px' : '189px' }}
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

        {/* Expanding Video Box (starts at exact initial rounded rect and fills 100% x 100vh on scroll) */}
        <div
          ref={boxRef}
          className="absolute z-20 overflow-hidden shadow-2xl bg-black border border-gray-200 pointer-events-auto"
          style={{
            left: '96px',
            top: '351px',
            width: 'calc(100% - 192px)',
            height: `${unexpandedHeight}px`,
            borderRadius,
          }}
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

  // 관리자 대시보드 미리보기 또는 isPreview 상태에서는 전체화면 확장을 비활성화하고 카드 내부에 고정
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

  // 뷰포트 기준 왼쪽 여백 및 상단 절대 위치를 계산하여 확장 시 100vw를 꽉 채우고 상단을 덮도록 함
  useEffect(() => {
    const updatePosition = () => {
      if (triggerRef.current) {
        setWindowHeight(window.innerHeight);
        setWindowWidth(window.innerWidth);
        const rect = triggerRef.current.getBoundingClientRect();
        setOffsetLeft(rect.left);
        setInitialTop(rect.top + window.scrollY);
        setIsReady(true);
      }
    };
    
    // 초기 로딩 후 한 번 더 계산되도록 약간의 지연을 줌
    setTimeout(updatePosition, 100);
    window.addEventListener('resize', updatePosition);

    // 탭 클릭 등 라우트 이동 시 이전 페이지의 스크롤 위치가 남아있어 
    // 즉시 확대 애니메이션이 실행되는 것을 방지하기 위해 500ms 동안 확대 차단
    const timer = setTimeout(() => {
      canExpandRef.current = true;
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
      window.removeEventListener('resize', updatePosition);
      clearTimeout(timer);
    };
  }, []);

  const { scrollY } = useScroll();

  // 스크롤 위치를 실시간 감지하여 상단에서 일정 지점 이상 스크롤되면 즉시 확대
  useMotionValueEvent(scrollY, "change", (latest) => {
    if (!canExpandRef.current) return; // 초기 로딩 중 애니메이션 방지

    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      // 컨테이너 상단이 헤더 밑(약 120px)으로 올라갈 때 확대
      if (rect.top <= 120) {
        if (!isExpandedRef.current) {
          isExpandedRef.current = true;
          setIsExpanded(true);
          setExpandedScrollY(latest); // 확대되는 순간의 스크롤 위치 저장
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

  let currentPadding = 24;
  if (windowWidth >= 1024) currentPadding = 96;
  else if (windowWidth >= 768) currentPadding = 64;

  const unexpandedWidth = windowWidth > 0 ? (windowWidth - currentPadding * 2) : 1200;

  // 가운데 정렬을 위한 x 좌표 이동값 계산
  const centerOffsetX = windowWidth > 0 ? (windowWidth - unexpandedWidth) / 2 - offsetLeft : 0;

  // 브라우저 크기 계산 전에는 애니메이션(너비 변동)을 방지하기 위해 빈 영역 렌더링
  if (windowWidth === 0) {
    return (
      <div ref={triggerRef} className={`w-full flex flex-col mb-0 ${className}`} style={{ height: `${unexpandedHeight}px` }}></div>
    );
  }

  return (
    <div ref={triggerRef} className={`w-full flex flex-col ${className}`}>
      <motion.div 
        ref={containerRef} 
        // 전체화면 시 상단 헤더(z-50)를 완전히 덮어버릴 수 있도록 확장 시에만 z-index를 90으로 상향
        className={`relative w-full mb-0 ${isExpanded ? 'z-[90]' : 'z-40'}`}
        // 확대되는 순간의 뷰포트 최상단에 정확히 일치하도록 marginTop 동적 계산
        animate={{ marginTop: isExpanded ? `${expandedScrollY - initialTop}px` : '0px' }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      >
        <motion.div 
          initial={{ height: `${unexpandedHeight}px`, width: '100%', borderRadius, border: '1px solid #E5E7EB' }}
          animate={{
            width: isExpanded ? '100vw' : (windowWidth > 0 ? `${unexpandedWidth}px` : '100%'),
            // 화면 전체를 완전히 덮되, 영상 원본 비율(16:9)이 깨져서 위아래가 잘리지 않도록 동적 픽셀 높이 계산
            height: isExpanded ? (windowHeight > 0 ? `${Math.max(windowHeight, windowWidth * 9 / 16)}px` : '100vh') : `${unexpandedHeight}px`,
            borderRadius: isExpanded ? '0rem' : borderRadius,
            border: isExpanded ? '0px solid transparent' : '1px solid #E5E7EB',
            x: isExpanded ? -offsetLeft : centerOffsetX,
          }}
          transition={{ duration: isReady ? 0.6 : 0, ease: "easeInOut" }}
          className="overflow-hidden shadow-2xl bg-black relative z-[40]"
        >
          <video 
            className={`w-full h-full object-cover`} 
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
