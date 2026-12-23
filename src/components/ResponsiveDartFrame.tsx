'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const DART_BASE_WIDTH = 750;
const DART_BASE_HEIGHT = 820;

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ResponsiveDartFrameProps {
  src: string;
  title?: string;
}

/**
 * Scales the fixed-width (750px) FSS DART disclosure iframe cleanly down on mobile
 * so the entire search panel and disclosure table fit horizontally with zero horizontal scroll,
 * while desktop (>= 750px container) keeps exact 1:1 750px native rendering.
 */
export default function ResponsiveDartFrame({
  src,
  title = '전자공시시스템 공시자료',
}: ResponsiveDartFrameProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useIsomorphicLayoutEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth;
      if (availableWidth > 0 && availableWidth < DART_BASE_WIDTH) {
        const next = Math.max(0.35, Math.floor((availableWidth / DART_BASE_WIDTH) * 1000) / 1000);
        setScale((prev) => (Math.abs(prev - next) > 0.002 ? next : prev));
      } else {
        setScale((prev) => (prev !== 1 ? 1 : prev));
      }
    };

    updateScale();
    const rafId = window.requestAnimationFrame(updateScale);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScale) : null;
    if (ro) ro.observe(el);
    window.addEventListener('resize', updateScale, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  const scaledHeight = Math.ceil(DART_BASE_HEIGHT * scale);

  return (
    <div className="w-full py-2 sm:py-4 bg-white">
      <div
        ref={outerRef}
        className="relative w-full max-w-[750px] mx-auto overflow-hidden border border-gray-200 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] bg-white"
        style={{ height: `${scaledHeight}px` }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: `${DART_BASE_WIDTH}px`,
            height: `${DART_BASE_HEIGHT}px`,
            transform: scale < 1 ? `scale(${scale})` : undefined,
          }}
        >
          <iframe
            src={src}
            title={title}
            name="IR"
            scrolling="no"
            frameBorder="0"
            className="w-full h-full border-0 overflow-hidden block"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
