'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { prepareCdmoForNavScroll } from '@/lib/cdmoScrollCatch';

export default function ScrollNav({ hideProducts = false }: { hideProducts?: boolean }) {
  const pathname = usePathname();
  const isEnglish = pathname?.startsWith('/en');

  const sections = useMemo(() => {
    const list = [
      { 
        id: 'hero', 
        label: isEnglish ? 'Intro' : '소개',
        activeColor: 'bg-white border-2 border-gray-500 ring-[3px] ring-gray-400/30 shadow-[0_0_10px_rgba(107,114,128,0.45)]',
        inactiveColor: 'bg-white border-[1.5px] border-gray-400 group-hover:border-2 group-hover:border-gray-500 group-hover:ring-[3px] group-hover:ring-gray-400/30',
        pingColor: 'bg-gray-400/25 border border-gray-400/40'
      },
      { 
        id: 'core-business', 
        label: isEnglish ? 'Core Business' : '주요 사업영역',
        activeColor: 'bg-amber-400 ring-[3px] ring-amber-400/30 shadow-[0_0_10px_rgba(251,191,36,0.65)]',
        inactiveColor: 'bg-amber-400/70 group-hover:bg-amber-400 group-hover:ring-[3px] group-hover:ring-amber-400/30',
        pingColor: 'bg-amber-400/25 border border-amber-400/40'
      },
      { 
        id: 'products', 
        label: isEnglish ? 'Product List' : '제품리스트',
        activeColor: 'bg-red-500 ring-[3px] ring-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.65)]',
        inactiveColor: 'bg-red-500/70 group-hover:bg-red-500 group-hover:ring-[3px] group-hover:ring-red-500/30',
        pingColor: 'bg-red-500/25 border border-red-500/40'
      },
      { 
        id: 'product-news', 
        label: isEnglish ? 'News (Press, Product)' : '뉴스(보도자료, 제품소식)',
        activeColor: 'bg-brand-green ring-[3px] ring-brand-green/30 shadow-[0_0_10px_rgba(0,126,58,0.65)]',
        inactiveColor: 'bg-brand-green/70 group-hover:bg-brand-green group-hover:ring-[3px] group-hover:ring-brand-green/30',
        pingColor: 'bg-brand-green/25 border border-brand-green/40'
      }
    ];
    if (hideProducts) {
      return list.filter(item => item.id !== 'products');
    }
    return list;
  }, [isEnglish, hideProducts]);

  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 80) {
        setActiveSection('hero');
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
    };
  }, [sections]);

  const scrollToSection = (id: string) => {
    prepareCdmoForNavScroll(900);
    const el = document.getElementById(id);
    if (el) {
      if (id === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      
      let targetTop: number;
      const elTop = el.getBoundingClientRect().top + window.scrollY;
      if (id === 'core-business') {
        // 주요 사업영역(320vh 스크롤 애니메이션) 클릭 시 Core Business가 완전히 펼쳐진 지점으로 부드럽게 이동
        targetTop = elTop + Math.max(0, el.offsetHeight - window.innerHeight) * 0.68;
      } else if (id === 'products') {
        // 제품리스트 섹션(320vh 스크롤 애니메이션) 클릭 시, 
        // 텍스트/알약 줌 애니메이션이 완료되어 제품 리스트가 완전히 보이는 지점으로 부드럽게 이동
        targetTop = elTop + Math.max(0, el.offsetHeight - window.innerHeight) * 0.92;
      } else if (el.dataset.stickyTop) {
        const stickyTop = Number(el.dataset.stickyTop) || 120;
        targetTop = Math.max(0, elTop - stickyTop + 16);
      } else {
        const headerOffset = 120;
        targetTop = Math.max(0, elTop - headerOffset);
      }

      window.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="fixed right-0 md:right-3 top-1/2 -translate-y-1/2 z-50 hidden lg:flex [@media(max-height:520px)]:hidden flex-col items-center space-y-4 select-none pr-1">
      {sections.map((section) => {
        const isActive = activeSection === section.id;
        return (
          <div 
            key={section.id} 
            className="group relative flex items-center justify-end"
          >
            {/* Hover Tooltip Label */}
            <span 
              onClick={() => scrollToSection(section.id)}
              className="absolute right-full mr-3 px-3 py-1.5 rounded-lg text-xs font-black text-brand-blue bg-white border border-gray-150 shadow-sm opacity-0 translate-x-3 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 group-hover:pointer-events-auto transition-all duration-300 whitespace-nowrap cursor-pointer hover:text-brand-green"
            >
              {section.label}
            </span>

            {/* Glowing Interactive Dot Indicator */}
            <button
              onClick={() => scrollToSection(section.id)}
              aria-label={`Scroll to ${section.label}`}
              className="relative w-6 h-6 flex items-center justify-center focus:outline-none cursor-pointer"
            >
              {/* Outer Pulsing Glow Circle for Active Section */}
              {isActive && (
                <span className={`absolute w-6 h-6 rounded-full animate-ping duration-1000 pointer-events-none left-0 top-0 ${section.pingColor}`} />
              )}
              {/* Core dot with identical 10px -> 14px pixel diameter and 30% matching halo across all dots */}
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
