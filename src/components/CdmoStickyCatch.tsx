'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { registerCdmoCatch } from '@/lib/cdmoScrollCatch';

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
  /** Only catch when scrolling downward; scrolling upward glides cleanly without sticking */
  downOnly?: boolean;
  /** Disable sticky runway (e.g. admin preview) */
  disabled?: boolean;
}

/**
 * Provides native CSS position:sticky scroll-catch feel:
 * when scrolling down on desktop, each section gently pauses in the viewing zone
 * for a short runway distance before releasing smoothly to the next section.
 * When `downOnly` is true, scrolling upward collapses the runway atomically with
 * 0px visual shift so upward scrolling never gets caught.
 */
export default function CdmoStickyCatch({
  id,
  children,
  className = '',
  holdVh = 0.38,
  minTop = 96,
  maxTop = 188,
  downOnly = false,
  disabled = false,
}: CdmoStickyCatchProps) {
  const pathname = usePathname();
  const isManagement = pathname?.includes('/management');
  const isDisabled = disabled || isManagement;
  const runwayRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const expandedRef = useRef(true);
  const idealTopRef = useRef(minTop);

  useEffect(() => {
    const runway = runwayRef.current;
    const sticky = stickyRef.current;
    if (!runway || !sticky) return;

    if (isDisabled) {
      expandedRef.current = false;
      runway.style.height = '';
      sticky.style.top = '';
      delete runway.dataset.stickyTop;
      return;
    }

    const applyMode = (expanded: boolean) => {
      expandedRef.current = expanded;

      if (window.innerWidth < 1024 || window.innerHeight < 540) {
        runway.style.height = '';
        sticky.style.top = '';
        delete runway.dataset.stickyTop;
        return;
      }

      const vh = window.innerHeight;
      const stickyH = sticky.offsetHeight;
      const idealTop = Math.round(
        Math.max(minTop, Math.min(maxTop, (vh - stickyH) * 0.38 + 44))
      );
      idealTopRef.current = idealTop;
      runway.dataset.stickyTop = String(idealTop);

      if (downOnly && !expanded) {
        runway.style.height = '';
        sticky.style.top = '';
        sticky.style.position = 'static';
        return;
      }

      const holdPx = Math.round(vh * holdVh);
      sticky.style.position = '';
      sticky.style.top = `${idealTop}px`;
      runway.style.height = `${stickyH + holdPx}px`;
    };

    const updateMetrics = () => {
      applyMode(downOnly ? expandedRef.current : true);
    };

    expandedRef.current = true;
    updateMetrics();

    const unregister = downOnly
      ? registerCdmoCatch({
          id,
          getRunway: () => runwayRef.current,
          getSticky: () => stickyRef.current,
          getStickyTop: () => idealTopRef.current,
          applyMode,
          isExpanded: () => expandedRef.current,
        })
      : undefined;

    const ro = new ResizeObserver(updateMetrics);
    ro.observe(sticky);
    window.addEventListener('resize', updateMetrics, { passive: true });
    return () => {
      unregister?.();
      ro.disconnect();
      window.removeEventListener('resize', updateMetrics);
    };
  }, [id, holdVh, minTop, maxTop, downOnly, isDisabled]);

  return (
    <div
      ref={runwayRef}
      id={id}
      style={downOnly ? { overflowAnchor: 'none' } : undefined}
      className={`relative w-full ${className}`}
    >
      <div ref={stickyRef} className={isDisabled ? 'w-full' : 'lg:sticky w-full'}>
        {children}
      </div>
    </div>
  );
}
