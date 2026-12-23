'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';

const MIN_ZOOM = 80;
const MAX_ZOOM = 150;
const STEP_ZOOM = 10;
const DEFAULT_ZOOM = 100;
const STORAGE_KEY = 'dasan_mobile_page_zoom';

interface MobileZoomControlProps {
  isEnglish?: boolean;
}

function clampZoom(value: number): number {
  const snapped = Math.round(value / STEP_ZOOM) * STEP_ZOOM;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, snapped));
}

function applyZoomToDocument(zoomPercent: number) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (zoomPercent === DEFAULT_ZOOM) {
    root.removeAttribute('data-page-zoom');
    root.removeAttribute('data-page-zoom-dir');
    root.style.removeProperty('--page-zoom');
  } else {
    root.setAttribute('data-page-zoom', String(zoomPercent));
    root.setAttribute('data-page-zoom-dir', zoomPercent > DEFAULT_ZOOM ? 'in' : 'out');
    root.style.setProperty('--page-zoom', String(zoomPercent / 100));
  }
}

export default function MobileZoomControl({ isEnglish = false }: MobileZoomControlProps) {
  const [zoomPercent, setZoomPercent] = useState<number>(DEFAULT_ZOOM);
  const [toastLabel, setToastLabel] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed)) {
          const next = clampZoom(parsed);
          setZoomPercent(next);
          applyZoomToDocument(next);
        }
      }
    } catch {
      // Ignore storage access errors in restricted private modes
    }

    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      applyZoomToDocument(DEFAULT_ZOOM);
    };
  }, []);

  const showToast = (next: number) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    if (next === DEFAULT_ZOOM) {
      setToastLabel(isEnglish ? 'Default size (100%)' : '기본 크기 (100%)');
    } else if (next > DEFAULT_ZOOM) {
      setToastLabel(isEnglish ? `Zoomed in (${next}%)` : `화면 확대 (${next}%)`);
    } else {
      setToastLabel(isEnglish ? `Zoomed out (${next}%)` : `화면 축소 (${next}%)`);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastLabel(null);
    }, 1300);
  };

  const updateZoom = (next: number) => {
    const clamped = clampZoom(next);
    setZoomPercent(clamped);
    applyZoomToDocument(clamped);
    try {
      if (clamped === DEFAULT_ZOOM) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, String(clamped));
      }
    } catch {
      // Ignore storage errors
    }
    showToast(clamped);
  };

  const handleZoomOut = () => {
    if (zoomPercent <= MIN_ZOOM) return;
    updateZoom(zoomPercent - STEP_ZOOM);
  };

  const handleZoomIn = () => {
    if (zoomPercent >= MAX_ZOOM) return;
    updateZoom(zoomPercent + STEP_ZOOM);
  };

  const handleReset = () => {
    if (zoomPercent === DEFAULT_ZOOM) {
      showToast(DEFAULT_ZOOM);
      return;
    }
    updateZoom(DEFAULT_ZOOM);
  };

  const isAdjusted = zoomPercent !== DEFAULT_ZOOM;

  return (
    <>
      <div
        role="group"
        aria-label={isEnglish ? 'Page zoom controls' : '화면 확대 축소'}
        className="inline-flex items-center h-9 rounded-full border border-gray-300 bg-gray-50/95 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden select-none shrink-0"
      >
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoomPercent <= MIN_ZOOM}
          aria-label={isEnglish ? 'Zoom out' : '화면 축소'}
          title={isEnglish ? 'Zoom out' : '화면 축소'}
          className="h-full px-2 sm:px-2.5 inline-flex items-center justify-center gap-0.5 text-[11px] font-bold text-gray-800 hover:bg-gray-200/80 active:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-400 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <ZoomOut size={13} strokeWidth={2.3} className="shrink-0" />
          <span>{isEnglish ? '-' : '축소'}</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          aria-label={isEnglish ? `Current zoom ${zoomPercent}%, tap to reset` : `현재 화면 크기 ${zoomPercent}%, 누르면 기본 크기로 복원`}
          title={isEnglish ? 'Reset to 100%' : '기본 크기(100%)로 복원'}
          className={`h-full px-1.5 sm:px-2 min-w-[40px] inline-flex items-center justify-center text-[11px] font-extrabold tabular-nums border-x border-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-400 transition-colors cursor-pointer whitespace-nowrap ${
            isAdjusted
              ? 'bg-white text-brand-green'
              : 'bg-white/70 text-gray-700 hover:bg-white'
          }`}
        >
          {zoomPercent}%
        </button>

        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoomPercent >= MAX_ZOOM}
          aria-label={isEnglish ? 'Zoom in' : '화면 확대'}
          title={isEnglish ? 'Zoom in' : '화면 확대'}
          className="h-full px-2 sm:px-2.5 inline-flex items-center justify-center gap-0.5 text-[11px] font-bold text-gray-800 hover:bg-gray-200/80 active:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-400 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <ZoomIn size={13} strokeWidth={2.3} className="shrink-0" />
          <span>{isEnglish ? '+' : '확대'}</span>
        </button>
      </div>

      {toastLabel && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[72px] sm:top-[88px] left-1/2 -translate-x-1/2 z-[60] pointer-events-none px-4 py-1.5 rounded-full bg-gray-900/90 text-white text-xs font-bold shadow-lg whitespace-nowrap"
        >
          {toastLabel}
        </div>
      )}
    </>
  );
}
