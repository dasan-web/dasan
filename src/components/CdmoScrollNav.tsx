'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { usePathname } from 'next/navigation';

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
          'bg-white border-2 border-gray-400 shadow-[0_0_12px_rgba(255,255,255,0.9)] ring-2 ring-gray-400/50',
        inactiveColor: 'bg-white/70 border border-gray-400/60 shadow-2xs hover:bg-white',
        pingColor: 'bg-white/40 border border-gray-300',
      },
      {
        id: 'cdmo-global',
        label: isEnglish ? 'Global Expansion' : '전략적 글로벌 확장',
        activeColor: 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.9)] ring-2 ring-amber-300',
        inactiveColor: 'bg-amber-400/60 hover:bg-amber-400',
        pingColor: 'bg-amber-400/30 border border-amber-300',
      },
      {
        id: 'cdmo-solution',
        label: 'CDMO PROCESS',
        activeColor: 'bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.85)] ring-2 ring-orange-400',
        inactiveColor: 'bg-orange-500/60 hover:bg-orange-500',
        pingColor: 'bg-orange-500/30 border border-orange-400',
      },
      {
        id: 'cdmo-develop',
        label: 'What We Develop',
        activeColor: 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.9)] ring-2 ring-red-400',
        inactiveColor: 'bg-red-500/60 hover:bg-red-500',
        pingColor: 'bg-red-500/30 border border-red-400',
      },
      {
        id: 'cdmo-why',
        label: 'WHY DASAN',
        activeColor: 'bg-brand-green shadow-green-glow ring-2 ring-green-400',
        inactiveColor: 'bg-brand-green/60 hover:bg-brand-green',
        pingColor: 'bg-brand-green/25 border border-brand-green/35',
      },
      {
        id: 'cdmo-facility',
        label: 'Manufacturing Facility',
        activeColor: 'bg-sky-500 shadow-[0_0_12px_rgba(14,165,233,0.85)] ring-2 ring-sky-400',
        inactiveColor: 'bg-sky-500/60 hover:bg-sky-500',
        pingColor: 'bg-sky-500/30 border border-sky-400',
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const getTargetTop = () => {
      const el = document.getElementById(id);
      if (!el) return null;
      const headerOffset = id === 'cdmo-global' ? 110 : 120;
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
    <div className="fixed right-0 md:right-3 top-1/2 -translate-y-1/2 z-[95] flex flex-col items-center space-y-4 select-none pr-1">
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
              {/* Core dot with customized colors */}
              <span
                className={`w-2.5 h-2.5 rounded-full transition-all duration-350 ${
                  isActive
                    ? `${section.activeColor} scale-125`
                    : `${section.inactiveColor} hover:scale-110`
                }`}
              />
            </button>
          </div>
        );
      })}
    </div>
  );
}
