import React from 'react';
import Link from 'next/link';
import { Info, ArrowRight } from 'lucide-react';

interface CIUsageGuideSectionProps {
  isEnglish?: boolean;
  isPreview?: boolean;
}

export default function CIUsageGuideSection({
  isEnglish = false,
  isPreview = false,
}: CIUsageGuideSectionProps) {
  const ctaHref = isEnglish ? '/en/contact/inquiry/ci' : '/contact/inquiry/ci';
  const ctaClassName =
    'inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#2E6B47] hover:bg-[#235437] active:bg-[#1A402A] text-white font-bold text-sm sm:text-[15px] shadow-md hover:shadow-lg transition-all duration-200 whitespace-nowrap cursor-pointer';

  return (
    <div className="mt-6 mb-6 w-full">
      <div className="w-full rounded-[24px] border-[1.5px] border-[#2E6B47] bg-gray-100 px-6 py-7 sm:px-10 sm:py-9 shadow-[0_6px_24px_rgba(42,92,67,0.05)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-0">
          {/* Left Guidance Content */}
          <div className="flex-1 md:pr-9 space-y-3.5 text-left">
            <p className="text-[11px] sm:text-xs font-extrabold tracking-[0.18em] text-[#7B8B83] uppercase">
              BRAND IDENTITY
            </p>
            <div className="flex items-center gap-2">
              <Info className="text-[#2E6B47] shrink-0" size={21} strokeWidth={2.2} />
              <h4 className="text-lg sm:text-[21px] font-extrabold text-[#2E6B47] tracking-tight">
                {isEnglish ? 'CI Usage Guide' : 'CI 사용 안내'}
              </h4>
            </div>

            {isEnglish ? (
              <div className="space-y-2.5 text-[13.5px] sm:text-[14.5px] text-gray-700 leading-[1.7] break-keep pt-0.5">
                <p>
                  Dasan Pharmaceutical&apos;s CI (logo, symbol, etc.) is our proprietary brand asset protected under trademark and copyright laws.
                </p>
                <p>
                  Unauthorized reproduction, modification, distribution, or commercial/malicious misuse without prior approval may result in{' '}
                  <strong className="font-bold text-gray-900">civil and criminal legal liability</strong> under applicable laws.
                </p>
                <p>
                  If you require the official CI guidelines and original files, please submit a request via the &lsquo;Request CI Usage&rsquo; button on the right. Files will be provided after review and approval by the responsible department.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-[13.5px] sm:text-[14.5px] text-gray-700 leading-[1.7] break-keep pt-0.5">
                <p>
                  다산제약의 CI(로고, 심볼 등)는 당사의 고유 자산이자 상표권 및 저작권법의 보호를 받는 브랜드 요소입니다.
                </p>
                <p>
                  사전 승인 없이 무단 복제, 변형, 배포하거나 상업적·악의적 목적으로 도용할 경우 관련 법령에 따라{' '}
                  <strong className="font-bold text-gray-900 whitespace-nowrap">민·형사상의 법적 책임</strong>을 질 수 있습니다.
                </p>
                <p>
                  정식 CI 가이드라인 및 원본 파일이 필요하신 경우, 우측 ‘CI 사용 신청하기’를 통해 요청해 주시면 담당 부서 검토 및 승인 후 제공해 드립니다.
                </p>
              </div>
            )}
          </div>

          {/* Right CTA Area */}
          <div className="md:pl-9 md:border-l md:border-gray-300 md:self-stretch flex items-center justify-center md:justify-end shrink-0 pt-2 md:pt-0">
            {isPreview ? (
              <span className={ctaClassName}>
                <span>{isEnglish ? 'Request CI Usage' : 'CI 사용 신청하기'}</span>
                <ArrowRight size={16} strokeWidth={2.3} />
              </span>
            ) : (
              <Link href={ctaHref} className={ctaClassName}>
                <span>{isEnglish ? 'Request CI Usage' : 'CI 사용 신청하기'}</span>
                <ArrowRight size={16} strokeWidth={2.3} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
