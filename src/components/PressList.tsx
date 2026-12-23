'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Download,
  FileText,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { sanitizeHtml, linkifyHtml } from '@/lib/sanitize';

export interface NewsItem {
  id: number;
  category: string;
  sub_category?: string | null;
  title: string;
  content: string;
  views: number;
  created_at: string;
  file_url?: string | null;
  file_name?: string | null;
}

interface PressListProps {
  initialNews: NewsItem[];
  category?: string;
  isEnglish?: boolean;
}

const isHtmlContent = (str?: string): boolean => {
  if (!str) return false;
  return /<[a-z][\s\S]*>/i.test(str);
};

const stripHtmlTags = (str?: string): string => {
  if (!str) return '';
  return str.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
};

const getFileExtLabel = (fileName?: string | null, fileUrl?: string | null): string => {
  const source = (fileName || fileUrl || '').split('?')[0].trim();
  if (!source) return 'FILE';
  const match = source.match(/\.([a-zA-Z0-9]+)$/);
  if (!match) return 'FILE';
  const ext = match[1].toUpperCase();
  if (ext === 'JPG' || ext === 'JPEG' || ext === 'PNG' || ext === 'WEBP' || ext === 'GIF') return 'IMG';
  if (ext === 'HWPX' || ext === 'WPX') return 'HWP';
  if (ext === 'LSX') return 'XLSX';
  return ext.slice(0, 4);
};

const isImageUrl = (url?: string | null): boolean => {
  if (!url) return false;
  return (
    /\.(jpg|jpeg|png|gif|webp|svg|bmp|avif)($|\?)/i.test(url) ||
    url.includes('/image/upload/')
  );
};

const formatDateDot = (raw?: string | Date | null): string => {
  if (!raw) return '';
  const d = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(d.getTime())) {
    return String(raw).slice(0, 10).replace(/-/g, '.');
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);
  const y = parts.find((p) => p.type === 'year')?.value ?? '';
  const m = parts.find((p) => p.type === 'month')?.value ?? '';
  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  return y && m && day ? `${y}.${m}.${day}` : '';
};

