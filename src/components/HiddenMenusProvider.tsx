'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

interface HiddenMenusContextValue {
  hiddenSlugs: string[];
  isLoaded: boolean;
}

const DEFAULT_FALLBACK_SLUGS = ['business/finished/pharmacy', 'about/location', 'header/eng'];

const HiddenMenusContext = createContext<HiddenMenusContextValue>({
  hiddenSlugs: DEFAULT_FALLBACK_SLUGS,
  isLoaded: false,
});

interface HiddenMenusProviderProps {
  initialHiddenKeys: string[];
  initialLoaded: boolean;
  children: React.ReactNode;
}

export function HiddenMenusProvider({
  initialHiddenKeys,
  initialLoaded,
  children,
}: HiddenMenusProviderProps) {
  const pathname = usePathname();
  const isManagement = pathname?.startsWith('/management');
  const [hiddenSlugs, setHiddenSlugs] = useState<string[]>(initialHiddenKeys);
  const [isLoaded, setIsLoaded] = useState<boolean>(initialLoaded);

  useEffect(() => {
    if (isManagement) return;
    let cancelled = false;

    fetch('/api/navigation/hidden', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type');
        if (ct && ct.includes('application/json')) return res.json();
        return null;
      })
      .then((data) => {
        if (cancelled) return;
        if (data && Array.isArray(data.hiddenKeys)) {
          setHiddenSlugs(data.hiddenKeys);
          setIsLoaded(true);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Failed to refresh hidden menus:', err);
          setIsLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isManagement, pathname]);

  return (
    <HiddenMenusContext.Provider value={{ hiddenSlugs, isLoaded }}>
      {children}
    </HiddenMenusContext.Provider>
  );
}

export function useHiddenMenus() {
  return useContext(HiddenMenusContext);
}
