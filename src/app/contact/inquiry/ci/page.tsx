import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import { buildSeoMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return buildSeoMetadata({
    pageKeys: ['seo/about/ci', 'seo/about'],
    canonicalPath: '/contact/inquiry/ci',
    fallbackTitle: 'CI 사용 신청 | 다산제약',
    fallbackKeywords: '다산제약 CI 사용 신청, 로고 사용 신청, CI 가이드라인, 브랜드 아이덴티티',
    fallbackDescription:
      '다산제약 정식 CI 가이드라인 및 원본 파일 사용 신청 페이지입니다. 담당 부서 검토 및 승인 후 제공해 드립니다.',
    locale: 'ko',
  });
}

export default function ContactCIRequestPage() {
  return (
    <div className="relative bg-white py-16 md:py-24 min-h-screen">
      <div className="relative z-10 w-full px-3 sm:px-6 md:px-16 lg:px-24 mt-8">
        <div className="space-y-8 flex flex-col items-center w-full min-w-0">
          {/* Header */}
          <div className="pb-4 w-full text-center flex flex-col items-center">
            <div className="flex items-center justify-center space-x-2 text-xs font-bold uppercase tracking-widest text-brand-green mb-3">
              <span>Company</span>
              <span className="text-gray-300">/</span>
              <span className="text-gray-400">CI</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black text-brand-blue tracking-tight text-center mb-5">
              CI 사용 신청
            </h1>

            <Link
              href="/about/ci"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs sm:text-sm font-semibold text-gray-600 hover:text-brand-green transition-colors"
            >
              <ArrowLeft size={15} />
              <span>CI 소개로 돌아가기</span>
            </Link>
          </div>

          {/* Form (제품 문의(일반소비자) 폼 양식 기준) */}
          <div className="min-h-[550px] w-full max-w-5xl">
            <ContactForm inquiryType="ci" />
          </div>
        </div>
      </div>
    </div>
  );
}