export default function PressList({
  initialNews,
  category,
  isEnglish: isEnglishProp,
}: PressListProps) {
  const pathname = usePathname();
  const isEnglish = isEnglishProp ?? Boolean(pathname?.startsWith('/en'));
  const resolvedCategory = category || initialNews[0]?.category || 'press';

  const [newsList, setNewsList] = useState<NewsItem[]>(initialNews);
  const [searchField, setSearchField] = useState<string>('제목');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    let active = true;
    fetch(`/api/news?category=${encodeURIComponent(resolvedCategory)}`)
      .then((res) => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type');
        if (ct && ct.includes('application/json')) return res.json();
        return null;
      })
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setNewsList(data);
        }
      })
      .catch((err) => console.error('Failed to refresh news list:', err));

    return () => {
      active = false;
    };
  }, [resolvedCategory]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return newsList;

    return newsList.filter((item) => {
      if (searchField === '제목') {
        return item.title.toLowerCase().includes(q);
      }
      if (searchField === '내용') {
        return stripHtmlTags(item.content).toLowerCase().includes(q);
      }
      return (
        item.title.toLowerCase().includes(q) ||
        stripHtmlTags(item.content).toLowerCase().includes(q)
      );
    });
  }, [newsList, searchField, searchQuery]);

  const isNoticeItem = (item: NewsItem) => item.sub_category === '공지';

  const noticeItems = useMemo(
    () => filteredItems.filter((item) => isNoticeItem(item)),
    [filteredItems]
  );

  const regularItems = useMemo(
    () => filteredItems.filter((item) => !isNoticeItem(item)),
    [filteredItems]
  );

  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(regularItems.length / itemsPerPage));

  const paginatedRegularItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return regularItems.slice(start, start + itemsPerPage);
  }, [regularItems, currentPage, itemsPerPage]);

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxVisible = 10;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = startPage + maxVisible - 1;

    if (endPage > totalPages) {
      endPage = totalPages;
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }, [currentPage, totalPages]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
    setExpandedId(null);
  };

  const handleRowClick = (item: NewsItem) => {
    if (expandedId === item.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(item.id);
    setNewsList((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, views: (n.views || 0) + 1 } : n))
    );
    fetch(`/api/news/views?id=${item.id}`, { method: 'POST' }).catch(() => {});
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setExpandedId(null);
    }
  };

  const renderLinkedText = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);

    return parts.map((part, i) => {
      if (/^https?:\/\//i.test(part)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-green hover:underline break-all font-semibold"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  const emptyMessage =
    resolvedCategory === 'ir'
      ? isEnglish
        ? 'No notices found.'
        : '검색 조건에 해당되는 게시글이 없습니다.'
      : isEnglish
        ? 'No press releases found.'
        : '검색 조건에 해당되는 보도자료가 없습니다.';

  return (
    <div className="w-full max-w-[1100px] mx-auto py-2 animate-fade-in-up font-sans text-gray-800">
      {/* 1. Total Info & Search Bar Row (Matching ProductNewsBoard style) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
        {/* Left: Total Count Info */}
        <div className="flex items-center space-x-2 text-xs md:text-sm text-gray-700">
          <span className="font-semibold text-gray-800">
            Total:{' '}
            <strong className="text-brand-green font-extrabold text-sm md:text-base">
              {totalItems}
            </strong>
            {isEnglish ? '' : '건'}
          </span>
          <span className="text-gray-400 font-normal text-xs">
            [{currentPage}/{totalPages}]
          </span>
        </div>

        {/* Right: Search Controls */}
        <div className="flex items-center space-x-2">
          {/* Select Dropdown */}
          <div className="relative">
            <select
              value={searchField}
              onChange={(e) => {
                setSearchField(e.target.value);
                setCurrentPage(1);
              }}
              className="appearance-none border border-gray-200 rounded-full bg-white pl-4 pr-8 py-2 text-xs md:text-sm font-medium text-gray-700 focus:border-gray-400 focus:ring-2 focus:ring-gray-200 focus:outline-none transition-all cursor-pointer shadow-2xs"
            >
              <option value="제목">{isEnglish ? 'Title' : '제목'}</option>
              <option value="내용">{isEnglish ? 'Content' : '내용'}</option>
              <option value="전체">{isEnglish ? 'All' : '전체'}</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-green w-3.5 h-3.5 pointer-events-none" />
          </div>

          {/* Search Input Box */}
          <div className="relative flex-1 sm:flex-none sm:w-60 md:w-72 min-w-0">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={isEnglish ? 'Enter search keyword' : '검색어를 입력해 주세요'}
              className="w-full border border-gray-200 rounded-full bg-white pl-4 pr-9 py-2 text-xs md:text-sm text-gray-800 placeholder-gray-400 focus:border-gray-400 focus:ring-2 focus:ring-gray-200 focus:outline-none transition-all shadow-2xs"
            />
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-green w-4 h-4 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* 2. Main Notice Table (Mobile: Title + Date only, Desktop: No. + Title + Date + Views) */}
      <div className="w-full overflow-x-auto">
        <table className="w-full md:min-w-[650px] border-collapse border-t-2 border-t-brand-green text-sm text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-gray-700 text-xs md:text-sm font-bold">
              <th className="hidden md:table-cell py-4 px-4 text-center w-[10%]">
                {isEnglish ? 'No.' : '번호'}
              </th>
              <th className="py-3.5 md:py-4 px-3 md:px-5 text-left md:w-[60%]">
                {isEnglish ? 'Title' : '제목'}
              </th>
              <th className="py-3.5 md:py-4 px-2.5 md:px-4 text-center w-[92px] md:w-[18%] whitespace-nowrap">
                {isEnglish ? 'Date' : '등록일'}
              </th>
              <th className="hidden md:table-cell py-4 px-4 text-center w-[12%]">
                {isEnglish ? 'Views' : '조회수'}
              </th>
            </tr>
          </thead>

          <tbody className="bg-white">
            {noticeItems.length === 0 && paginatedRegularItems.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-14 text-center text-gray-400 text-xs md:text-sm">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              [
                ...noticeItems.map((item) => ({ item, isNotice: true, itemNumber: null as number | null })),
                ...paginatedRegularItems.map((item, index) => ({
                  item,
                  isNotice: false,
                  itemNumber: regularItems.length - ((currentPage - 1) * itemsPerPage + index),
                })),
              ].map(({ item, isNotice, itemNumber }) => {
                const isExpanded = expandedId === item.id;
                return (
                  <React.Fragment key={item.id}>
                    {/* Row Item */}
                    <tr
                      onClick={() => handleRowClick(item)}
                      className={`transition-colors text-gray-700 cursor-pointer border-b border-gray-100 ${
                        isExpanded ? 'bg-gray-100' : 'bg-white hover:bg-gray-50/50'
                      }`}
                    >
                      <td className="hidden md:table-cell py-4.5 px-4 text-center font-medium text-xs md:text-sm text-gray-400">
                        {isNotice ? (
                          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white text-black border border-gray-300 whitespace-nowrap">
                            {isEnglish ? 'Notice' : '공지'}
                          </span>
                        ) : (
                          itemNumber
                        )}
                      </td>
                      <td className="py-3.5 md:py-4.5 px-3 md:px-5 text-left">
                        <div
                          className={`flex items-center justify-between ${
                            isExpanded ? 'font-bold' : isNotice ? 'font-semibold' : 'font-normal'
                          } text-brand-blue transition-colors text-xs md:text-sm leading-snug`}
                        >
                          <span className="flex-1 pr-2 md:pr-3 flex items-start gap-1.5 md:gap-2 min-w-0">
                            {isNotice && (
                              <span className="md:hidden inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-black border border-gray-300 whitespace-nowrap shrink-0">
                                {isEnglish ? 'Notice' : '공지'}
                              </span>
                            )}
                            <span className="break-keep">{item.title}</span>
                            {(item.file_name || item.file_url) && (
                              <span
                                title={item.file_name || (isEnglish ? 'Attachment' : '첨부파일')}
                                aria-label={isEnglish ? 'Has attachment' : '첨부파일 있음'}
                                className="hidden md:inline-flex items-center gap-1 text-gray-500 text-[10px] font-semibold tracking-tight leading-none shrink-0 mt-[3px]"
                              >
                                <FileText className="w-3 h-3 stroke-[2.2]" />
                                <span>{getFileExtLabel(item.file_name, item.file_url)}</span>
                              </span>
                            )}
                          </span>
                          {isExpanded ? (
                            <ChevronDown
                              size={16}
                              className="text-brand-green flex-shrink-0 rotate-180 transition-transform duration-200"
                            />
                          ) : (
                            <ChevronDown
                              size={16}
                              className="text-gray-400 flex-shrink-0 transition-transform duration-200"
                            />
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 md:py-4.5 px-2.5 md:px-4 text-center text-[11px] md:text-sm text-gray-500 font-medium whitespace-nowrap tabular-nums">
                        {formatDateDot(item.created_at)}
                      </td>
                      <td className="hidden md:table-cell py-4.5 px-4 text-center text-xs md:text-sm text-gray-400 font-medium tabular-nums">
                        {Number(item.views ?? 0).toLocaleString('ko-KR')}
                      </td>
                    </tr>

                    {/* Accordion Detail View Row */}
                    {isExpanded && (
                      <tr className="bg-white">
                        <td className="hidden md:table-cell border-b border-gray-150" />
                        <td
                          colSpan={3}
                          className="py-5 px-3 md:py-6 md:pl-5 md:pr-6 text-left text-gray-900 leading-relaxed border-b border-gray-150"
                        >
                          <div className="bg-white animate-fade-in space-y-4">
                            <div className="font-sans font-normal text-[11pt] text-gray-900 antialiased leading-relaxed py-1 overflow-x-auto">
                              {isHtmlContent(item.content) ? (
                                <div
                                  className="space-y-1.5 font-sans font-normal text-[11pt] text-gray-900 antialiased [&_*]:![font-family:inherit] [&_*]:!text-[11pt] [&_*]:!text-gray-900 [&_*]:!leading-relaxed [&_*]:!static [&_h1]:!text-[12.5pt] [&_h1]:!font-bold [&_h1]:!mb-2.5 [&_h2]:!text-[12pt] [&_h2]:!font-bold [&_h2]:!mb-5 [&_blockquote]:!mb-5 [&_strong]:!font-semibold [&_b]:!font-semibold [&_p]:mb-2 [&_img]:max-w-full [&_img]:h-auto [&_table]:max-w-full [&_table]:border-collapse [&_a]:!text-brand-green [&_a]:underline [&_a]:underline-offset-2 [&_a]:break-all"
                                  dangerouslySetInnerHTML={{ __html: linkifyHtml(sanitizeHtml(item.content)) }}
                                />
                              ) : (
                                <div className="whitespace-pre-line font-sans font-normal text-[11pt] text-gray-900 antialiased">
                                  {item.content
                                    ? renderLinkedText(item.content)
                                    : isEnglish
                                      ? 'Detailed content for this press release.'
                                      : '본 보도자료에 대한 세부 내용입니다.'}
                                </div>
                              )}
                            </div>

                            {item.file_url && isImageUrl(item.file_url) && (
                              <div className="pt-1 max-w-xl rounded-xl overflow-hidden border border-gray-100 shadow-2xs bg-white flex items-center justify-center p-2">
                                <img
                                  src={item.file_url}
                                  alt={item.title}
                                  className="w-auto h-auto object-contain max-h-[500px]"
                                />
                              </div>
                            )}

                            {(item.file_name || item.file_url) && (
                              <div className="pt-2 flex justify-start">
                                <a
                                  href={item.file_url ? `/api/news/download?id=${item.id}` : '#'}
                                  download={item.file_name || (isEnglish ? 'Attachment' : '첨부파일')}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!item.file_url) {
                                      e.preventDefault();
                                      alert(
                                        isEnglish
                                          ? 'Attachment file is not yet available.'
                                          : '첨부파일이 아직 준비되지 않았습니다.'
                                      );
                                    }
                                  }}
                                  className="group inline-flex items-center space-x-2 text-[11pt] text-gray-900 transition-colors font-semibold py-1"
                                >
                                  <span>
                                    {item.file_name ||
                                      (isEnglish ? 'Download Attachment' : '첨부파일 다운로드')}
                                  </span>
                                  <Download className="w-4 h-4 text-gray-900 group-hover:text-brand-green transition-colors" />
                                </a>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* 3. Pagination Navigation (Matching ProductNewsBoard style) */}
      <div className="mt-8 flex items-center justify-center space-x-2 sm:space-x-3 text-xs md:text-sm text-gray-400 font-medium select-none">
        <button
          onClick={() => goToPage(1)}
          disabled={currentPage === 1}
          className="hover:text-brand-green disabled:opacity-30 disabled:cursor-not-allowed p-1 transition-colors"
          title={isEnglish ? 'First page' : '첫 페이지'}
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>

        <button
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
          className="hover:text-brand-green disabled:opacity-30 disabled:cursor-not-allowed p-1 transition-colors"
          title={isEnglish ? 'Previous page' : '이전 페이지'}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-2 md:space-x-3 px-1">
          {pageNumbers.map((num) => {
            const isCurrent = num === currentPage;
            return (
              <button
                key={num}
                onClick={() => goToPage(num)}
                className={`px-1.5 py-0.5 transition-colors ${
                  isCurrent
                    ? 'text-brand-green font-extrabold relative after:content-[""] after:absolute after:-bottom-0.5 after:left-1/2 after:-translate-x-1/2 after:w-3.5 after:h-[2.5px] after:bg-brand-green'
                    : 'text-gray-600 hover:text-brand-green font-normal'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="hover:text-brand-green disabled:opacity-30 disabled:cursor-not-allowed p-1 transition-colors"
          title={isEnglish ? 'Next page' : '다음 페이지'}
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          onClick={() => goToPage(totalPages)}
          disabled={currentPage === totalPages}
          className="hover:text-brand-green disabled:opacity-30 disabled:cursor-not-allowed p-1 transition-colors"
          title={isEnglish ? 'Last page' : '마지막 페이지'}
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
