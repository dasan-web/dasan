import type { Metadata } from 'next';
import { Noto_Sans_KR } from 'next/font/google';
import './globals.css';
import React, { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';
import HtmlLangSync from '@/components/HtmlLangSync';
import { HiddenMenusProvider } from '@/components/HiddenMenusProvider';
import { getHiddenNavigationKeys } from '@/lib/hiddenMenus';
import { getSiteUrl, getSiteUrlObject } from '@/lib/siteUrl';

const notoSansKr = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['100', '300', '400', '500', '700', '900'],
  variable: '--font-noto-sans-kr',
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: getSiteUrlObject(),
  title: {
    default: '다산제약 | 의약품 CDMO 기업',
    template: '%s | 다산제약',
  },
  description:
    '다산제약은 지속적인 연구개발과 DDS 플랫폼 기술, 고품질의 의약품 생산을 통해 건강한 삶을 만들어가는 글로벌 의약품 CDMO 기업입니다.',
  keywords: '다산제약, 의약품 CDMO 기업, 제약회사, 신약개발, 완제의약품, API, 원료의약품, Dasan Pharmaceutical, dspharm',
  alternates: {
    canonical: '/',
    languages: {
      ko: '/',
      en: '/en',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: '다산제약',
    title: '다산제약 | 의약품 CDMO 기업',
    description:
      '다산제약은 지속적인 연구개발과 DDS 플랫폼 기술, 고품질의 의약품 생산을 통해 건강한 삶을 만들어가는 글로벌 의약품 CDMO 기업입니다.',
    url: siteUrl,
    images: [
      {
        url: '/dasan_logo_new_1.png',
        alt: '다산제약',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '다산제약 | 의약품 CDMO 기업',
    description:
      '다산제약은 지속적인 연구개발과 DDS 플랫폼 기술, 고품질의 의약품 생산을 통해 건강한 삶을 만들어가는 글로벌 의약품 CDMO 기업입니다.',
    images: ['/dasan_logo_new_1.png'],
  },
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: '주식회사 다산제약',
  alternateName: 'Dasan Pharmaceutical Co., Ltd.',
  url: siteUrl,
  logo: `${siteUrl}/dasan_logo_new_1.png`,
  description:
    'DDS 플랫폼 기술 기반의 글로벌 의약품 CDMO·완제의약품·원료의약품(API) 전문 제약기업',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { hiddenKeys, fromDb } = await getHiddenNavigationKeys();

  return (
    <html lang="ko" suppressHydrationWarning className={`${notoSansKr.variable} h-full`}>
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans bg-white antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <HtmlLangSync />
        <Suspense fallback={null}>
          <ScrollToTop />
        </Suspense>
        <HiddenMenusProvider initialHiddenKeys={hiddenKeys} initialLoaded={fromDb}>
          <Header />
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
        </HiddenMenusProvider>
      </body>
    </html>
  );
}
