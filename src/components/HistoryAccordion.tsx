'use client';

import React, { useState, useMemo, useRef, useEffect, useLayoutEffect } from 'react';
import { ChevronDown, Maximize } from 'lucide-react';
import { motion, useScroll, useSpring } from 'framer-motion';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface TimelineEvent {
  year: string;
  details: string[];
}

interface TimelineEra {
  eraTitle: string;
  eraSubtitle: string;
  events: TimelineEvent[];
}

interface HistoryAccordionProps {
  timelineData: TimelineEra[];
  isEn?: boolean;
  mode?: 'company' | 'rd';
}

function getCategories(item: string, isEn = false, mode: 'company' | 'rd' = 'company'): string[] {
  const cats: string[] = [];
  const text = item.toLowerCase();

  if (mode === 'rd') {
    if (isEn) {
      if (/patent/.test(text)) cats.push('Patent');
      if (/bioequivalence|dissolution/.test(text)) cats.push('Bioequivalence');
      if (/approval|license/.test(text)) cats.push('Approval');
    } else {
      if (/특허/.test(text)) cats.push('특허');
      if (/생물학적 동등성|비교용출/.test(text)) cats.push('생물학적 동등성');
      if (/품목허가/.test(text)) cats.push('품목허가');
    }
    return cats;
  }

  if (isEn) {
    if (/certified|iso|kgmp|bgmp|gmp|inno-biz|clean|license|approved|selected|project|designated|passed/.test(text)) cats.push('Certifications');
    if (/award|commendation|tower|champion|success company|promising|sme administrator/.test(text)) cats.push('Awards');
    if (/plant|center|logistics|completed|opened|relocated|expanded|eco-factory|eco-plant|investment/.test(text)) cats.push('Infrastructure');
    if (/r&d|research|synthetic|central r&d|corporate r&d|demonstration|technology/.test(text)) cats.push('R&D');
    if (/global|export|china|japan|pmda|shenyang|tianchang|joint venture|\bjv\b/.test(text)) cats.push('Global');
    if (/established|changed|venture|workplace|youth-friendly|organization|vision|anniversary|talent|\bjv\b/.test(text)) cats.push('Organization');
    if (/revenue|sales|export tower|\$7m|\$3m|krw|billion/.test(text)) cats.push('Sales');
  } else {
    if (/인증|iso|kgmp|bgmp|gmp|inno-biz|clean|허가|인가|선정|지정|적합 판정|인증 획득/.test(text)) cats.push('인증');
    if (/수상|표창|장관상|장관표창|수출탑|우수기업인상|유공|성공기업|청장상/.test(text)) cats.push('수상');
    if (/공장|완공|준공|물류센터|생태공장|이전|개소|연구소|투자협약/.test(text)) cats.push('인프라');
    if (/연구소|r&d|합성연구소|중앙연구소|심양연구소|기업부설연구소|실증|기술도입/.test(text)) cats.push('R&D');
    if (/글로벌|수출|중국|일본|pmda|안휘|심양|톈창|합작법인|합자법인/.test(text)) cats.push('글로벌');
    if (/설립|창립|vision|비전|사명 변경|합작법인|합자법인|일자리|청년친화|인재육성|조직/.test(text)) cats.push('조직');
    if (/매출|억 원|수출탑|억/.test(text)) cats.push('매출');
  }

  return cats;
}

function filterTimeline(
  data: TimelineEra[],
  categoryKey: string,
  isEn = false,
  mode: 'company' | 'rd' = 'company'
): TimelineEra[] {
  if (categoryKey === '전체' || categoryKey === 'All') {
    return data;
  }

  const filteredEras: TimelineEra[] = [];

  data.forEach(era => {
    const filteredEvents: TimelineEvent[] = [];

    era.events.forEach(event => {
      const matchedDetails: string[] = [];

      event.details.forEach(detailStr => {
        const clean = detailStr.replace(/^•\s*/, '');
        if (mode === 'rd') {
          const cats = getCategories(clean, isEn, 'rd');
          if (cats.includes(categoryKey)) {
            matchedDetails.push(clean);
          }
          return;
        }
        const subItems = clean.split('/').map(s => s.trim()).filter(Boolean);
        const matchingSubItems = subItems.filter(sub => {
          const cats = getCategories(sub, isEn, 'company');
          return cats.includes(categoryKey);
        });

        if (matchingSubItems.length > 0) {
          matchedDetails.push(matchingSubItems.join(' / '));
        }
      });

      if (matchedDetails.length > 0) {
        filteredEvents.push({
          ...event,
          details: matchedDetails
        });
      }
    });

    if (filteredEvents.length > 0) {
      filteredEras.push({
        ...era,
        events: filteredEvents
      });
    }
  });

  return filteredEras;
}

