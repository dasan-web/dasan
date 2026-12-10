'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error boundary:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-white px-6 py-24">
      <div className="max-w-lg w-full text-center space-y-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-rose-600">
          Service Notice
        </p>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight break-keep">
          일시적인 오류가 발생했습니다.
        </h1>
        <p className="text-sm sm:text-base text-slate-500 leading-relaxed break-keep">
          페이지를 불러오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-brand-green hover:bg-brand-green/90 text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
          >
            다시 시도
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-slate-200 hover:border-brand-green text-slate-700 hover:text-brand-green font-bold text-sm transition-colors"
          >
            메인 페이지로 이동
          </Link>
        </div>
      </div>
    </div>
  );
}
