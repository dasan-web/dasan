'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function HtmlLangSync() {
  const pathname = usePathname();

  useEffect(() => {
    const nextLang = pathname?.startsWith('/en') ? 'en' : 'ko';
    if (document.documentElement.lang !== nextLang) {
      document.documentElement.lang = nextLang;
    }
  }, [pathname]);

  return null;
}
