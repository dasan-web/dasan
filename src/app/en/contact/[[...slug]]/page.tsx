import React from 'react';
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { navigationData } from '@/lib/navigation';
import SubmenuTabBar from '@/components/SubmenuTabBar';
import { query } from '@/lib/db';
import { buildSeoMetadata, findNavTitle } from '@/lib/seo';
import { UserCheck, HelpCircle, Briefcase, FileText, CheckCircle2, ChevronRight, ClipboardList, Stethoscope } from 'lucide-react';
import PressList from '@/components/PressList';
import MediaGallery from '@/components/MediaGallery';
import JobList from '@/components/JobList';
import PhilosophyGraphic from '@/components/PhilosophyGraphic';
import TalentValuesInteractive from '@/components/TalentValuesInteractive';
import CareerProcessAlternating from '@/components/CareerProcessAlternating';
import type { Metadata } from 'next';

interface Params {
  params: Promise<{
    slug?: string[];
  }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const resolvedParams = await params;
  const slug = resolvedParams.slug || [];
  const joined = slug.join('/');
  const pageKey = `en/contact/${joined}`;
  const normalizedPath = joined ? `/contact/${joined}` : '/contact/newsroom/press';
  const canonicalPath = `/en${normalizedPath}`;
  const navTitle = findNavTitle(normalizedPath, true);

  return buildSeoMetadata({
    pageKeys: [`seo/${pageKey}`, 'seo/en/contact'],
    canonicalPath,
    fallbackTitle: navTitle ? `${navTitle} | Dasan Pharmaceutical` : 'Newsroom & Careers | Dasan Pharmaceutical',
    fallbackKeywords: 'Dasan Pharmaceutical, Newsroom, Press Releases, Media, Careers, Recruitment',
    fallbackDescription:
      'Stay updated with Dasan Pharmaceutical press releases, media gallery, and career opportunities.',
    locale: 'en',
  });
}

interface NewsItem {
  id: number;
  category: string;
  title: string;
  content: string;
  views: number;
  created_at: string;
  file_url?: string | null;
  file_name?: string | null;
}

