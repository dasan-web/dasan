import React from 'react';
import type { Metadata } from 'next';
import { buildSeoMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  return buildSeoMetadata({
    pageKeys: ['seo/en/contact/inquiry/check', 'seo/en/contact'],
    canonicalPath: '/en/contact/inquiry/check',
    fallbackTitle: 'Check Inquiry | Dasan Pharmaceutical',
    fallbackKeywords: 'Dasan Pharmaceutical, Check Inquiry, Inquiry Status, Customer Service',
    fallbackDescription:
      'Check your submitted inquiry status and responses securely through email verification.',
    locale: 'en',
  });
}

export default function InquiryCheckLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
