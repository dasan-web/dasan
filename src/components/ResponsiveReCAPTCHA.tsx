'use client';

import React, { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';

const RECAPTCHA_BASE_WIDTH = 304;
const RECAPTCHA_BASE_HEIGHT = 78;

interface ResponsiveReCAPTCHAProps {
  sitekey: string;
  hl?: string;
  onChange: (token: string | null) => void;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Responsive wrapper around Google reCAPTCHA v2 (`304x78` fixed widget).
 * - Keeps native 1:1 sizing whenever the container is >= 304px wide (standard mobile & desktop).
 * - Smoothly scales down on narrow viewports (< 304px inner width) with zero overflow or clipping.
 * - Remounts the iframe if `devicePixelRatio` changes (e.g. toggling Chrome DevTools mobile emulation)
 *   so the browser re-initializes the cross-origin iframe compositor surface cleanly.
 */
const ResponsiveReCAPTCHA = forwardRef<ReCAPTCHA, ResponsiveReCAPTCHAProps>(
  function ResponsiveReCAPTCHA({ sitekey, hl = 'ko', onChange }, ref) {
    const outerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);
    const [dprKey, setDprKey] = useState(0);
    const lastDprRef = useRef<number | null>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useIsomorphicLayoutEffect(() => {
      const el = outerRef.current;
      if (!el) return;

      const updateScale = () => {
        const clientW = el.clientWidth;
        const rectWidth = el.getBoundingClientRect().width;
        const availableWidth = clientW > 0 ? clientW : rectWidth;
        if (availableWidth > 0 && availableWidth < RECAPTCHA_BASE_WIDTH) {
          const next = Math.max(
            0.72,
            Math.floor((availableWidth / RECAPTCHA_BASE_WIDTH) * 1000) / 1000
          );
          setScale((prev) => (Math.abs(prev - next) > 0.002 ? next : prev));
        } else {
          setScale((prev) => (prev !== 1 ? 1 : prev));
        }
      };

      updateScale();
      const rafId = window.requestAnimationFrame(updateScale);

      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScale) : null;
      if (ro) ro.observe(el);
      window.addEventListener('resize', updateScale);

      return () => {
        window.cancelAnimationFrame(rafId);
        ro?.disconnect();
        window.removeEventListener('resize', updateScale);
      };
    }, []);

    useEffect(() => {
      if (typeof window === 'undefined') return;
      lastDprRef.current = window.devicePixelRatio || 1;

      let mq: MediaQueryList | null = null;
      const handleDprChange = () => {
        const currentDpr = window.devicePixelRatio || 1;
        if (lastDprRef.current !== null && Math.abs(currentDpr - lastDprRef.current) > 0.01) {
          lastDprRef.current = currentDpr;
          onChangeRef.current(null);
          setDprKey((k) => k + 1);
        }
        bindMediaQuery();
      };

      const bindMediaQuery = () => {
        if (mq) {
          mq.removeEventListener('change', handleDprChange);
        }
        const dpr = window.devicePixelRatio || 1;
        mq = window.matchMedia(`(resolution: ${dpr}dppx)`);
        mq.addEventListener('change', handleDprChange);
      };

      bindMediaQuery();
      window.addEventListener('resize', handleDprChange);

      return () => {
        if (mq) mq.removeEventListener('change', handleDprChange);
        window.removeEventListener('resize', handleDprChange);
      };
    }, []);

    const scaledHeight = Math.ceil(RECAPTCHA_BASE_HEIGHT * scale);

    return (
      <div
        ref={outerRef}
        className="relative w-full min-w-0 overflow-visible"
        style={{ minHeight: `${scaledHeight}px`, height: `${scaledHeight}px` }}
      >
        <div
          className="dasan-recaptcha-inner absolute top-0 left-0 origin-top-left"
          style={{
            width: `${RECAPTCHA_BASE_WIDTH}px`,
            height: `${RECAPTCHA_BASE_HEIGHT}px`,
            transform: scale < 1 ? `scale(${scale})` : undefined,
          }}
        >
          <ReCAPTCHA
            key={`${hl}-${dprKey}`}
            ref={ref}
            hl={hl}
            sitekey={sitekey}
            onChange={onChange}
          />
        </div>
      </div>
    );
  }
);

export default ResponsiveReCAPTCHA;
