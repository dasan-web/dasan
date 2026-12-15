'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { sanitizeHtml, linkifyHtml } from '@/lib/sanitize';
import { 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  FileText, 
  Calendar, 
  X, 
  Newspaper,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ScrollReveal from '@/components/ScrollReveal';
import CdmoStickyCatch from '@/components/CdmoStickyCatch';
import { sampleNewsItems, ProductNewsItem } from '@/components/ProductNewsBoard';

export interface DBNewsItem {
  id: number;
  category: string;
  title: string;
  content: string;
  views: number;
  created_at: string;
  file_url?: string | null;
  file_name?: string | null;
  image?: string;
}

interface MainProductNewsProps {
  initialItems?: ProductNewsItem[];
  initialPressNews?: DBNewsItem[];
}

const defaultPressCards: DBNewsItem[] = [
  {
    id: 1,
    category: 'press',
    image: '/press_exhibition.webp',
    title: "다산제약, 과학기술정보통신부 2026 우수 기업부설연구소 신규 지정",
    created_at: '2026-06-25',
    content: "다산제약이 과학기술정보통신부 주관 2026년도 우수 기업부설연구소(ECR)로 최종 지정되었습니다.\n이번 지정을 통해 다산제약의 독자적인 약물전달시스템(DDS) 연구 및 제제 기술 혁신을 인정받았으며,\n지속적인 글로벌 R&D 투자를 통해 파이프라인 개발을 가속화할 방침입니다.",
    views: 142
  },
  {
    id: 2,
    category: 'press',
    image: '/press_factory.webp',
    title: "흔한 DDS, CDMO? 류형선 대표 \"정밀화 제어 기술 차별화\"",
    created_at: '2026-06-24',
    content: "흔한 DDS, CDMO? 류형선 대표 \"정밀화 제어 기술 차별화\" 인터뷰... 단순 위탁 생산이 아닌 정밀 제어 DDS 기술 중심의 고부가가치 CDMO 타깃으로, 올해 연말 예비심사 청구와 함께 글로벌 공급 확대를 본격 추진합니다.",
    views: 289
  },
  {
    id: 3,
    category: 'press',
    image: '/press_ceo.webp',
    title: "다산제약, 창립 30주년 맞는 2026년 시무식 통해 실행 과제 발표",
    created_at: '2026-06-24',
    content: "다산제약이 창립 30주년을 맞아 2026년 시무식을 개최하고 지속성장을 위한 핵심 실행 과제를 선포하였습니다. 지난해 달성한 매출 1,000억 원을 기반으로 AI 기반 스마트 연구 및 제조 고도화, 책임경영 강화를 적극 실천합니다.",
    views: 195
  },
  {
    id: 4,
    category: 'press',
    image: '/ESG.jpeg',
    title: "다산제약, ESG 인증 확보…IPO 앞두고 신뢰 다진다",
    created_at: '2026-06-24',
    content: "다산제약이 글로벌 수준의 ESG 경영 인증을 획득하고 기업 신뢰도를 제고하였습니다.",
    views: 120
  },
  {
    id: 5,
    category: 'press',
    image: '/rd_synthesis_lab.jpg',
    title: "다산제약, 신규 R&D 연구센터 개소로 혁신 신약 파이프라인 가속화",
    created_at: '2026-06-18',
    content: "다산제약이 최첨단 신약 연구센터를 공식 오픈하고 차세대 의약품 파이프라인 개발에 속도를 냅니다. 제제 기술 고도화 부문 집중 투자 예정.",
    views: 124
  },
  {
    id: 6,
    category: 'press',
    image: '/press_group.png',
    title: "다산제약, 글로벌 제약사와 CDMO 협력 양해각서(MOU) 체결",
    created_at: '2026-06-18',
    content: "본 협약을 통해 고난도 고형제 및 개량신약 위탁개발생산(CDMO) 사업 영역을 글로벌 시장으로 본격 확장할 예정입니다.",
    views: 98
  }
];

const formatDateSafe = (raw: any): string => {
  if (!raw) return '2026.06.25';
  try {
    const d = new Date(raw);
    if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}.${month}.${day}`;
    }
  } catch (e) {}
  const s = String(raw).substring(0, 10).replace(/-/g, '.');
  return s && s.length >= 8 ? s : '2026.06.25';
};

const isHtml = (str: string): boolean => {
  if (!str) return false;
  return /<[a-z][\s\S]*>/i.test(str);
};

const cleanHtmlContent = (html: string): string => {
  if (!html) return '';
  return html
    .replace(/background-color:\s*[^;"]+;?/gi, '')
    .replace(/font-family:\s*[^;"]+;?/gi, '')
    .replace(/font-size:\s*[^;"]+;?/gi, '');
};

const formatSentenceLineBreaks = (text: string): string => {
  if (!text) return '';
  return text
    .replace(/([.?!])[ \t]+(?!\n)/g, '$1\n')
    .replace(/([.?!])(?=[가-힣A-Za-z])/g, '$1\n')
    .trim();
};

const isImageFile = (url?: string | null): boolean => {
  if (!url) return false;
  return (
    /\.(jpg|jpeg|png|gif|webp|svg|bmp|avif)($|\?)/i.test(url) ||
    url.includes('/image/upload/') ||
    url.startsWith('data:image/')
  );
};

const extractFirstImageFromContent = (html?: string): string | null => {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
};

const extractPlainExcerpt = (content?: string, title?: string): string => {
  if (!content) return '';
  let text = content
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(h[1-6]|p|div|li|tr|br)\s*>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();

  if (title) {
    const normalizedTitle = title.replace(/\s+/g, ' ').trim();
    if (normalizedTitle && text.startsWith(normalizedTitle)) {
      text = text.slice(normalizedTitle.length).trim();
    }
  }

  return text;
};

function NewsCardImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative w-full h-[300px] overflow-hidden select-none shrink-0 bg-[#f8f9fa]">
      {/* 표시 영역 좌우 끝까지 100% 꽉 채우고(object-cover), 상단 얼굴/문구가 잘리지 않도록 상단 기준(object-top) 정렬 */}
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover object-top block"
      />
    </div>
  );
}

export default function MainProductNews({ initialItems, initialPressNews }: MainProductNewsProps) {
  const pathname = usePathname();
  const isEnglish = pathname?.startsWith('/en');
  const basePath = isEnglish ? '/en' : '';
  const router = useRouter();
  const [searchKeyword, setSearchKeyword] = useState('');

  // Tab State: 'pressRelease' or 'productNews'
  const [activeTab, setActiveTab] = useState<'pressRelease' | 'productNews'>('pressRelease');
  const [activeCategory, setActiveCategory] = useState<string>('전체');
  const [startIndex, setStartIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [selectedModalItem, setSelectedModalItem] = useState<any | null>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchKeyword.trim();
    const isOnlyJamo = /^[ㄱ-ㅎㅏ-ㅣ\s]+$/.test(trimmed);
    if (trimmed && !isOnlyJamo) {
      router.push(`${basePath}/business/finished/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push(`${basePath}/business/finished/search`);
    }
  };

  // Check initial hash on mount (e.g. #product-news)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#product-news') {
      setActiveTab('productNews');
    }
  }, []);

  // Product news & Press news dynamic state
  const [dbPressNews, setDbPressNews] = useState<DBNewsItem[]>(initialPressNews || []);
  const [dbProductNews, setDbProductNews] = useState<any[]>(initialItems || []);

  useEffect(() => {
    fetch('/api/news?category=press')
      .then(res => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type');
        if (ct && ct.includes('application/json')) return res.json();
        return null;
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setDbPressNews(data);
        }
      })
      .catch(err => console.error('Failed to load press news:', err));

    fetch('/api/news?category=product')
      .then(res => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type');
        if (ct && ct.includes('application/json')) return res.json();
        return null;
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setDbProductNews(data.map((n: any) => ({
            id: n.id,
            category: n.sub_category || '신제품',
            title: n.title,
            date: n.created_at ? new Date(n.created_at).toISOString().slice(0, 10) : '',
            views: n.views || 0,
            content: n.content,
            file_url: n.file_url,
            file_name: n.file_name,
            image: (n.file_url && isImageFile(n.file_url)) ? n.file_url : (extractFirstImageFromContent(n.content) || null),
          })));
        }
      })
      .catch(err => console.error('Failed to load product news:', err));
  }, []);

  // Product news data
  const allProductItems = dbProductNews && dbProductNews.length > 0 ? dbProductNews : (initialItems && initialItems.length > 0 ? initialItems : sampleNewsItems);

  const categories = [
    { label: isEnglish ? 'All' : '전체', value: '전체' },
    { label: isEnglish ? 'New Product' : '신제품', value: '신제품' },
    { label: isEnglish ? 'Regulatory' : '허가변경', value: '허가변경' },
    { label: isEnglish ? 'Pill Spec' : '낱알변경', value: '낱알변경' },
  ];

  const filteredProductItems = useMemo(() => {
    if (activeCategory === '전체') return allProductItems;
    return allProductItems.filter(item => item.category === activeCategory);
  }, [allProductItems, activeCategory]);

  // Press news data
  const pressItems = useMemo(() => {
    const raw = dbPressNews && dbPressNews.length > 0 
      ? dbPressNews 
      : (initialPressNews && initialPressNews.length > 0 ? initialPressNews : defaultPressCards);
    return raw.map((item, idx) => {
      // 첨부 이미지(file_url) 또는 본문 내 실제 <img>가 있는 경우에만 이미지 카드로 표시 (없으면 텍스트 카드로 렌더링)
      let articleImage = '';
      if (item.file_url && isImageFile(item.file_url)) {
        articleImage = item.file_url;
      } else if (item.image && isImageFile(item.image)) {
        articleImage = item.image;
      } else {
        const contentImg = extractFirstImageFromContent(item.content);
        if (contentImg) {
          articleImage = contentImg;
        }
      }

      return {
        id: item.id || idx + 1,
        category: 'press',
        title: item.title,
        date: formatDateSafe(item.created_at || (item as any).date),
        content: item.content,
        views: item.views || 0,
        file_name: item.file_name,
        file_url: item.file_url,
        image: articleImage,
        isNew: idx === 0
      };
    });
  }, [dbPressNews, initialPressNews]);

  // Current active items based on activeTab (메인 페이지 슬라이더는 최신 2페이지 / 최대 6건까지 표시)
  const cardsPerPage = 3;
  const maxPages = 2;
  const rawCurrentItems = activeTab === 'productNews' ? filteredProductItems : pressItems;
  const currentItems = useMemo(
    () => rawCurrentItems.slice(0, cardsPerPage * maxPages),
    [rawCurrentItems]
  );
  const total = currentItems.length;

  const handlePrev = () => {
    if (total <= cardsPerPage) return;
    setDirection(-1);
    setStartIndex((prev) => {
      const next = prev - cardsPerPage;
      if (next < 0) {
        return Math.floor((total - 1) / cardsPerPage) * cardsPerPage;
      }
      return next;
    });
  };

  const handleNext = () => {
    if (total <= cardsPerPage) return;
    setDirection(1);
    setStartIndex((prev) => {
      const next = prev + cardsPerPage;
      if (next >= total) {
        return 0;
      }
      return next;
    });
  };

  const visibleItems = useMemo(() => {
    if (total === 0) return [];
    return currentItems.slice(startIndex, startIndex + cardsPerPage);
  }, [currentItems, startIndex, total, cardsPerPage]);

  const getCategoryMeta = (category: string) => {
    switch (category) {
      case '신제품':
        return {
          label: isEnglish ? 'New Product' : '신제품',
          badgeBg: 'bg-[#84bd00] text-white',
          icon: <Sparkles className="w-6 h-6 text-[#84bd00]" />,
        };
      case '허가변경':
        return {
          label: isEnglish ? 'Regulatory' : '허가변경',
          badgeBg: 'bg-brand-green text-white',
          icon: <ShieldCheck className="w-6 h-6 text-brand-green" />,
        };
      case '낱알변경':
        return {
          label: isEnglish ? 'Pill Spec' : '낱알변경',
          badgeBg: 'bg-teal-600 text-white',
          icon: <Layers className="w-6 h-6 text-teal-600" />,
        };
      case 'press':
      case '보도자료':
        return {
          label: isEnglish ? 'Press Release' : '보도자료',
          badgeBg: 'bg-brand-green text-white',
          icon: <Newspaper className="w-6 h-6 text-brand-green" />,
        };
      default:
        return {
          label: isEnglish ? 'Notice' : '소식',
          badgeBg: 'bg-slate-700 text-white',
          icon: <FileText className="w-6 h-6 text-slate-600" />,
        };
    }
  };

  return (
    <>
    <CdmoStickyCatch id="product-news" holdVh={0.78} minTop={96} maxTop={156} downOnly className="bg-white">
    <section className="scroll-mt-36 md:scroll-mt-40 pt-4 pb-10 md:pt-6 md:pb-12 bg-white relative font-pretendard">
      {/* Anchor for #press-release so direct links still scroll here */}
      <div id="press-release" className="absolute -top-36 left-0 pointer-events-none" />

      <div className="w-full px-6 md:px-16 lg:px-24 mx-auto">
        
        {/* Section Header with Main Tabs */}
        <ScrollReveal y={50} duration={1.2}>
          <div className="flex flex-col mb-4 sm:mb-5 gap-4">
            {/* Top Row: NEWS Title (그림3 형태) & Controls (Arrows & View All) */}
            <div className="flex items-center justify-between gap-5">
              <div className="flex flex-col">
                <h2 className="text-2xl lg:text-3xl xl:text-4xl font-bold text-brand-green tracking-tight">
                  NEWS
                </h2>
                <div className="w-full h-1.5 bg-brand-green mt-2 rounded-full" />
              </div>

              {/* Controls on Right: View All */}
              <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                {/* View All Button */}
                <Link
                  href={
                    activeTab === 'productNews' 
                      ? `${basePath}/business/finished/news` 
                      : `${basePath}/contact/newsroom/press`
                  }
                  className="inline-flex items-center gap-2 px-6 sm:px-7 py-2.5 sm:py-3 border border-gray-300 text-gray-900 hover:bg-brand-green hover:text-white hover:border-brand-green text-xs lg:text-sm font-semibold rounded-full transition-colors duration-300 hover:shadow-green-glow group cursor-pointer shrink-0"
                >
                  <span>{isEnglish ? 'View All' : '전체보기'}</span>
                  <ArrowRight className="w-3.5 h-3.5 lg:w-4 lg:h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Bottom Row: 탭 (Product News / Press Release) + Category Chips (가로막대 제거) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
              <div className="flex items-center gap-6 sm:gap-8">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('pressRelease');
                    setStartIndex(0);
                    setDirection(0);
                  }}
                  className={`text-lg sm:text-xl font-bold transition-colors duration-200 cursor-pointer ${
                    activeTab === 'pressRelease'
                      ? 'text-brand-green'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  Press Release
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('productNews');
                    setStartIndex(0);
                    setDirection(0);
                  }}
                  className={`text-lg sm:text-xl font-bold transition-colors duration-200 cursor-pointer ${
                    activeTab === 'productNews'
                      ? 'text-brand-green'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  Product
                </button>
              </div>

              {/* Category sub-filter chips for Product News */}
              {activeTab === 'productNews' && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => {
                        setActiveCategory(cat.value);
                        setStartIndex(0);
                        setDirection(0);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                        activeCategory === cat.value
                          ? 'bg-brand-green text-white shadow-xs'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* 3-Column Modern Wide Cards Grid with Smooth Book-like Page Slide Transition */}
        <ScrollReveal delay={0.15} y={60} duration={1.2}>
          <div className="relative">
            {/* Left Side Floating Prev Button */}
            {total > cardsPerPage && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="absolute left-1.5 sm:-left-4 md:-left-9 lg:-left-12 xl:-left-[54px] top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full bg-white/95 border border-gray-200 text-gray-700 hover:border-brand-green hover:text-white hover:bg-brand-green shadow-lg flex items-center justify-center transition-all duration-200 cursor-pointer z-40 active:scale-95 group"
                aria-label={isEnglish ? "Previous slide" : "이전"}
                title={isEnglish ? "Previous" : "이전"}
              >
                <ChevronLeft className="w-4.5 h-4.5 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              </button>
            )}

            {/* Right Side Floating Next Button */}
            {total > cardsPerPage && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="absolute right-1.5 sm:-right-4 md:-right-9 lg:-right-12 xl:-right-[54px] top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full bg-white/95 border border-gray-200 text-gray-700 hover:border-brand-green hover:text-white hover:bg-brand-green shadow-lg flex items-center justify-center transition-all duration-200 cursor-pointer z-40 active:scale-95 group"
                aria-label={isEnglish ? "Next slide" : "다음"}
                title={isEnglish ? "Next" : "다음"}
              >
                <ChevronRight className="w-4.5 h-4.5 sm:w-5 sm:h-5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            )}

            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={`${activeTab}-${activeCategory}-${startIndex}`}
                  custom={direction}
                  variants={{
                    enter: (dir: number) => ({
                      x: dir > 0 ? '40%' : dir < 0 ? '-40%' : 0,
                      opacity: 0,
                      scale: 0.98,
                    }),
                    center: {
                      x: 0,
                      opacity: 1,
                      scale: 1,
                      transition: {
                        duration: 0.45,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    },
                    exit: (dir: number) => ({
                      x: dir > 0 ? '-40%' : dir < 0 ? '40%' : 0,
                      opacity: 0,
                      scale: 0.98,
                      transition: {
                        duration: 0.3,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
                >
                  {visibleItems.map((item, idx) => {
                    const meta = getCategoryMeta(item.category);
                    const dateStr = formatDateSafe(item.date || (item as any).created_at);
                    const dateParts = dateStr.includes('-') ? dateStr.split('-') : dateStr.split('.');
                    const yearMonth = dateParts.length >= 2 ? `${dateParts[0]}.${dateParts[1]}` : '2026.06';
                    const day = dateParts.length >= 3 ? dateParts[2] : '25';
                    const plainContent = extractPlainExcerpt(item.content, item.title);
                    const hasCardImage = Boolean((item as any).image && isImageFile((item as any).image));

                    if (activeTab === 'pressRelease' && hasCardImage) {
                      return (
                        <div
                          key={`${activeTab}-${item.id}-${idx}`}
                          onClick={() => setSelectedModalItem(item)}
                          className="relative bg-white rounded-3xl overflow-hidden transition-all duration-300 border border-gray-200/80 hover:border-transparent hover:shadow-none shadow-xs flex flex-col cursor-pointer group min-h-[380px] md:h-[420px]"
                        >
                          {/* Upper Section: Photo container (가로 사진 꽉 채움 + 세로/정사각형 사진 잘림 방지 및 블러 배경 채움) */}
                          <NewsCardImage
                            src={(item as any).image}
                            alt={item.title}
                          />

                          {/* Bottom Footer: 제목과 날짜가 깔끔하게 표시되는 영역 */}
                          <div className="relative -mt-px z-10 flex-1 py-4 pl-4 pr-5 sm:pl-4 sm:pr-8 lg:pl-5 lg:pr-10 flex flex-col justify-center items-start border-none bg-[#f8f9fa] group-hover:bg-brand-green transition-colors duration-[1000ms] overflow-hidden">
                            {/* 제목 표시 (모바일 줄바꿈 허용, 데스크탑 한 줄) */}
                            <h3 className="text-[15px] sm:text-[16px] md:text-[17px] lg:text-[18px] xl:text-[18.5px] font-bold text-gray-900 group-hover:text-white leading-snug md:leading-tight tracking-tighter transition-colors duration-[1000ms] break-keep line-clamp-2 md:line-clamp-1 md:whitespace-nowrap md:truncate w-full mb-3 sm:mb-4 relative z-20">
                              {item.title}
                            </h3>

                            {/* 날짜 표시 (제목 아래) */}
                            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-gray-400 group-hover:text-white/80 font-medium transition-colors duration-[1000ms]">
                              <Calendar className="w-3.5 h-3.5 text-brand-green group-hover:text-white transition-colors duration-[1000ms]" />
                              <span>{dateStr}</span>
                            </div>

                            {/* Concentric Cutout Notch with Floating Black Circle Action Button */}
                            <div className="absolute bottom-0 right-0 w-[112px] h-[112px] pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-[700ms] ease-out z-30 overflow-hidden transform scale-90 group-hover:scale-100 origin-bottom-right">
                              <svg className="w-full h-full" viewBox="0 0 112 112" fill="none">
                                <path
                                  d="M 112,16 C 112,26 96,38 76,38 A 38 38 0 0 0 38,76 C 38,96 26,112 16,112 L 112,112 Z"
                                  fill="white"
                                />
                              </svg>
                              
                              <div
                                className="absolute w-11 h-11 rounded-full bg-black text-white flex items-center justify-center shadow-lg transform scale-85 group-hover:scale-105 active:scale-95 transition-all duration-[500ms] ease-out"
                                style={{ right: '12px', bottom: '12px' }}
                              >
                                <ArrowRight className="w-5 h-5 stroke-[2.4] transition-transform duration-[500ms] group-hover:translate-x-1" />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={`${activeTab}-${item.id}-${idx}`}
                        onClick={() => setSelectedModalItem(item)}
                        className="relative bg-[#f8f9fa] rounded-3xl overflow-hidden transition-all duration-300 border border-gray-200/80 hover:border-transparent hover:shadow-none shadow-xs flex flex-col justify-between cursor-pointer group p-5 sm:p-7 min-h-[340px] md:h-[420px]"
                      >
                        {/* Expanding Circle Background Ripple Effect */}
                        <div
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-brand-green scale-0 opacity-0 group-hover:scale-[26] group-hover:opacity-100 transition-all duration-[2200ms] ease-out origin-center pointer-events-none z-0"
                          aria-hidden="true"
                        />

                        {/* Top Header: Badge only */}
                        <div className="relative z-10">
                          <div className="flex items-center justify-between mb-4 sm:mb-5">
                            <div className="flex items-center gap-2">
                              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase shadow-2xs group-hover:bg-white group-hover:text-brand-green transition-all duration-[1500ms] ${meta.badgeBg}`}>
                                {meta.label}
                              </span>
                            </div>
                          </div>

                          {/* Title & Description */}
                          <div className="space-y-2.5 sm:space-y-3">
                            <h3 className="text-[18px] sm:text-[20px] md:text-[22px] lg:text-[24px] font-extrabold text-gray-900 group-hover:text-white leading-snug tracking-tight transition-colors duration-[1500ms] whitespace-normal line-clamp-2 w-full break-keep">
                              {item.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-500 group-hover:text-white/85 leading-relaxed line-clamp-3 font-normal transition-colors duration-[1500ms] mt-5 sm:mt-6">
                              {plainContent}
                            </p>
                          </div>
                        </div>

                        {/* Bottom Footer: Big Date & Arrow Link */}
                        <div className="relative z-10 pt-4 mt-4 sm:pt-5 sm:mt-5 flex items-end justify-between border-t border-gray-100/80 group-hover:border-white/20 transition-colors duration-[1500ms]">
                          <div className="text-gray-400 group-hover:text-white/80 transition-colors duration-[1500ms]">
                            <span className="text-2xl font-black text-gray-900 group-hover:text-white transition-colors duration-[1500ms] block leading-none">
                              {day}
                            </span>
                            <span className="text-[11px] font-medium block mt-1">
                              {yearMonth}
                            </span>
                          </div>

                          {/* Normal State: subtle arrow link */}
                          <span className="text-xs font-bold text-brand-green group-hover:opacity-0 transition-opacity duration-300 inline-flex items-center gap-1 pr-1 mb-2 sm:mb-2.5">
                            {isEnglish ? 'View Notice' : '상세보기'}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>

                        {/* Concentric Cutout Notch with Floating Black Circle Action Button */}
                        <div className="absolute bottom-0 right-0 w-[112px] h-[112px] pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-[1000ms] ease-out z-30 overflow-hidden transform scale-90 group-hover:scale-100 origin-bottom-right">
                          <svg className="w-full h-full" viewBox="0 0 112 112" fill="none">
                            <path
                              d="M 112,16 C 112,26 96,38 76,38 A 38 38 0 0 0 38,76 C 38,96 26,112 16,112 L 112,112 Z"
                              fill="white"
                            />
                          </svg>
                          
                          <div
                            className="absolute w-11 h-11 rounded-full bg-black text-white flex items-center justify-center shadow-lg transform scale-85 group-hover:scale-105 active:scale-95 transition-all duration-[700ms] ease-out"
                            style={{ right: '12px', bottom: '12px' }}
                          >
                            <ArrowRight className="w-5 h-5 stroke-[2.4] transition-transform duration-[700ms] group-hover:translate-x-1" />
                          </div>
                        </div>
                      </div>
                    );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Pagination Dots Indicator */}
        {total > cardsPerPage && (
          <div className="flex items-center justify-center gap-2 mt-7 sm:mt-8">
            {Array.from({ length: Math.ceil(total / cardsPerPage) }).map((_, pageIdx) => {
              const isActive = Math.floor(startIndex / cardsPerPage) === pageIdx;
              return (
                <button
                  key={pageIdx}
                  type="button"
                  onClick={() => {
                    setDirection(pageIdx > Math.floor(startIndex / cardsPerPage) ? 1 : -1);
                    setStartIndex(pageIdx * cardsPerPage);
                  }}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'w-8 bg-brand-green shadow-xs'
                      : 'w-2.5 bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={isEnglish ? `Page ${pageIdx + 1}` : `${pageIdx + 1}페이지`}
                  title={isEnglish ? `Page ${pageIdx + 1}` : `${pageIdx + 1}페이지`}
                />
              );
            })}
          </div>
        )}

        {/* User Requested: 뉴스 카드 하단 우측 제품 검색창 (3번째 카드 폭과 완벽히 일치하도록 그리드 정렬) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mt-6 sm:mt-8 md:mt-10 w-full">
          <div className="md:col-start-3 w-full">
            <form 
              onSubmit={handleSearchSubmit}
              className="relative flex items-center w-full bg-gray-50/90 hover:bg-white focus-within:bg-white border border-gray-200/90 focus-within:border-brand-green focus-within:ring-4 focus-within:ring-brand-green/10 rounded-full px-4.5 py-2.5 sm:py-3 transition-all duration-300 shadow-2xs focus-within:shadow-md"
            >
            <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-gray-400 focus-within:text-brand-green shrink-0 mr-2.5 transition-colors" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder={isEnglish ? "Search Dasan Pharmaceutical products..." : "다산제약 제품에 대한 검색 기능입니다"}
              className="w-full bg-transparent text-xs sm:text-[14px] font-medium text-gray-900 placeholder:text-gray-400 outline-none pr-2"
            />
            {searchKeyword && (
              <button
                type="button"
                onClick={() => setSearchKeyword('')}
                className="text-gray-400 hover:text-gray-600 p-1 mr-1 transition-colors cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="bg-brand-green hover:bg-brand-green-dark text-white rounded-full px-4.5 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-bold transition-all hover:shadow-xs active:scale-95 shrink-0 cursor-pointer"
            >
              {isEnglish ? 'Search' : '검색'}
            </button>
          </form>
          </div>
        </div>
      </ScrollReveal>

      </div>
    </section>
    </CdmoStickyCatch>

      {/* Quick View Interactive Modal */}
      <AnimatePresence>
        {selectedModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-fade-in">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-100 relative overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Modal Top Header with Close Button (Fixed above scroll area to prevent any scrollbar overlap) */}
              <div className="flex items-center justify-between px-6 sm:px-8 pt-5 sm:pt-6 pb-4 border-b border-gray-100 shrink-0 bg-white z-20">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold text-white ${getCategoryMeta(selectedModalItem.category).badgeBg}`}>
                    {getCategoryMeta(selectedModalItem.category).label}
                  </span>
                  <span className="text-xs text-gray-400 font-medium">
                    {selectedModalItem.date ? selectedModalItem.date.replace(/-/g, '.') : ''}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedModalItem(null)}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                </button>
              </div>

              {/* Scrollable Modal Content (Scrollbar strictly contained below the header) */}
              <div className="overflow-y-auto px-6 sm:px-8 pt-5 sm:pt-6 pb-8 sm:pb-10 space-y-5 flex-1 pr-4 sm:pr-6">
                {/* Modal Title */}
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">
                  {selectedModalItem.title}
                </h3>

                {/* Optional Image for Press Release */}
                {selectedModalItem.image && (
                  <div className="w-full overflow-hidden bg-white flex items-center justify-center">
                    <img
                      src={selectedModalItem.image}
                      alt={selectedModalItem.title}
                      className="max-h-[480px] w-auto h-auto object-contain mx-auto rounded-xl"
                    />
                  </div>
                )}

                {/* Modal Content */}
                <div className="text-xs sm:text-sm text-gray-700 leading-relaxed py-1 bg-white font-normal">
                  {isHtml(selectedModalItem.content) ? (
                    <div
                      className="modal-rich-text text-xs sm:text-sm text-gray-700 leading-relaxed space-y-1.5 [&_h1]:!text-sm sm:[&_h1]:!text-[15px] [&_h1]:!font-bold [&_h1]:!text-gray-900 [&_h1]:!mt-1 [&_h1]:!mb-2.5 [&_h1]:!leading-snug [&_h2]:!text-xs sm:[&_h2]:!text-sm [&_h2]:!font-bold [&_h2]:!text-gray-800 [&_h2]:!mt-1 [&_h2]:!mb-5 sm:[&_h2]:!mb-6 [&_h2]:!leading-snug [&_blockquote]:!mb-5 sm:[&_blockquote]:!mb-6 [&_h3]:!text-xs sm:[&_h3]:!text-sm [&_h3]:!font-semibold [&_h3]:!text-gray-800 [&_h3]:!mb-2 [&_p]:!text-xs sm:[&_p]:!text-sm [&_p]:!leading-relaxed [&_p]:!mb-2 [&_p]:!text-gray-700 [&_span]:!text-xs sm:[&_span]:!text-sm [&_span]:!bg-transparent [&_a]:!text-xs sm:[&_a]:!text-sm [&_a]:!text-brand-green [&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:!text-brand-green-dark [&_a]:!break-all [&_a]:cursor-pointer"
                      dangerouslySetInnerHTML={{
                        __html: linkifyHtml(sanitizeHtml(cleanHtmlContent(selectedModalItem.content)))
                      }}
                    />
                  ) : (
                    <div className="whitespace-pre-line text-xs sm:text-sm text-gray-700 leading-relaxed">
                      {selectedModalItem.content ? (
                        String(selectedModalItem.content)
                          .split(/(https?:\/\/[^\s<>"'()[\]{}]+)/gi)
                          .map((part: string, idx: number) => {
                            if (/^https?:\/\//i.test(part)) {
                              let urlText = part;
                              let trailing = '';
                              while (urlText.length > 0 && /[.,;:!?]$/.test(urlText)) {
                                trailing = urlText.slice(-1) + trailing;
                                urlText = urlText.slice(0, -1);
                              }
                              return (
                                <React.Fragment key={idx}>
                                  <a
                                    href={urlText}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-green underline underline-offset-2 hover:text-brand-green-dark break-all cursor-pointer"
                                  >
                                    {urlText}
                                  </a>
                                  {trailing}
                                </React.Fragment>
                              );
                            }
                            return (
                              <React.Fragment key={idx}>
                                {formatSentenceLineBreaks(part)}
                              </React.Fragment>
                            );
                          })
                      ) : (
                        isEnglish ? 'Detailed content for this notice.' : '본 소식에 대한 세부 내용입니다.'
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