export default async function ContactCatchAllPage({ params }: Params) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug || [];

  if (slug.length === 0) {
    redirect('/en/contact/newsroom/press');
  }

  const currentPath = `/contact/${slug.join('/')}`;
  const pageKey = `en/contact/${slug.join('/')}`;

  let dbContent: string | null = null;
  try {
    const results: any[] = []; // Disabled DB query for English page to use hardcoded translations
    if (results && results.length > 0) {
      dbContent = results[0].content;
    }
  } catch (err) {
    console.error('Failed to load db content:', err);
  }

  let activeTitle = 'Contact';
  let activeMajor = 'Newsroom';
  let activeMajorObj = null;
  
  const grandContact = navigationData.find(g => g.name === 'Connect');
  if (grandContact) {
    for (const major of grandContact.majors) {
      const sub = major.subMenus.find(s => s.link === currentPath);
      if (sub) {
        activeTitle = sub.enName || sub.name;
        activeMajor = major.enName || major.name;
        activeMajorObj = major;
        break;
      }
    }
  }

  // Handle Dynamic DB querying for Newsroom categories
  const getPressNews = async (category: string = 'press'): Promise<NewsItem[]> => {
    try {
      const dbNews = await query("SELECT * FROM news WHERE category = ? ORDER BY created_at DESC", [category]);
      return dbNews || [];
    } catch (err) {
      console.error(`Failed to query ${category} news, using fallback`, err);
      if (category === 'media') {
        return [];
      }
      return [
        {
          id: 1,
          category: 'press',
          title: 'Dasan Pharmaceutical Opens New R&D Center to Accelerate Innovative New Drug Pipeline',
          content: 'Dasan Pharmaceutical has officially opened its state-of-the-art R&D center to accelerate next-generation pharmaceutical pipeline development, focusing investment on advancing formulation technologies.',
          views: 124,
          created_at: new Date().toISOString(),
        },
        {
          id: 2,
          category: 'press',
          title: 'Dasan Pharmaceutical Signs CDMO Partnership MOU with Global Pharmaceutical Company',
          content: 'Through this agreement, Dasan Pharmaceutical plans to expand its high-difficulty solid dosage and IMD contract development and manufacturing (CDMO) business into global markets.',
          views: 98,
          created_at: new Date().toISOString(),
        }
      ];
    }
  };

  const renderContent = async () => {
    switch (currentPath) {
      case '/contact/newsroom/press': {
        const pressNews = await getPressNews('press');
        return (
          <div className="space-y-4 animate-fade-in-up w-full max-w-[1100px] mx-auto">
            <p className="text-gray-600 text-sm leading-relaxed">
              Corporate achievements and major press releases from Dasan Pharmaceutical.
            </p>
            
            <PressList initialNews={pressNews} category="press" isEnglish={true} />
          </div>
        );
      }
      case '/contact/newsroom/media': {
        const mediaNews = await getPressNews('media');
        return (
          <div className="space-y-6 animate-fade-in-up">
            <p className="text-gray-600 text-sm leading-relaxed">
              Media coverage and promotional materials from Dasan Pharmaceutical.
            </p>
            
            <MediaGallery initialNews={mediaNews} />
          </div>
        );
      }

      case '/contact/careers/talent': {
        return (
          <div className="animate-fade-in-up py-4">
            <TalentValuesInteractive isEnglish={true} dbContent={dbContent} />
          </div>
        );
      }

      case '/contact/careers/process': {
        return (
          <CareerProcessAlternating isEnglish={true} dbContent={dbContent} />
        );
      }

      case '/contact/careers/jobs': {
        let jobs: any[] = [];
        try {
          jobs = await query("SELECT * FROM news WHERE category = ? ORDER BY created_at DESC", ['jobs']);
        } catch (err) {
          console.error('Failed to load jobs:', err);
        }
        return (
          <div className="space-y-6 animate-fade-in-up">
            <JobList initialJobs={jobs} />
          </div>
        );
      }

      default:
        notFound();
    }
  };

  return (
    <div className="relative bg-white pt-8 pb-14 md:pt-10 md:pb-18 min-h-screen">
      <div className={`relative z-10 w-full ${currentPath.startsWith('/contact/careers') ? 'px-4 sm:px-6 md:px-8 lg:px-12 max-w-[1850px] mx-auto' : 'px-6 md:px-16 lg:px-24'} mt-2 md:mt-4`}>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Left Sidebar Submenu (PC) - Hidden by user request to remove left frame */}
          <aside className="lg:col-span-1 pr-6 border-r border-gray-100 hidden space-y-8">
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-black text-brand-green tracking-tight pb-2 border-b-2 border-brand-green inline-block">
                  {grandContact?.enName || grandContact?.name}
                </h3>
              </div>
              <nav className="space-y-6">
                {grandContact?.majors.map(major => (
                  <div key={major.enName || major.name} className="space-y-2 mt-5 first:mt-0">
                    {grandContact.majors.length > 1 && (
                      <h4 className="text-[12px] font-bold tracking-wider text-gray-400 uppercase">
                        {major.enName || major.name}
                      </h4>
                    )}
                    <ul className="space-y-1.5">
                      {major.subMenus.map(sub => {
                        const isActive = currentPath === sub.link;
                        return (
                          <li key={sub.name}>
                            <Link
                              href={`/en${sub.link}`}
                              className={`group flex items-center py-2 text-[15px] transition-all duration-200 ${
                                isActive
                                  ? 'text-brand-green font-black'
                                  : 'text-gray-500 hover:text-brand-green font-semibold hover:translate-x-0.5'
                              }`}
                            >
                              <span className={`mr-2 h-1.5 rounded-full bg-brand-green transition-all duration-300 ${
                                isActive ? 'w-1.5 opacity-100' : 'w-0 opacity-0 group-hover:w-1 group-hover:opacity-50'
                              }`} />
                              {sub.enName || sub.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>
          </aside>

          {/* Right Main Content - Expanded to full width (col-span-5) to remove sidebar frame space */}
          <div className="lg:col-span-5 space-y-6 flex flex-col items-center w-full">
            {/* Header - Centered for symmetry */}
            <div className="pb-4 md:pb-6 w-full text-center flex flex-col items-center">
              <div className="flex items-center justify-center space-x-2 text-xs font-bold uppercase tracking-widest text-brand-green mb-2.5">
                <span>{grandContact?.name}</span>
                <span className="text-gray-300">/</span>
                <span className="text-gray-400">{activeMajor}</span>
              </div>
              
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-brand-blue tracking-tight text-center mb-4">{activeTitle}</h1>

              {/* Premium Glassmorphic Tab Bar with Sliding Animation */}
              <SubmenuTabBar subMenus={activeMajorObj?.subMenus || []} currentPath={currentPath} />
            </div>

            {/* Dynamic Content - Width expanded to fill space for careers */}
            <div className={`w-full ${currentPath.startsWith('/en/contact/careers') ? 'max-w-full' : 'max-w-6xl'}`}>
              {await renderContent()}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
