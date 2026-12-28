import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ContactForm from '@/components/ContactForm';
import { buildSeoMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return buildSeoMetadata({
    pageKeys: ['seo/en/about/ci', 'seo/en/about'],
    canonicalPath: '/en/contact/inquiry/ci',
    fallbackTitle: 'CI Usage Request | Dasan Pharmaceutical',
    fallbackKeywords: 'Dasan Pharmaceutical, CI Usage Request, Logo Guideline, Brand Identity',
    fallbackDescription:
      'Request official Dasan Pharmaceutical CI guidelines and original logo files.',
    locale: 'en',
  });
}

export default function EnglishContactCIRequestPage() {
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
              CI Usage Request
            </h1>

            <Link
              href="/en/about/ci"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs sm:text-sm font-semibold text-gray-600 hover:text-brand-green transition-colors"
            >
              <ArrowLeft size={15} />
              <span>Back to CI Introduction</span>
            </Link>
          </div>

          {/* Form */}
          <div className="min-h-[550px] w-full max-w-5xl">
            <ContactForm inquiryType="ci" />
          </div>
        </div>
      </div>
    </div>
  );
}
