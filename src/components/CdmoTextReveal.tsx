'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface CdmoTextRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  /** When true, stays hidden at scrollY === 0 (above the fold) until the user scrolls down */
  requireScroll?: boolean;
  /** When true (e.g. admin live preview), render immediately without window scroll gating */
  immediate?: boolean;
}

export default function CdmoTextReveal({
  children,
  className = '',
  delay = 0,
  y = 36,
  duration = 0.85,
  requireScroll = false,
  immediate = false,
}: CdmoTextRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      setVisible(true);
      return;
    }
    const check = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrolledDown = window.scrollY > 30;

      // Trigger once element comfortably enters viewport (and after scroll starts if requireScroll is set)
      const inZone = rect.top <= vh * 0.86 && rect.bottom >= 0;
      if (!visible && inZone && (!requireScroll || scrolledDown)) {
        setVisible(true);
      } else if (visible && rect.top > vh + 80) {
        // Reset cleanly if user scrolls all the way back above this section
        setVisible(false);
      }
    };

    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check, { passive: true });
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [visible, requireScroll, immediate]);

  if (immediate) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{
        duration,
        delay: visible ? delay : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
