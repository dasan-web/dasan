'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Globe, Search, ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { navigationData } from '@/lib/navigation';

export default function Header() {
  const pathname = usePathname();
  const isEnglish = pathname.startsWith('/en');
  const isManagement = pathname.startsWith('/management');
  const basePath = isEnglish ? '/en' : '';

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMobileGrand, setActiveMobileGrand] = useState<string | null>(null);
  const [activeMobileMajor, setActiveMobileMajor] = useState<string | null>(null);
  const [activeGrand, setActiveGrand] = useState<string | null>(null);
  const [hoveredGrand, setHoveredGrand] = useState<string | null>(null);
  const [lastOpenGrandName, setLastOpenGrandName] = useState<string | null>(null);
  const [textSlideDir, setTextSlideDir] = useState<number>(0);
  const [isEngPopupOpen, setIsEngPopupOpen] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const navItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevOpenIdxRef = useRef<number>(-1);
  const [navOffsets, setNavOffsets] = useState<number[]>([]);
  const [navWidth, setNavWidth] = useState<number>(0);

  const [hiddenSlugs, setHiddenSlugs] = useState<string[]>(['business/finished/pharmacy', 'about/location']);

  // Fetch hidden menus on mount (skip on management routes)
  useEffect(() => {
    if (isManagement) return;
    fetch('/api/navigation/hidden', { cache: 'no-store' })
      .then(res => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type');
        if (ct && ct.includes('application/json')) return res.json();
        return null;
      })
      .then(data => {
        if (data && Array.isArray(data.hiddenKeys)) {
          setHiddenSlugs(data.hiddenKeys);
        }
      })
      .catch(err => console.error('Failed to load hidden menus:', err));
  }, []);

  // Filter GNB menu dynamically based on DB hidden state
  const getFilteredNavigation = () => {
    return navigationData
      .filter(grand => {
        const relativeGrandLink = grand.link.replace(/^\//, '');
        return !hiddenSlugs.includes(relativeGrandLink);
      })
      .map(grand => {
        const filteredMajors = grand.majors
          .map(major => {
            const filteredSubMenus = major.subMenus.filter(sub => {
              const relativeLink = sub.link.replace(/^\//, '');
              return !hiddenSlugs.includes(relativeLink);
            });
            return { ...major, subMenus: filteredSubMenus };
          })
          .filter(major => (major.link || major.subMenus.length > 0));
        return { ...grand, majors: filteredMajors };
      })
      .filter(grand => grand.majors.length > 0);
  };

  const filteredNavigation = getFilteredNavigation();

  // 상단 메뉴(Company, Innovation, Product, CDMO, Connect)의 실제 좌측 위치 측정 (드롭다운 컬럼 정렬용)
  useEffect(() => {
    const measure = () => {
      const navEl = navRef.current;
      if (!navEl) return;
      const navRect = navEl.getBoundingClientRect();
      if (navRect.width === 0) return;
      const offsets = filteredNavigation.map((_, idx) => {
        const itemEl = navItemRefs.current[idx];
        if (!itemEl) return 0;
        return Math.round(itemEl.getBoundingClientRect().left - navRect.left);
      });
      const measuredWidth = Math.round(navRect.width);
      setNavWidth((prev) => (prev === measuredWidth ? prev : measuredWidth));
      setNavOffsets((prev) =>
        prev.length === offsets.length && prev.every((v, i) => v === offsets[i])
          ? prev
          : offsets
      );
    };

    measure();
    window.addEventListener('resize', measure);
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(measure);
    }
    return () => window.removeEventListener('resize', measure);
  }, [hiddenSlugs, isEnglish, filteredNavigation.length]);

  const dropdownWidthPx = Math.max(700, navWidth + 80);
  const dropdownGridColumns = (() => {
    const count = filteredNavigation.length;
    if (navOffsets.length === count && count > 1 && navOffsets[count - 1] > 0) {
      const tracks: string[] = [];
      for (let i = 0; i < count - 1; i++) {
        const width = Math.max(80, navOffsets[i + 1] - navOffsets[i]);
        tracks.push(`${width}px`);
      }
      tracks.push('minmax(0, 1fr)');
      return tracks.join(' ');
    }
    return `repeat(${Math.max(1, count)}, minmax(0, 1fr))`;
  })();

  const openGrandName = hoveredGrand ?? activeGrand;
  const openGrandIdx = openGrandName
    ? filteredNavigation.findIndex(
        (g) => g.name === openGrandName && g.majors.some((m) => m.subMenus && m.subMenus.length > 0)
      )
    : -1;
  const openGrand = openGrandIdx >= 0 ? filteredNavigation[openGrandIdx] : null;
  const isSharedDropdownOpen = Boolean(openGrand);

  const displayedGrandIdx = openGrand
    ? openGrandIdx
    : lastOpenGrandName
    ? filteredNavigation.findIndex(
        (g) => g.name === lastOpenGrandName && g.majors.some((m) => m.subMenus && m.subMenus.length > 0)
      )
    : -1;
  const displayedGrand = displayedGrandIdx >= 0 ? filteredNavigation[displayedGrandIdx] : null;
  const displayedStartColIdx = displayedGrand
    ? Math.min(displayedGrandIdx, Math.max(0, filteredNavigation.length - displayedGrand.majors.length))
    : 0;

  // Close menus and log visit on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);

    if (!pathname.startsWith('/management')) {
      fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: pathname }),
      }).catch(err => console.error('Failed to load visit:', err));
    }
  }, [pathname]);

  // Close menu on scroll or click outside
  useEffect(() => {
    const handleScroll = () => {
      if (activeGrand) setActiveGrand(null);
    };
    const handleClickOutside = (e: MouseEvent) => {
      const header = document.getElementById('main-header');
      if (header && !header.contains(e.target as Node)) {
        if (activeGrand) setActiveGrand(null);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeGrand]);

  // Close ENG updating popup on Escape key
  useEffect(() => {
    if (!isEngPopupOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsEngPopupOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEngPopupOpen]);

  const handleEnglishClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsEngPopupOpen(true);
  };

  const handleKoreanClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isEnglish) {
      window.location.href = pathname.replace(/^\/en/, '') || '/';
    }
  };

  if (isManagement) {
    return null;
  }

  return (
    <>
      <header
        id="main-header"
        className="w-full bg-white shadow-sm z-50 sticky top-0 [@media(max-height:480px)]:relative"
      >
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-green origin-left z-50"
          style={{ scaleX }}
        />
        <div className="w-full px-4 sm:px-6 md:px-16 lg:px-24">
          <div className="flex items-center justify-between h-16 sm:h-20 lg:h-24 [@media(max-height:480px)]:h-14">
            {/* Logo: Hexagon Icon + DASAN | PHARMACEUTICAL */}
            <div className="flex-shrink-0">
              <Link href={`${basePath}/`} className="flex items-center">
                <img
                  src="/dasan_logo_new_1.png"
                  alt="다산제약"
                  className="h-8 sm:h-9 lg:h-11 w-auto bg-white"
                  style={{ imageRendering: '-webkit-optimize-contrast' }}
                />
              </Link>
            </div>

            {/* Desktop Navigation ( GNB ) */}
            <nav 
              ref={navRef}
              className="hidden lg:flex relative space-x-10 xl:space-x-14 h-full"
              onMouseLeave={() => {
                setHoveredGrand(null);
                prevOpenIdxRef.current = -1;
              }}
            >
              {filteredNavigation.map((grand, grandIdx) => {
                const hasDropdown = grand.majors.some(m => m.subMenus && m.subMenus.length > 0);

                const checkPath = pathname.replace(/^\/en/, '') || '/';
                const isActive = grand.link === '/business'
                  ? checkPath.startsWith('/business') && !checkPath.startsWith('/business/cdmo')
                  : checkPath.startsWith(grand.link);
                const isHighlighted = hoveredGrand === grand.name || (hoveredGrand === null && isActive);

                return (
                  <div
                     key={isEnglish ? (grand.enName || grand.name) : grand.name}
                     ref={(el) => {
                       navItemRefs.current[grandIdx] = el;
                     }}
                     className="flex items-center h-full group"
                     onMouseEnter={() => {
                       if (hasDropdown) {
                         if (prevOpenIdxRef.current >= 0 && prevOpenIdxRef.current !== grandIdx) {
                           setTextSlideDir(grandIdx > prevOpenIdxRef.current ? 1 : -1);
                         } else {
                           setTextSlideDir(0);
                         }
                         prevOpenIdxRef.current = grandIdx;
                         setLastOpenGrandName(grand.name);
                       } else {
                         prevOpenIdxRef.current = -1;
                       }
                       setHoveredGrand(grand.name);
                       if (activeGrand && activeGrand !== grand.name) {
                         setActiveGrand(null);
                       }
                     }}
                  >
                      <Link
                        href={`${basePath}${grand.majors[0]?.link || grand.majors[0]?.subMenus[0]?.link || grand.link}`}
                        onClick={() => {
                          if (hasDropdown) {
                            const nextActive = activeGrand === grand.name ? null : grand.name;
                            setActiveGrand(nextActive);
                            if (nextActive) {
                              setLastOpenGrandName(grand.name);
                            }
                          } else {
                            setActiveGrand(null);
                            setHoveredGrand(null);
                          }
                        }}
                        className={`text-[17px] lg:text-[19px] xl:text-[20px] font-pretendard font-medium tracking-tight transition-colors py-2 relative hover:text-brand-green ${isHighlighted ? 'text-brand-green' : 'text-[#221d1e]'}`}
                      >
                      {isEnglish ? (grand.enName || grand.name) : grand.name}
                    </Link>
                  </div>
                );
              })}

              {/* Single Shared Dropdown Panel: Outer bar stays completely stationary while only inner menu columns switch */}
              <div
                className={`absolute top-[calc(100%-16px)] -left-[25px] origin-top pt-[14px] z-50 max-w-[calc(100vw-2rem)] ${
                  isSharedDropdownOpen
                    ? 'opacity-100 visible pointer-events-auto translate-y-0'
                    : 'opacity-0 invisible pointer-events-none translate-y-1'
                } transition-[opacity,transform,visibility] duration-200 ease-out will-change-[opacity,transform]`}
                style={{
                  width: `${dropdownWidthPx}px`
                }}
              >
                <div
                  className="w-full min-h-[280px] backdrop-blur-xl backdrop-saturate-150 border-x border-b border-t-0 border-gray-200/80 rounded-b-2xl p-6 text-gray-900 shadow-[0_20px_32px_-8px_rgba(15,23,42,0.12)] overflow-hidden"
                  style={{
                    background: 'linear-gradient(to bottom, #ffffff 0px, #ffffff 5px, rgba(255, 255, 255, 0.9) 24px, rgba(255, 255, 255, 0.9) 100%)',
                  }}
                >
                  {displayedGrand && (
                    <motion.div
                      key={displayedGrand.name}
                      initial={{ opacity: 0.35, x: textSlideDir * 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: dropdownGridColumns,
                        gap: 0
                      }}
                    >
                      {displayedGrand.majors.map((major, majorIdx) => {
                        const isMajorActive = (major.link && major.link !== '#' && (pathname === major.link || pathname.startsWith(major.link))) ||
                          (major.subMenus && major.subMenus.some(sub => pathname === sub.link || (pathname.startsWith(sub.link) && sub.link !== '/')));
                        
                        return (
                          <div
                            key={isEnglish ? (major.enName || major.name) : major.name}
                            className="flex flex-col space-y-2 group/major pr-4 last:pr-0"
                            style={{ gridColumnStart: displayedStartColIdx + majorIdx + 1 }}
                          >
                            <Link
                              href={`${basePath}${major.link || major.subMenus[0]?.link || '#'}`}
                              onClick={() => {
                                setActiveGrand(null);
                                setHoveredGrand(null);
                              }}
                            >
                              <h3 className={`text-sm lg:text-[15px] xl:text-[16px] font-extrabold uppercase tracking-wider pb-1.5 text-left transition-colors cursor-pointer ${
                                isMajorActive
                                  ? 'text-[#367e47] border-b-2 border-[#367e47]'
                                  : 'text-gray-900 border-b border-gray-100 hover:text-[#367e47]'
                              }`}>
                                {isEnglish ? (major.enName || major.name) : major.name}
                              </h3>
                            </Link>
                            <ul className="space-y-1.5 text-left">
                              {major.subMenus.map((sub) => {
                                const isSubActive = pathname === sub.link || (pathname.startsWith(sub.link) && sub.link !== '/');
                                return (
                                  <li key={isEnglish ? (sub.enName || sub.name) : sub.name}>
                                    {sub.link.startsWith('#') ? (
                                      <a
                                        href={`${basePath}${sub.link}`}
                                        onClick={(e) => {
                                          handleEnglishClick(e);
                                          setActiveGrand(null);
                                          setHoveredGrand(null);
                                        }}
                                        className="text-gray-800 hover:text-[#367e47] text-[13px] lg:text-[14px] xl:text-[15px] font-semibold transition-colors block py-0.5 hover:translate-x-1 duration-200 transform"
                                      >
                                        {isEnglish ? (sub.enName || sub.name) : sub.name}
                                      </a>
                                    ) : (
                                      <Link
                                        href={`${basePath}${sub.link}`}
                                        onClick={() => {
                                          setActiveGrand(null);
                                          setHoveredGrand(null);
                                        }}
                                        className={`text-[13px] lg:text-[14px] xl:text-[15px] transition-colors block py-0.5 hover:translate-x-1 duration-200 transform ${
                                          isSubActive
                                            ? 'text-[#367e47] font-bold'
                                            : 'text-gray-800 hover:text-[#367e47] font-semibold'
                                        }`}
                                      >
                                        {isEnglish ? (sub.enName || sub.name) : sub.name}
                                      </Link>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        );
                      })}
                    </motion.div>
                  )}
                </div>
              </div>
            </nav>

            {/* Language & Search utility */}
             <div 
              className="hidden lg:flex items-center space-x-6 text-sm lg:text-[15px] font-semibold text-gray-500"
            >
              {/* KOR | ENG */}
              <div className="flex items-center space-x-1.5 font-pretendard font-medium text-[#221d1e]">
                <a href="#" onClick={handleKoreanClick} className={`cursor-pointer transition-colors ${!isEnglish ? 'text-brand-green font-bold' : 'hover:text-brand-green'}`}>KOR</a>
                <span className="text-gray-300">|</span>
                <a href="#" onClick={handleEnglishClick} className={`cursor-pointer transition-colors ${isEnglish ? 'text-brand-green font-bold' : 'hover:text-brand-green'}`}>ENG</a>
              </div>


            </div>

            {/* Mobile menu button */}
            <div className="lg:hidden flex items-center space-x-4">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer (Accordion) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Overlay */}
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Menu Panel */}
        <div
          className={`absolute top-0 right-0 w-80 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col transition-transform duration-300 transform ${
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 sm:px-6 h-16 sm:h-20 border-b border-gray-100">
            <span className="text-lg font-bold tracking-wider text-brand-green">
              DASAN MENU
            </span>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 rounded-md text-gray-700 hover:bg-gray-50"
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation Items */}
          <div className="flex-1 overflow-y-auto px-4 py-6 space-y-3">
            {filteredNavigation.map((grand) => {
              const isGrandActive = activeMobileGrand === grand.name;
              const hasDropdown = grand.majors.some(m => m.subMenus && m.subMenus.length > 0);

              if (!hasDropdown) {
                const checkPath = pathname.replace(/^\/en/, '') || '/';
                const isGrandSelected = grand.link === '/business'
                  ? checkPath.startsWith('/business') && !checkPath.startsWith('/business/cdmo')
                  : checkPath.startsWith(grand.link);

                return (
                  <div key={isEnglish ? (grand.enName || grand.name) : grand.name} className="border-b border-gray-50 pb-2">
                    <Link
                      href={`${basePath}${grand.majors[0]?.link || grand.link}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center justify-between w-full py-3 px-2 font-bold hover:text-brand-green text-left rounded-md transition-colors ${
                        isGrandSelected ? 'text-brand-green' : 'text-gray-800'
                      }`}
                    >
                      <span>{isEnglish ? (grand.enName || grand.name) : grand.name}</span>
                      <ChevronRight size={18} className="text-gray-400" />
                    </Link>
                  </div>
                );
              }
              return (
                <div key={isEnglish ? (grand.enName || grand.name) : grand.name} className="border-b border-gray-50 pb-2">
                  {/* Level 0 Menu Button */}
                  <button
                    onClick={() =>
                      setActiveMobileGrand(isGrandActive ? null : grand.name)
                    }
                    className="flex items-center justify-between w-full py-3 px-2 text-gray-800 font-bold hover:text-brand-green text-left rounded-md transition-colors"
                  >
                    <span>{isEnglish ? (grand.enName || grand.name) : grand.name}</span>
                    <ChevronDown
                      size={18}
                      className={`transition-transform duration-300 ${
                        isGrandActive ? 'rotate-180 text-brand-green' : ''
                      }`}
                    />
                  </button>

                  {/* Level 1 Menu Area */}
                  <div
                    className={`pl-4 space-y-2 overflow-hidden transition-all duration-300 ${
                      isGrandActive ? 'max-h-[800px] mt-2 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    {grand.majors.map((major) => {
                      const isMajorActive = activeMobileMajor === major.name;
                      const hasSubMenus = major.subMenus && major.subMenus.length > 0;

                      if (!hasSubMenus) {
                        return (
                          <div key={isEnglish ? (major.enName || major.name) : major.name} className="py-1">
                            <Link
                              href={`${basePath}${major.link || '#'}`}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className={`flex items-center justify-between w-full py-2 px-2 text-sm font-semibold hover:text-brand-green text-left transition-colors ${
                                pathname === major.link ? 'text-brand-green font-bold' : 'text-gray-600'
                              }`}
                            >
                              <span>{isEnglish ? (major.enName || major.name) : major.name}</span>
                              <ChevronRight size={14} className="text-gray-400" />
                            </Link>
                          </div>
                        );
                      }

                      return (
                        <div key={isEnglish ? (major.enName || major.name) : major.name} className="py-1">
                          <button
                            onClick={() =>
                              setActiveMobileMajor(isMajorActive ? null : major.name)
                            }
                            className="flex items-center justify-between w-full py-2 px-2 text-gray-600 text-sm font-semibold hover:text-brand-green text-left"
                          >
                            <span>{isEnglish ? (major.enName || major.name) : major.name}</span>
                            <ChevronDown
                              size={14}
                              className={`transition-transform duration-300 ${
                                isMajorActive ? 'rotate-180 text-brand-teal' : ''
                              }`}
                            />
                          </button>

                          {/* Level 2 Menu Area */}
                          <div
                            className={`pl-4 space-y-1 overflow-hidden transition-all duration-200 ${
                              isMajorActive ? 'max-h-[300px] mt-1 opacity-100' : 'max-h-0 opacity-0'
                            }`}
                          >
                            {major.subMenus.map((sub) => (
                              <React.Fragment key={isEnglish ? (sub.enName || sub.name) : sub.name}>
                                {sub.link.startsWith('#') ? (
                                  <a
                                    href={`${basePath}${sub.link}`}
                                    onClick={(e) => {
                                      handleEnglishClick(e);
                                      setIsMobileMenuOpen(false);
                                    }}
                                    className="flex items-center space-x-1.5 py-2 px-2 text-gray-500 hover:text-brand-green text-xs transition-colors"
                                  >
                                    <ChevronRight size={10} />
                                    <span>{isEnglish ? (sub.enName || sub.name) : sub.name}</span>
                                  </a>
                                ) : (
                                  <Link
                                    href={`${basePath}${sub.link}`}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`flex items-center space-x-1.5 py-2 px-2 text-gray-500 hover:text-brand-green text-xs transition-colors ${
                                      pathname === sub.link ? 'text-brand-green font-bold' : ''
                                    }`}
                                  >
                                    <ChevronRight size={10} />
                                    <span>{isEnglish ? (sub.enName || sub.name) : sub.name}</span>
                                  </Link>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Utilities */}
          <div className="p-6 border-t border-gray-150 bg-gray-50">
            <button
              onClick={(e) => {
                handleEnglishClick(e);
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center justify-center space-x-2 w-full py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:border-brand-green hover:text-brand-green text-sm font-semibold transition-colors bg-white cursor-pointer"
            >
              <Globe size={16} />
              <span>English / 영문 홈페이지</span>
            </button>
          </div>
        </div>
      </div>

      {/* ENG Button Updating Notice Popup Modal */}
      <AnimatePresence>
        {isEngPopupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsEngPopupOpen(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs font-pretendard"
            role="dialog"
            aria-modal="true"
            aria-labelledby="eng-updating-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-2xl bg-white border border-slate-200/90 shadow-2xl p-7 text-center"
            >
              <button
                type="button"
                onClick={() => setIsEngPopupOpen(false)}
                aria-label="닫기"
                className="absolute top-3.5 right-3.5 p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="w-12 h-12 rounded-full bg-brand-green/10 text-brand-green mx-auto mb-4 flex items-center justify-center">
                <Globe size={24} strokeWidth={2} />
              </div>

              <h3
                id="eng-updating-title"
                className="text-base font-bold text-gray-900 tracking-tight leading-relaxed"
              >
                영문 홈페이지는 현재 준비 중입니다.
              </h3>

              <button
                type="button"
                onClick={() => setIsEngPopupOpen(false)}
                className="mt-6 w-full py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-dark text-white text-sm font-bold transition-colors cursor-pointer shadow-xs"
              >
                확인
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
