import React from 'react';
import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/siteUrl';

export const metadata: Metadata = {
  title: {
    default: 'Dasan Pharmaceutical | Global CDMO Company',
    template: '%s | Dasan Pharmaceutical',
  },
  description:
    'Dasan Pharmaceutical is a global CDMO pharmaceutical company specializing in DDS platform technology, finished drugs, and API manufacturing.',
  keywords: 'Dasan Pharmaceutical, Pharmaceutical CDMO, DDS, API, dspharm',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Dasan Pharmaceutical',
    url: `${getSiteUrl()}/en`,
    images: [{ url: '/dasan_logo_new_1.png', alt: 'Dasan Pharmaceutical' }],
  },
};

export default function EnglishLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
