import type { Metadata } from 'next';
import { query } from '@/lib/db';
import { getSiteUrl } from '@/lib/siteUrl';
import { navigationData } from '@/lib/navigation';

export interface ParsedSeoFields {
  title: string;
  keywords: string;
  description: string;
}

/**
 * Safely parse admin SEO content stored as "title|keywords|description" (or JSON).
 * Recovers titles that themselves contain "|" (e.g. "다산제약 | 의약품 CDMO 기업|kw|desc")
 * and trims all whitespace.
 */
export function parseSeoContent(raw: string | null | undefined): ParsedSeoFields {
  if (!raw || typeof raw !== 'string') {
    return { title: '', keywords: '', description: '' };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { title: '', keywords: '', description: '' };
  }

  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      return {
        title: String(parsed.title || '').trim(),
        keywords: String(parsed.keywords || '').trim(),
        description: String(parsed.description || '').trim(),
      };
    } catch {
      // Fall through to pipe parsing
    }
  }

  const parts = trimmed.split('|').map((p) => p.trim());
  if (parts.length <= 1) {
    return { title: parts[0] || '', keywords: '', description: '' };
  }
  if (parts.length === 2) {
    return { title: parts[0] || '', keywords: parts[1] || '', description: '' };
  }
  if (parts.length === 3) {
    return { title: parts[0] || '', keywords: parts[1] || '', description: parts[2] || '' };
  }

  // When title itself contained "|", last two segments are keywords & description
  return {
    title: parts.slice(0, parts.length - 2).filter(Boolean).join(' | '),
    keywords: parts[parts.length - 2] || '',
    description: parts[parts.length - 1] || '',
  };
}

/**
 * Look up the human-readable page title from navigationData for a given Korean-normalized path.
 */
export function findNavTitle(normalizedPath: string, isEnglish = false): string | null {
  for (const grand of navigationData) {
    if (grand.link === normalizedPath) {
      return isEnglish ? grand.enName || grand.name : grand.name;
    }
    for (const major of grand.majors) {
      if (major.link === normalizedPath) {
        return isEnglish ? major.enName || major.name : major.name;
      }
      for (const sub of major.subMenus) {
        if (sub.link === normalizedPath) {
          return isEnglish ? sub.enName || sub.name : sub.name;
        }
      }
    }
  }
  return null;
}

export interface BuildSeoOptions {
  pageKeys: string[];
  canonicalPath: string;
  fallbackTitle: string;
  fallbackDescription: string;
  fallbackKeywords: string;
  locale?: 'ko' | 'en';
  ogImage?: string;
}

/**
 * Query DB SEO settings in priority order and build full Next.js Metadata
 * including canonical, hreflang alternates, OpenGraph, and Twitter card.
 */
export async function buildSeoMetadata(options: BuildSeoOptions): Promise<Metadata> {
  const {
    pageKeys,
    canonicalPath,
    fallbackTitle,
    fallbackDescription,
    fallbackKeywords,
    locale = 'ko',
    ogImage = '/dasan_logo_new_1.png',
  } = options;

  let parsed: ParsedSeoFields = { title: '', keywords: '', description: '' };

  try {
    for (const key of pageKeys) {
      const rows = await query<any[]>('SELECT content FROM admin_contents WHERE page_key = ?', [key]);
      if (rows && rows.length > 0 && rows[0].content && String(rows[0].content).trim()) {
        parsed = parseSeoContent(rows[0].content);
        break;
      }
    }
  } catch (err) {
    console.error('Failed to load SEO metadata for', pageKeys[0], err);
  }

  const rawTitle = parsed.title || fallbackTitle;
  const brandLabel = locale === 'en' ? 'Dasan Pharmaceutical' : '다산제약';
  const hasBrand = /다산제약|dasan/i.test(rawTitle);
  const fullTitle = hasBrand ? rawTitle : `${rawTitle} | ${brandLabel}`;
  const description = parsed.description || fallbackDescription;
  const keywords = parsed.keywords || fallbackKeywords;

  const siteUrl = getSiteUrl();
  const cleanCanonical = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const koPath = cleanCanonical.startsWith('/en')
    ? cleanCanonical.replace(/^\/en/, '') || '/'
    : cleanCanonical;
  const enPath = koPath === '/' ? '/en' : `/en${koPath}`;

  return {
    title: hasBrand ? { absolute: rawTitle } : rawTitle,
    description,
    keywords,
    alternates: {
      canonical: cleanCanonical,
      languages: {
        ko: koPath,
        en: enPath,
      },
    },
    openGraph: {
      type: 'website',
      locale: locale === 'en' ? 'en_US' : 'ko_KR',
      siteName: brandLabel,
      title: fullTitle,
      description,
      url: `${siteUrl}${cleanCanonical}`,
      images: [
        {
          url: ogImage,
          alt: brandLabel,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}
