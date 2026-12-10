import React from 'react';
import type { Metadata } from 'next';
import { buildSeoMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  return buildSeoMetadata({
    pageKeys: ['seo/contact/inquiry/check', 'seo/contact'],
    canonicalPath: '/contact/inquiry/check',
    fallbackTitle: '문의 내역 확인 | 다산제약',
    fallbackKeywords: '다산제약 문의 조회, 문의 내역 확인, 고객센터',
    fallbackDescription:
      '다산제약에 접수해주신 고객 문의 내역과 답변을 안전하게 이메일 인증을 통해 확인할 수 있습니다.',
    locale: 'ko',
  });
}

export default function InquiryCheckLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
