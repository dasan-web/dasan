'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

interface CdmoStickyCatchProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  /** Fraction of viewport height to gently hold the section pinned on desktop (e.g. 0.36 ~ 3-4 wheel ticks) */
  holdVh?: number;
  /** Minimum sticky top offset below fixed header (px) */
  minTop?: number;
  /** Maximum sticky top offset for vertically centering shorter sections (px) */
  maxTop?: number;
  /** Disable sticky runway (e.g. admin preview) */
  disabled?: boolean;
}

/**
 * Provides the same native CSS position:sticky scroll-catch feel as StrategicGlobalExpansion:
 * when scrolling down on desktop, each CDMO section gently pauses in the ideal viewing zone
 * for a short runway distance before releasing smoothly to the next section.
 */
export default function CdmoStickyCatch({
  id,
  children,
  className = '',
  holdVh = 0.38,
  minTop = 96,
  maxTop = 188,
  disabled = false,
}: CdmoStickyCatchProps) {
  const pathname = usePathname();
  const isManagement = pathname?.includes('/management');
  const isDisabled = disabled || isManagement;
  const runwayRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runway = runwayRef.current;
    const sticky = stickyRef.current;
    if (!runway || !sticky) return;

    if (isDisabled) {
      runway.style.height = '';
      sticky.style.top = '';
      delete runway.dataset.stickyTop;
      return;
    }

    const updateMetrics = () => {
      if (window.innerWidth < 1024) {
        runway.style.height = '';
        sticky.style.top = '';
        delete runway.dataset.stickyTop;
        return;
      }

      const vh = window.innerHeight;
      const stickyH = sticky.offsetHeight;
      // Vertically frame shorter sections near visual center below header; tall sections pin cleanly below navbar
      const idealTop = Math.round(
        Math.max(minTop, Math.min(maxTop, (vh - stickyH) * 0.38 + 44))
      );
      const holdPx = Math.round(vh * holdVh);

      sticky.style.top = `${idealTop}px`;
      runway.dataset.stickyTop = String(idealTop);
      runway.style.height = `${stickyH + holdPx}px`;
    };

    updateMetrics();
    const ro = new ResizeObserver(updateMetrics);
    ro.observe(sticky);
    window.addEventListener('resize', updateMetrics, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateMetrics);
    };
  }, [holdVh, minTop, maxTop, isDisabled]);

  return (
    <div ref={runwayRef} id={id} className={`relative w-full ${className}`}>
      <div ref={stickyRef} className={isDisabled ? 'w-full' : 'lg:sticky w-full'}>
        {children}
      </div>
    </div>
  );
}