interface CompanyTimelineSectionProps {
  filteredTimeline: TimelineEra[];
  openEras: boolean[];
  toggleEra: (index: number) => void;
  selectedCategory: string;
  animKey: number;
  isEn: boolean;
}

function CompanyTimelineSection({
  filteredTimeline,
  openEras,
  toggleEra,
  selectedCategory,
  animKey,
  isEn,
}: CompanyTimelineSectionProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [uniformRowHeight, setUniformRowHeight] = useState<number | null>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const revealedRef = useRef<Set<string>>(new Set());
  const prevResetKeyRef = useRef<string>(`${selectedCategory}-${animKey}`);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});

  const orderedIds = useMemo(() => {
    const ids: string[] = [];
    const prefix = `${selectedCategory}-${animKey}`;
    filteredTimeline.forEach((era, reversedIndex) => {
      ids.push(`${prefix}:era-${reversedIndex}`);
      if (openEras[reversedIndex] !== false) {
        era.events.forEach((_, eventIndex) => {
          ids.push(`${prefix}:event-${reversedIndex}-${eventIndex}`);
        });
      }
    });
    return ids;
  }, [filteredTimeline, openEras, selectedCategory, animKey]);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 80%'],
  });
  const lineScaleY = useSpring(scrollYProgress, {
    stiffness: 45,
    damping: 20,
    mass: 1.1,
    restDelta: 0.001,
  });

  useEffect(() => {
    const resetKey = `${selectedCategory}-${animKey}`;
    if (prevResetKeyRef.current !== resetKey) {
      prevResetKeyRef.current = resetKey;
      revealedRef.current = new Set();
      setRevealedMap({});
    }

    let timerId: number | null = null;
    let rafId: number | null = null;
    let disposed = false;

    const STEP_MS = 200;

    const pump = () => {
      if (disposed) return;

      const viewportH = window.innerHeight || 900;
      const triggerY = viewportH * 0.86;
      const atBottom =
        window.scrollY + viewportH >= document.documentElement.scrollHeight - 40;

      const batchSkip: string[] = [];
      let nextCandidate: string | null = null;

      for (const id of orderedIds) {
        if (revealedRef.current.has(id)) continue;
        const el = itemRefs.current.get(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0) {
          batchSkip.push(id);
          continue;
        }
        if (atBottom || rect.top <= triggerY) {
          nextCandidate = id;
        }
        break;
      }

      if (batchSkip.length > 0 || nextCandidate) {
        const toAdd = [...batchSkip];
        if (nextCandidate) toAdd.push(nextCandidate);
        toAdd.forEach((id) => revealedRef.current.add(id));
        setRevealedMap((prev) => {
          const next = { ...prev };
          toAdd.forEach((id) => {
            next[id] = true;
          });
          return next;
        });

        if (nextCandidate && timerId === null) {
          timerId = window.setTimeout(() => {
            timerId = null;
            pump();
          }, STEP_MS);
        }
      }
    };

    const scheduleCheck = () => {
      if (disposed || timerId !== null) return;
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        pump();
      });
    };

    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      pump();
    });

    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      disposed = true;
      if (timerId !== null) window.clearTimeout(timerId);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [orderedIds, selectedCategory, animKey]);

  useIsomorphicLayoutEffect(() => {
    if (isEn) {
      setUniformRowHeight(null);
      return;
    }

    const container = timelineRef.current;
    if (!container) return;

    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      if (window.innerWidth < 768) {
        setUniformRowHeight((prev) => (prev !== null ? null : prev));
        return;
      }
      const nodes = container.querySelectorAll<HTMLElement>('[data-timeline-row-inner="true"]');
      let maxHeight = 0;
      nodes.forEach((node) => {
        const h = Math.ceil(node.offsetHeight);
        if (h > maxHeight) maxHeight = h;
      });
      setUniformRowHeight((prev) => (maxHeight > 0 && prev !== maxHeight ? maxHeight : prev));
    };

    measure();

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(measure);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(container);
      return () => {
        cancelled = true;
        observer.disconnect();
      };
    }

    window.addEventListener('resize', measure);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', measure);
    };
  }, [isEn, filteredTimeline]);

  return (
    <div ref={timelineRef} className="relative max-w-4xl mx-auto">
      {/* Vertical Line (scroll-linked progressive draw) */}
      {filteredTimeline.length > 0 && (
        <motion.div
          key={`line-${selectedCategory}-${animKey}`}
          style={{ scaleY: lineScaleY }}
          className="absolute left-[30px] md:left-[120px] top-4 bottom-0 w-0.5 bg-gradient-to-b from-gray-200 via-gray-200 to-transparent origin-top"
        />
      )}

      {filteredTimeline.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          {isEn ? 'No timeline events found for this category.' : '해당 카테고리의 연혁 항목이 없습니다.'}
        </div>
      ) : (
        filteredTimeline.map((era, reversedIndex) => {
          const isOpen = openEras[reversedIndex] !== false;
          const eraId = `${selectedCategory}-${animKey}:era-${reversedIndex}`;
          const isEraRevealed = !!revealedMap[eraId];

          return (
            <div key={`${selectedCategory}-${animKey}-${reversedIndex}`} className="mb-8 md:mb-14 last:mb-0 relative group">
              {/* Era Header */}
              <motion.div
                ref={(el) => {
                  if (el) {
                    itemRefs.current.set(eraId, el);
                  } else {
                    itemRefs.current.delete(eraId);
                  }
                }}
                initial={{ opacity: 0, y: 32 }}
                animate={isEraRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
                transition={{ duration: 1.05, ease: [0.22, 0.61, 0.36, 1] }}
                className="flex items-center mb-5 md:mb-6 cursor-pointer outline-none"
                onClick={() => toggleEra(reversedIndex)}
              >
                {/* Circle on line */}
                <div className="absolute left-[30px] md:left-[120px] w-5 h-5 rounded-full bg-brand-green border-[4px] border-white shadow-sm -translate-x-[9px] z-10 group-hover:scale-125 transition-transform duration-300"></div>

                <div
                  className="ml-[60px] md:ml-[160px] bg-brand-green/5 border border-brand-green/20 px-5 py-2.5 rounded-2xl flex items-center flex-wrap hover:opacity-90 transition-opacity"
                >
                  <h4 className="text-lg md:text-xl font-black text-brand-green select-none flex items-center">
                    {era.eraTitle}
                    <ChevronDown
                      className={`w-5 h-5 text-brand-green transition-transform duration-700 ease-out ml-3 ${isOpen ? '' : '-rotate-90'}`}
                    />
                  </h4>
                </div>
              </motion.div>

              {/* Era Events (Smooth Accordion) */}
              <div
                className={`grid transition-all duration-700 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
              >
                <div className="overflow-hidden">
                  <div className="grid grid-cols-1 md:auto-rows-[1fr] gap-y-3 md:gap-y-5 pt-1 pb-2 md:pb-4">
                    {era.events.map((event, eventIndex) => {
                      const eventId = `${selectedCategory}-${animKey}:event-${reversedIndex}-${eventIndex}`;
                      const isEventRevealed = !!revealedMap[eventId];

                      return (
                      <motion.div
                        key={`${selectedCategory}-${animKey}-${event.year}-${eventIndex}`}
                        ref={(el) => {
                          if (el) {
                            itemRefs.current.set(eventId, el);
                          } else {
                            itemRefs.current.delete(eventId);
                          }
                        }}
                        initial={{ opacity: 0, y: 32 }}
                        animate={isEventRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
                        transition={{ duration: 1.05, ease: [0.22, 0.61, 0.36, 1] }}
                        className={uniformRowHeight === null && !isEn ? 'h-full md:min-h-[60px]' : 'h-full'}
                        style={uniformRowHeight !== null ? { minHeight: `${uniformRowHeight}px` } : undefined}
                      >
                        <div
                          data-timeline-row-inner="true"
                          className="relative flex flex-col md:flex-row items-start group/event hover:-translate-y-0.5 transition-transform duration-300"
                        >
                          {/* Year */}
                          <div className="ml-[60px] md:ml-0 md:absolute md:left-0 md:w-[96px] md:text-right pt-0.5 md:pt-0.5">
                            <span
                              className={`${
                                event.year.length > 4 ? 'text-lg md:text-[19px]' : 'text-xl md:text-2xl'
                              } font-extrabold text-gray-400 group-hover/event:text-brand-blue transition-colors duration-300 tracking-tight whitespace-nowrap`}
                            >
                              {event.year}
                            </span>
                          </div>

                          {/* Dot on line */}
                          <div className="absolute left-[30px] md:left-[120px] top-[9px] md:top-[11px] w-3 h-3 rounded-full bg-gray-300 border-[2px] border-white -translate-x-[5px] z-10 group-hover/event:bg-brand-blue group-hover/event:scale-[1.5] transition-all duration-300 shadow-sm"></div>

                          {/* Details */}
                          <div className="ml-[60px] md:ml-[160px] pl-5 flex-1 transition-all duration-300 mt-1 md:mt-0 pt-0.5 md:pt-0.5 pb-2">
                            <ul className="space-y-2">
                              {event.details.map((detail, dIndex) => {
                                const cleanDetail = detail.replace(/^•\s*/, '');
                                return (
                                  <li key={dIndex} className="text-gray-600 leading-relaxed text-[15px] flex items-start break-keep">
                                    <span className="font-medium">{cleanDetail}</span>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

interface RdTimelineCardsProps {
  filteredTimeline: TimelineEra[];
  openRdEras: Set<string>;
  toggleRdEra: (eraTitle: string) => void;
  selectedCategory: string;
  animKey: number;
  isEn: boolean;
  isAllSelected: boolean;
}

function RdTimelineCards({
  filteredTimeline,
  openRdEras,
  toggleRdEra,
  selectedCategory,
  animKey,
  isEn,
  isAllSelected,
}: RdTimelineCardsProps) {
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const revealedRef = useRef<Set<string>>(new Set());
  const prevResetKeyRef = useRef<string>(`${selectedCategory}-${animKey}`);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});

  const cardsData = useMemo(() => {
    return filteredTimeline.map((era) => {
      const flatItems = era.events.flatMap((event) =>
        event.details.map((raw) => {
          const clean = raw.replace(/^•\s*/, '').trim();
          const dateMatch = clean.match(/^(\d{4}(?:\.\d{2})?)\s+([\s\S]+)$/);
          return {
            raw: clean,
            dateLabel: dateMatch ? dateMatch[1] : event.year || '',
            text: dateMatch ? dateMatch[2] : clean,
          };
        })
      );

      const totalCount = flatItems.length;
      let breakdownText = '';
      if (isAllSelected && totalCount > 0) {
        const order = isEn
          ? ['Approval', 'Patent', 'Bioequivalence']
          : ['품목허가', '특허', '생물학적 동등성'];
        const counts: Record<string, number> = {};
        flatItems.forEach((item) => {
          const cats = getCategories(item.raw, isEn, 'rd');
          cats.forEach((c) => {
            counts[c] = (counts[c] || 0) + 1;
          });
        });
        const parts = order
          .filter((key) => (counts[key] || 0) > 0)
          .map((key) => `${key} ${counts[key]}`);
        breakdownText = parts.join(' · ');
      }

      return { era, flatItems, totalCount, breakdownText };
    });
  }, [filteredTimeline, isAllSelected, isEn]);

  const orderedIds = useMemo(() => {
    const ids: string[] = [];
    const prefix = `${selectedCategory}-${animKey}`;
    cardsData.forEach((card, eraIndex) => {
      ids.push(`${prefix}:card-${eraIndex}`);
      if (openRdEras.has(card.era.eraTitle)) {
        card.flatItems.forEach((_, idx) => {
          ids.push(`${prefix}:item-${eraIndex}-${idx}`);
        });
      }
    });
    return ids;
  }, [cardsData, openRdEras, selectedCategory, animKey]);

  useEffect(() => {
    const resetKey = `${selectedCategory}-${animKey}`;
    if (prevResetKeyRef.current !== resetKey) {
      prevResetKeyRef.current = resetKey;
      revealedRef.current = new Set();
      setRevealedMap({});
    } else {
      const activeSet = new Set(orderedIds);
      let pruned = false;
      revealedRef.current.forEach((id) => {
        if (!activeSet.has(id)) {
          revealedRef.current.delete(id);
          pruned = true;
        }
      });
      if (pruned) {
        setRevealedMap((prev) => {
          const next: Record<string, boolean> = {};
          Object.keys(prev).forEach((k) => {
            if (activeSet.has(k)) next[k] = prev[k];
          });
          return next;
        });
      }
    }

    let timerId: number | null = null;
    let rafId: number | null = null;
    let disposed = false;

    const STEP_MS = 120;

    const pump = () => {
      if (disposed) return;

      const viewportH = window.innerHeight || 900;
      const triggerY = viewportH * 0.88;
      const atBottom =
        window.scrollY + viewportH >= document.documentElement.scrollHeight - 40;

      const batchSkip: string[] = [];
      let nextCandidate: string | null = null;

      for (const id of orderedIds) {
        if (revealedRef.current.has(id)) continue;
        const el = itemRefs.current.get(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0) {
          batchSkip.push(id);
          continue;
        }
        if (atBottom || rect.top <= triggerY) {
          nextCandidate = id;
        }
        break;
      }

      if (batchSkip.length > 0 || nextCandidate) {
        const toAdd = [...batchSkip];
        if (nextCandidate) toAdd.push(nextCandidate);
        toAdd.forEach((id) => revealedRef.current.add(id));
        setRevealedMap((prev) => {
          const next = { ...prev };
          toAdd.forEach((id) => {
            next[id] = true;
          });
          return next;
        });

        if (nextCandidate && timerId === null) {
          timerId = window.setTimeout(() => {
            timerId = null;
            pump();
          }, STEP_MS);
        }
      }
    };

    const scheduleCheck = () => {
      if (disposed || timerId !== null) return;
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        pump();
      });
    };

    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      pump();
    });

    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      disposed = true;
      if (timerId !== null) window.clearTimeout(timerId);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [orderedIds, selectedCategory, animKey]);

  if (cardsData.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 rounded-2xl border border-gray-200 bg-gray-50/50">
        {isEn ? 'No timeline events found for this category.' : '해당 카테고리의 연혁 항목이 없습니다.'}
      </div>
    );
  }

  const prefix = `${selectedCategory}-${animKey}`;

  return (
    <div className="space-y-3.5 md:space-y-4 subpixel-antialiased">
      {cardsData.map(({ era, flatItems, totalCount, breakdownText }, eraIndex) => {
        const isOpen = openRdEras.has(era.eraTitle);
        const cardId = `${prefix}:card-${eraIndex}`;
        const isCardRevealed = !!revealedMap[cardId];

        return (
          <motion.div
            key={`${selectedCategory}-${animKey}-${era.eraTitle}`}
            ref={(el) => {
              if (el) {
                itemRefs.current.set(cardId, el);
              } else {
                itemRefs.current.delete(cardId);
              }
            }}
            initial={{ opacity: 0, y: 32 }}
            animate={isCardRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
            transition={{ duration: 0.95, ease: [0.22, 0.61, 0.36, 1] }}
            className="rounded-xl sm:rounded-2xl border border-gray-300/90 bg-white overflow-hidden shadow-2xs transition-colors duration-200"
          >
            {/* Card Header Bar */}
            <button
              type="button"
              onClick={() => toggleRdEra(era.eraTitle)}
              aria-expanded={isOpen}
              className={`relative w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-4.5 text-left transition-colors duration-200 cursor-pointer select-none ${
                isOpen
                  ? 'bg-[#f3f5f4] border-b border-gray-200/90'
                  : 'bg-[#f3f5f4] hover:bg-[#ecefed]'
              }`}
            >
              {isOpen && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-[5px] bg-brand-green"
                />
              )}

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pl-1">
                <h4 className="text-[19px] sm:text-[21px] font-black text-black tracking-tight">
                  {era.eraTitle}
                </h4>
                <span className="text-[15px] sm:text-base font-bold text-black">
                  {isEn ? `${totalCount} items` : `총 ${totalCount}건`}
                </span>
                {breakdownText && (
                  <span className="text-[13px] sm:text-[14.5px] font-semibold text-gray-700">
                    ({breakdownText})
                  </span>
                )}
              </div>

              <ChevronDown
                className={`w-5 h-5 shrink-0 transition-transform duration-500 ease-out ${
                  isOpen ? 'text-brand-green rotate-180' : 'text-black'
                }`}
              />
            </button>

            {/* Card Body: 2-Column Responsive Grid */}
            <div
              className={`grid transition-all duration-700 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="bg-white px-6 sm:px-8 py-6 sm:py-7">
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 lg:gap-x-12 gap-y-4 sm:gap-y-5">
                    {flatItems.map((entry, idx) => {
                      const itemId = `${prefix}:item-${eraIndex}-${idx}`;
                      const isItemRevealed = isOpen && !!revealedMap[itemId];

                      return (
                        <motion.li
                          key={`${selectedCategory}-${animKey}-${era.eraTitle}-${idx}`}
                          ref={(el) => {
                            if (el) {
                              itemRefs.current.set(itemId, el);
                            } else {
                              itemRefs.current.delete(itemId);
                            }
                          }}
                          initial={{ opacity: 0, y: 20 }}
                          animate={
                            isItemRevealed
                              ? { opacity: 1, y: 0 }
                              : { opacity: 0, y: 20 }
                          }
                          transition={{ duration: 0.85, ease: [0.22, 0.61, 0.36, 1] }}
                          className="flex items-start gap-2.5 text-[15px] sm:text-[16px] leading-[1.65] tracking-[-0.01em] break-keep"
                        >
                          <span className="mt-[10px] w-1.5 h-1.5 rounded-full bg-brand-green shrink-0" />
                          {entry.dateLabel && (
                            <span className="font-extrabold text-black tabular-nums whitespace-nowrap shrink-0 min-w-[66px]">
                              {entry.dateLabel}
                            </span>
                          )}
                          <span className="font-semibold text-black flex-1">
                            {entry.text
                              .split(/(\(등록번호[^)]+\))/g)
                              .map((part, pIdx) =>
                                /^\(등록번호[^)]+\)$/.test(part) ? (
                                  <span key={pIdx} className="inline-block whitespace-nowrap">
                                    {part}
                                  </span>
                                ) : (
                                  <React.Fragment key={pIdx}>{part}</React.Fragment>
                                )
                              )}
                          </span>
                        </motion.li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function HistoryAccordion({ timelineData, isEn = false, mode = 'company' }: HistoryAccordionProps) {
  const categories =
    mode === 'rd'
      ? isEn
        ? [
            { id: 'All', label: 'All' },
            { id: 'Patent', label: 'Patent' },
            { id: 'Bioequivalence', label: 'Bioequivalence' },
            { id: 'Approval', label: 'Approval' },
          ]
        : [
            { id: '전체', label: '전체' },
            { id: '특허', label: '특허' },
            { id: '생물학적 동등성', label: '생물학적 동등성' },
            { id: '품목허가', label: '품목허가' },
          ]
      : isEn
      ? [
          { id: 'All', label: 'All' },
          { id: 'Certifications', label: 'Certifications' },
          { id: 'Awards', label: 'Awards' },
          { id: 'Infrastructure', label: 'Infrastructure' },
          { id: 'R&D', label: 'R&D' },
          { id: 'Global', label: 'Global' },
          { id: 'Organization', label: 'Organization' },
          { id: 'Sales', label: 'Sales' },
        ]
      : [
          { id: '전체', label: '전체' },
          { id: '인증', label: '인증' },
          { id: '수상', label: '수상' },
          { id: '인프라', label: '인프라' },
          { id: 'R&D', label: 'R&D' },
          { id: '글로벌', label: '글로벌' },
          { id: '조직', label: '조직' },
          { id: '매출', label: '매출' },
        ];

  const [selectedCategory, setSelectedCategory] = useState<string>(isEn ? 'All' : '전체');
  const [animKey, setAnimKey] = useState<number>(0);

  // Filtered timeline data according to active category
  const filteredTimeline = useMemo(() => {
    return filterTimeline(timelineData, selectedCategory, isEn, mode);
  }, [timelineData, selectedCategory, isEn, mode]);

  // Keep eras open by default for company timeline
  const [openEras, setOpenEras] = useState<boolean[]>(timelineData.map(() => true));

  // For RD mode: expand all eras by default
  const [openRdEras, setOpenRdEras] = useState<Set<string>>(
    () => new Set(timelineData.map((era) => era.eraTitle))
  );

  const toggleEra = (index: number) => {
    setOpenEras(prev => {
      const newOpen = [...prev];
      newOpen[index] = !newOpen[index];
      return newOpen;
    });
  };

  const toggleRdEra = (eraTitle: string) => {
    setOpenRdEras(prev => {
      const next = new Set(prev);
      if (next.has(eraTitle)) {
        next.delete(eraTitle);
      } else {
        next.add(eraTitle);
      }
      return next;
    });
  };

  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(catId);
    setAnimKey(prev => prev + 1);
    if (mode === 'rd') {
      const nextFiltered = filterTimeline(timelineData, catId, isEn, 'rd');
      setOpenRdEras(new Set(nextFiltered.map((e) => e.eraTitle)));
      return;
    }
    // Expand all eras on category change
    setOpenEras(timelineData.map(() => true));
  };

  if (mode === 'rd') {
    const isAllSelected = selectedCategory === '전체' || selectedCategory === 'All';
    const allRdOpen =
      filteredTimeline.length > 0 &&
      filteredTimeline.every((era) => openRdEras.has(era.eraTitle));

    const handleToggleAllRd = () => {
      if (allRdOpen) {
        setOpenRdEras(new Set());
      } else {
        setOpenRdEras(new Set(filteredTimeline.map((era) => era.eraTitle)));
      }
    };

    return (
      <div className="relative w-full z-10">
        {/* Top Row: Category Filter Pills (Left) + Expand/Collapse All Button (Right) — single row on mobile too */}
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-between gap-1 sm:gap-3 mb-6 md:mb-7 overflow-x-auto no-scrollbar">
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1 sm:gap-2.5 shrink-0">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`rounded-full px-2 sm:px-6 py-1.5 sm:py-2.5 text-[clamp(9.5px,2.6vw,12px)] sm:text-sm tracking-tight sm:tracking-normal font-semibold transition-all duration-300 cursor-pointer select-none whitespace-nowrap shrink-0 active:scale-95 border ${
                    isActive
                      ? 'bg-brand-green text-white border-brand-green font-bold'
                      : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleToggleAllRd}
            className="inline-flex items-center gap-1 sm:gap-2 rounded-full px-2 sm:px-5 py-1.5 sm:py-2.5 text-[clamp(9.5px,2.6vw,12px)] sm:text-sm tracking-tight sm:tracking-normal font-semibold bg-gray-50 hover:bg-gray-100 text-gray-800 border border-gray-300 transition-colors duration-200 cursor-pointer select-none whitespace-nowrap shrink-0 active:scale-95"
          >
            <Maximize className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-600 shrink-0" />
            <span>{isEn ? 'Expand / Collapse All' : '전체 펼치기 / 접기'}</span>
          </button>
        </div>

        {/* Era Accordion Cards (Sequential Smooth Reveal) */}
        <RdTimelineCards
          filteredTimeline={filteredTimeline}
          openRdEras={openRdEras}
          toggleRdEra={toggleRdEra}
          selectedCategory={selectedCategory}
          animKey={animKey}
          isEn={isEn}
          isAllSelected={isAllSelected}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-5xl mx-auto z-10">
      {/* Category Filter Buttons (그림 1 '전체보기' 버튼 디자인 100% 반영: 둥근 알약, border-gray-300, 폰트, hover & active) */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-10 md:mb-12">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySelect(cat.id)}
              className={`rounded-full px-5 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer select-none active:scale-95 border ${
                isActive
                  ? 'bg-brand-green text-white border-brand-green font-bold'
                  : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50 hover:border-gray-300'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Timeline Section */}
      <CompanyTimelineSection
        filteredTimeline={filteredTimeline}
        openEras={openEras}
        toggleEra={toggleEra}
        selectedCategory={selectedCategory}
        animKey={animKey}
        isEn={isEn}
      />
    </div>
  );
}
