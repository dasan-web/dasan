import React from 'react';
import Link from 'next/link';
import MainProductShowcase from '@/components/MainProductShowcase';
import MainProductNews from '@/components/MainProductNews';
import ScrollIndicator from '@/components/ScrollIndicator';
import ScrollReveal from '@/components/ScrollReveal';
import HeroBackground from '@/components/HeroBackground';
import ScrollNav from '@/components/ScrollNav';
import PopupWrapper from '@/components/PopupWrapper';
import CoreBusinessSection from '@/components/CoreBusinessSection';
import CdmoStickyCatch from '@/components/CdmoStickyCatch';
import { query } from '@/lib/db';
import { buildSeoMetadata } from '@/lib/seo';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return buildSeoMetadata({
    pageKeys: ['seo/en/main'],
    canonicalPath: '/en',
    fallbackTitle: 'Dasan Pharmaceutical | Global CDMO Company',
    fallbackKeywords: 'Dasan Pharmaceutical, Pharmaceutical CDMO, DDS, API, dspharm',
    fallbackDescription:
      'Dasan Pharmaceutical is a global CDMO pharmaceutical company creating a healthy life through continuous R&D and high-quality drug production.',
    locale: 'en',
  });
}

export default async function Home() {
  let pressNews = [];
  let products = [];
  let isProductsHidden = false;

  try {
    const settingResult = await query("SELECT is_hidden FROM admin_contents WHERE page_key = 'main/products'");
    if (settingResult && settingResult.length > 0) {
      isProductsHidden = settingResult[0].is_hidden === 1 || settingResult[0].is_hidden === true;
    }
  } catch (err) {
    console.error('Failed to fetch main/products visibility:', err);
  }

  try {
    pressNews = await query(
      "SELECT * FROM news WHERE category = 'press' ORDER BY created_at DESC LIMIT 20"
    );
  } catch (err) {
    console.error('Failed to fetch press news for main page:', err);
  }

  try {
    const rawProducts = await query(
      `SELECT id, name, english_name, type, efficacy, file_url, ingredient, appearance 
       FROM products 
       ORDER BY 
         CASE 
           WHEN name LIKE '%클피그렐%' THEN 1
           WHEN name LIKE '%트윈액트%' THEN 2
           WHEN name LIKE '%디스포지%' THEN 3
           WHEN name LIKE '%세비텐션%' THEN 4
           WHEN name LIKE '%프리투스%' THEN 5
           ELSE 6
         END, 
         id ASC 
       LIMIT 30`
    );
    if (rawProducts && rawProducts.length > 0) {
      products = rawProducts.map((p: any) => ({
        id: p.id,
        name: p.name,
        englishName: p.english_name || '',
        type: p.type,
        efficacy: p.efficacy,
        file_url: p.file_url || null,
        ingredient: p.ingredient || null,
        appearance: p.appearance || null,
      }));
    }
  } catch (err) {
    console.error('Failed to fetch products for main page:', err);
  }

  return (
    <div style={{ overflowAnchor: 'none' }} className="w-full bg-white flex flex-col">
      <PopupWrapper />
      {/* 1. Hero Banner Section (downward-only gentle sticky scroll-catch matching CDMO) */}
      <CdmoStickyCatch id="hero" holdVh={0.55} minTop={96} maxTop={96} downOnly>
      <section className="relative w-full min-h-[500px] sm:min-h-[540px] md:min-h-[calc(100vh-96px)] h-auto pb-12 sm:pb-16 md:pb-24 overflow-x-hidden flex items-start pt-14 md:pt-12 lg:pt-14 bg-white select-none">
        {/* Background DNA Helix Image - Spring Mouse Parallax & Ken Burns Zoom */}
        <HeroBackground />

        {/* Content Container */}
        <div className="relative z-10 w-full px-4 sm:px-6 md:px-16 lg:px-24 select-none">
          <div className="w-full text-left space-y-3 sm:space-y-4 md:space-y-6">
            {/* Main Headline */}
            <div className="space-y-1.5 md:space-y-3">
              <h1 className="text-[22px] sm:text-3xl md:text-4xl lg:text-5xl text-white tracking-tight leading-tight lg:whitespace-nowrap drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] select-none">
                <span className="font-paperlogy font-[800]">Global CDMO company</span><br className="md:hidden" />
                <span className="font-paperlogy font-[900]"> through DDS.</span>
              </h1>
            </div>

            {/* Slogan */}
            <h2 className="text-[17px] sm:text-2xl md:text-3xl lg:text-4xl font-pretendard font-bold text-white tracking-tight leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] select-none">
              Happy people make a healthy world.
            </h2>

            {/* English Paragraph Description */}
            <p className="text-[12.5px] sm:text-base md:text-lg lg:text-xl text-white/95 leading-relaxed max-w-5xl font-paperlogy font-[500] pt-0.5 sm:pt-1.5 md:pt-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] select-none">
              Dasan Pharmaceutical is constantly striving to research formulation and synthesis technologies and produce high-quality pharmaceuticals for the health and happiness of mankind, based on the founding philosophy of loving the people inspired by Jeong Yak-yong, Korea's greatest pragmatic scholar.
            </p>

            {/* Learn More Button */}
            <div className="pt-1.5 sm:pt-3 md:pt-6">
              <Link
                href="/en/about/intro"
                className="inline-flex items-center gap-2 bg-white text-brand-green hover:bg-brand-green hover:text-white font-pretendard font-bold px-6 py-2.5 sm:px-8 sm:py-3.5 lg:px-11 lg:py-4.5 rounded-full transition-all duration-300 text-xs sm:text-sm lg:text-base shadow-[0_4px_16px_rgba(0,0,0,0.2)] hover:shadow-green-glow hover:-translate-y-0.5 group cursor-pointer"
              >
                <span>Learn More</span>
                <ArrowRight className="w-4 h-4 sm:w-4.5 sm:h-4.5 lg:w-5 lg:h-5 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Mouse indicator at bottom center */}
        <ScrollIndicator />
      </section>
      </CdmoStickyCatch>

      {/* 2. Slogan Intro & Core Business Section (Figure 1 -> Figure 2) */}
      <CoreBusinessSection />

      {/* 3. Finished Products Showcase Section */}
      {!isProductsHidden && <MainProductShowcase initialProducts={products} />}

      {/* 3. News Section (Product News & Press Release with Tabs) */}
      <MainProductNews initialPressNews={pressNews} />

      {/* Floating dot page navigator */}
      <ScrollNav hideProducts={isProductsHidden} />

      {/* 4. Inquiry Bottom Banner */}
      <ScrollReveal>
        <div className="w-full bg-gradient-to-r from-brand-green to-brand-green-dark py-8 md:py-10 px-4 sm:px-6 md:px-16 lg:px-24 z-10">
          <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-6 md:gap-8">
            {/* Left Column: Title & Sub (+ Mobile Contact Us Button on Top-Right) */}
            <div className="flex items-center justify-between gap-3 md:block">
              <div className="text-left space-y-1.5 font-pretendard min-w-0">
                <h3 className="text-white font-semibold text-xl md:text-2xl tracking-tight leading-tight">
                  Contact Us
                </h3>
                <p className="text-white/90 text-xs md:text-sm font-semibold break-keep">
                  Please feel free to contact us if you have any questions about Dasan Pharmaceutical.
                </p>
              </div>
              <div className="md:hidden shrink-0">
                <Link
                  href="/en/contact/inquiry"
                  className="inline-block bg-white hover:bg-gray-200 text-brand-green hover:text-brand-green-dark font-pretendard font-semibold px-5 sm:px-7 py-2 sm:py-2.5 rounded-full transition-all duration-200 text-xs shadow-sm hover:shadow-md cursor-pointer whitespace-nowrap"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {/* Right Column: Operating Hours & Desktop Button */}
            <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
              <div className="flex flex-col items-center gap-1">
                <span className="text-white font-bold text-base md:text-lg tracking-wider tabular-nums leading-tight">
                  +82-2-2679-5206
                </span>
                <div className="grid grid-cols-[auto_auto_auto_auto] items-center gap-x-2.5 gap-y-0.5 text-white/85 font-medium text-[11px] md:text-xs leading-relaxed">
                  <span className="font-semibold text-white/95">Weekdays</span>
                  <span className="tabular-nums">09:00 AM</span>
                  <span className="text-white/60 text-center">-</span>
                  <span className="tabular-nums">06:00 PM</span>

                  <span className="font-semibold text-white/95">Lunch</span>
                  <span className="tabular-nums">12:30 PM</span>
                  <span className="text-white/60 text-center">-</span>
                  <span className="tabular-nums">01:30 PM</span>
                </div>
              </div>
              <div className="hidden md:block">
                <Link
                  href="/en/contact/inquiry"
                  className="inline-block bg-white hover:bg-gray-200 text-brand-green hover:text-brand-green-dark font-pretendard font-semibold px-8 py-2.5 md:px-10 md:py-3 rounded-full transition-all duration-200 text-xs md:text-sm shadow-sm hover:shadow-md cursor-pointer"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
