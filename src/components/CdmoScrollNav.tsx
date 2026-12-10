'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { prepareCdmoForNavScroll } from '@/lib/cdmoScrollCatch';

export default function CdmoScrollNav() {
  const pathname = usePathname();
  const isEnglish = pathname?.startsWith('/en');
  const settleTimerRef = useRef<number | null>(null);

  const sections = useMemo(
    () => [
      {
        id: 'cdmo-intro',
        label: 'CDMO',
        activeColor:
          'bg-white border-2 border-gray-500 ring-[3px] ring-gray-400/30 shadow-[0_0_10px_rgba(107,114,128,0.45)]',
        inactiveColor:
          'bg-white border-[1.5px] border-gray-400 group-hover:border-2 group-hover:border-gray-500 group-hover:ring-[3px] group-hover:ring-gray-400/30',
        pingColor: 'bg-gray-400/25 border border-gray-400/40',
      },
      {
        id: 'cdmo-global',
        label: isEnglish ? 'Global Expansion' : '전략적 글로벌 확장',
        activeColor: 'bg-amber-400 ring-[3px] ring-amber-400/30 shadow-[0_0_10px_rgba(251,191,36,0.65)]',
        inactiveColor: 'bg-amber-400/70 group-hover:bg-amber-400 group-hover:ring-[3px] group-hover:ring-amber-400/30',
        pingColor: 'bg-amber-400/25 border border-amber-400/40',
      },
      {
        id: 'cdmo-solution',
        label: 'CDMO PROCESS',
        activeColor: 'bg-orange-500 ring-[3px] ring-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.65)]',
        inactiveColor: 'bg-orange-500/70 group-hover:bg-orange-500 group-hover:ring-[3px] group-hover:ring-orange-500/30',
        pingColor: 'bg-orange-500/25 border border-orange-500/40',
      },
      {
        id: 'cdmo-develop',
        label: 'What We Develop',
        activeColor: 'bg-red-500 ring-[3px] ring-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.65)]',
        inactiveColor: 'bg-red-500/70 group-hover:bg-red-500 group-hover:ring-[3px] group-hover:ring-red-500/30',
        pingColor: 'bg-red-500/25 border border-red-500/40',
      },
      {
        id: 'cdmo-why',
        label: 'WHY DASAN',
        activeColor: 'bg-brand-green ring-[3px] ring-brand-green/30 shadow-[0_0_10px_rgba(0,126,58,0.65)]',
        inactiveColor: 'bg-brand-green/70 group-hover:bg-brand-green group-hover:ring-[3px] group-hover:ring-brand-green/30',
        pingColor: 'bg-brand-green/25 border border-brand-green/40',
      },
      {
        id: 'cdmo-facility',
        label: 'Manufacturing Facility',
        activeColor: 'bg-sky-500 ring-[3px] ring-sky-500/30 shadow-[0_0_10px_rgba(14,165,233,0.65)]',
        inactiveColor: 'bg-sky-500/70 group-hover:bg-sky-500 group-hover:ring-[3px] group-hover:ring-sky-500/30',
        pingColor: 'bg-sky-500/25 border border-sky-500/40',
      },
    ],
    [isEnglish]
  );

  const [activeSection, setActiveSection] = useState('cdmo-intro');

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 80) {
        setActiveSection('cdmo-intro');
        return;
      }

      const threshold = window.innerHeight * 0.42;
      let current = sections[0].id;

      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = section.id;
        }
      }

      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, [sections]);

  const scrollToSection = (id: string) => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }

    if (id === 'cdmo-intro') {
      prepareCdmoForNavScroll(900);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    prepareCdmoForNavScroll(900);

    const getTargetTop = () => {
      const el = document.getElementById(id);
      if (!el) return null;
      const stickyTopAttr = el.dataset.stickyTop;
      if (stickyTopAttr) {
        const stickyTop = Number(stickyTopAttr) || 120;
        // Land cleanly into the pinned catch position (+16px) so the section sits framed & active
        return Math.max(0, el.getBoundingClientRect().top + window.scrollY - stickyTop + 16);
      }
      const headerOffset = id === 'cdmo-global' ? 104 : 120;
      return Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
    };

    const initialTop = getTargetTop();
    if (initialTop === null) return;

    window.scrollTo({ top: initialTop, behavior: 'smooth' });

    // Re-align once after top ScrollVideo finishes its 0.6s fullscreen expansion if layout shifted
    settleTimerRef.current = window.setTimeout(() => {
      const settledTop = getTargetTop();
      if (settledTop !== null && Math.abs(window.scrollY - settledTop) > 40) {
        window.scrollTo({ top: settledTop, behavior: 'smooth' });
      }
      settleTimerRef.current = null;
    }, 660);
  };

  return (
    <div className="fixed right-0 md:right-3 top-1/2 -translate-y-1/2 z-[95] hidden lg:flex [@media(max-height:520px)]:hidden flex-col items-center space-y-4 select-none pr-1">
      {sections.map((section) => {
        const isActive = activeSection === section.id;
        return (
          <div key={section.id} className="group relative flex items-center justify-end">
            {/* Hover Tooltip Label */}
            <span
              onClick={() => scrollToSection(section.id)}
              className="absolute right-full mr-3 px-3 py-1.5 rounded-lg text-xs font-black text-brand-blue bg-white border border-gray-150 shadow-sm opacity-0 translate-x-3 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:pointer-events-auto transition-all duration-300 whitespace-nowrap cursor-pointer hover:text-brand-green"
            >
              {section.label}
            </span>

            {/* Glowing Interactive Dot Indicator */}
            <button
              type="button"
              onClick={() => scrollToSection(section.id)}
              aria-label={`Scroll to ${section.label}`}
              className="relative w-6 h-6 flex items-center justify-center focus:outline-none cursor-pointer"
            >
              {/* Outer Pulsing Glow Circle for Active Section */}
              {isActive && (
                <span
                  className={`absolute w-6 h-6 rounded-full animate-ping duration-1000 pointer-events-none left-0 top-0 ${section.pingColor}`}
                />
              )}
              {/* Core dot with identical 10px -> 14px pixel diameter and 30% matching halo across all 6 sections */}
              <span
                className={`rounded-full transition-all duration-300 ${
                  isActive
                    ? `w-3.5 h-3.5 ${section.activeColor}`
                    : `w-2.5 h-2.5 group-hover:w-3.5 group-hover:h-3.5 ${section.inactiveColor}`
                }`}
              />
            </button>
          </div>
        );
      })}
    </div>
  );
}
