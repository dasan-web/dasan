'use client';

import React, { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  flakeCount?: number;
  maxDriftHeight?: number;
  initialDriftBase?: number;
  className?: string;
}

/**
 * Antigravity-style crisp falling snow with organic, gently accumulating bottom snow drift.
 */
export function AntigravitySnowCanvas({
  flakeCount = 80,
  maxDriftHeight = 18,
  initialDriftBase = 7,
  className = 'absolute inset-0 w-full h-full pointer-events-none',
}: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    const colStep = 4; // 4px per heightmap bin for crisp organic silhouette
    let drift: Float32Array = new Float32Array(0);

    interface Flake {
      x: number;
      y: number;
      r: number;
      vy: number;
      vx: number;
      phase: number;
      alpha: number;
    }

    let flakes: Flake[] = [];

    const createFlake = (randomY: boolean): Flake => {
      const depth = Math.random(); // 0 = far/tiny, 1 = close/brighter
      return {
        x: Math.random() * Math.max(width, 1),
        y: randomY ? Math.random() * Math.max(height, 1) : -4 - Math.random() * 24,
        r: 0.75 + depth * 1.85,
        vy: 0.28 + depth * 0.65,
        vx: (Math.random() - 0.5) * 0.22,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + depth * 0.65,
      };
    };

    const initDrift = () => {
      cols = Math.max(2, Math.ceil(width / colStep) + 1);
      drift = new Float32Array(cols);
      for (let i = 0; i < cols; i++) {
        const t = i / (cols - 1);
        // Smoothly tapered left/right edges matching Antigravity snowbank silhouette
        const edgeFade = Math.min(1, t / 0.045, (1 - t) / 0.045);
        const smoothEdge = edgeFade * edgeFade * (3 - 2 * edgeFade);
        const wave =
          Math.sin(t * Math.PI * 11) * 1.4 +
          Math.sin(t * Math.PI * 27 + 1.3) * 0.9 +
          Math.cos(t * Math.PI * 43 + 0.5) * 0.45;
        drift[i] = Math.max(0, (initialDriftBase + wave) * smoothEdge);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initDrift();
      if (flakes.length === 0) {
        flakes = Array.from({ length: flakeCount }, () => createFlake(true));
      } else {
        for (const f of flakes) {
          if (f.x > width) f.x = Math.random() * width;
          if (f.y > height) f.y = Math.random() * height;
        }
      }
    };

    resize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', resize);
    }

    const depositSnow = (x: number, amount: number) => {
      const idx = Math.floor(x / colStep);
      if (idx <= 1 || idx >= cols - 2) return;
      const t = idx / (cols - 1);
      const edgeFade = Math.min(1, t / 0.05, (1 - t) / 0.05);
      const cap = maxDriftHeight * edgeFade;
      if (drift[idx] < cap) {
        drift[idx] = Math.min(cap, drift[idx] + amount);
        drift[idx - 1] = Math.min(cap, drift[idx - 1] + amount * 0.55);
        drift[idx + 1] = Math.min(cap, drift[idx + 1] + amount * 0.55);
      }
      // Gentle smoothing pass around impact point so snow piles look natural
      const start = Math.max(2, idx - 3);
      const end = Math.min(cols - 3, idx + 3);
      for (let i = start; i <= end; i++) {
        drift[i] = drift[i] * 0.8 + (drift[i - 1] + drift[i + 1]) * 0.1;
      }
    };

    let tick = 0;
    const render = () => {
      tick += 0.014;
      ctx.clearRect(0, 0, width, height);

      // 1. Update & draw falling snowflakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += f.vx + Math.sin(tick + f.phase) * 0.24;

        if (f.x < -6) f.x = width + 4;
        if (f.x > width + 6) f.x = -4;

        const colIdx = Math.max(0, Math.min(cols - 1, Math.floor(f.x / colStep)));
        const floorY = height - (drift[colIdx] || 0);

        if (f.y >= floorY) {
          depositSnow(f.x, f.r * 0.16);
          flakes[i] = createFlake(false);
          continue;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 242, 255, ${f.alpha.toFixed(2)})`;
        ctx.fill();

        // Subtle crisp halo on slightly larger flakes
        if (f.r > 1.75) {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(210, 232, 255, ${(f.alpha * 0.16).toFixed(2)})`;
          ctx.fill();
        }
      }

      // 2. Draw accumulated bottom snowbank (Antigravity icy snow drift)
      if (cols >= 2) {
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let i = 0; i < cols; i++) {
          const x = Math.min(width, i * colStep);
          const y = height - drift[i];
          if (i === 0) {
            ctx.lineTo(x, y);
          } else {
            const prevX = (i - 1) * colStep;
            const prevY = height - drift[i - 1];
            const midX = (prevX + x) * 0.5;
            const midY = (prevY + y) * 0.5;
            ctx.quadraticCurveTo(prevX, prevY, midX, midY);
          }
        }
        ctx.lineTo(width, height - drift[cols - 1]);
        ctx.lineTo(width, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, height - maxDriftHeight - 2, 0, height);
        grad.addColorStop(0, 'rgba(242, 248, 255, 0.96)');
        grad.addColorStop(0.55, 'rgba(214, 229, 248, 0.92)');
        grad.addColorStop(1, 'rgba(186, 208, 234, 0.88)');
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp top specular frost edge
        ctx.beginPath();
        for (let i = 0; i < cols; i++) {
          const x = Math.min(width, i * colStep);
          const y = height - drift[i];
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [flakeCount, maxDriftHeight, initialDriftBase]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}

/**
 * Tiny animated Santa sleigh pulled by glowing-nose Rudolph gliding softly across the winter sky.
 */
export function FlyingSantaSleigh() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-x-0 top-6 sm:top-9 h-20 overflow-hidden z-[2]"
    >
      <style>{`
        @keyframes dasanSleighGlide {
          0% { transform: translateX(-180px) translateY(6px); opacity: 0; }
          6% { opacity: 0.92; }
          25% { transform: translateX(26vw) translateY(-6px); opacity: 0.95; }
          50% { transform: translateX(52vw) translateY(5px); opacity: 0.95; }
          75% { transform: translateX(78vw) translateY(-5px); opacity: 0.95; }
          94% { opacity: 0.92; }
          100% { transform: translateX(calc(100vw + 180px)) translateY(4px); opacity: 0; }
        }
        @keyframes dasanRudolphNose {
          0%, 100% { opacity: 0.75; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.25); }
        }
        @keyframes dasanSparkleTwinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.95; }
        }
      `}</style>
      <div
        className="absolute left-0 top-2"
        style={{
          animation: 'dasanSleighGlide 26s linear infinite',
        }}
      >
        <svg
          width="148"
          height="46"
          viewBox="0 0 148 46"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_2px_10px_rgba(255,255,255,0.18)]"
        >
          {/* Stardust trail */}
          <circle cx="7" cy="28" r="1.4" fill="#fde68a" style={{ animation: 'dasanSparkleTwinkle 1.6s ease-in-out infinite' }} />
          <circle cx="15" cy="23" r="1.1" fill="#e0f2fe" style={{ animation: 'dasanSparkleTwinkle 2.1s ease-in-out infinite 0.4s' }} />
          <circle cx="22" cy="31" r="1.5" fill="#fef08a" style={{ animation: 'dasanSparkleTwinkle 1.8s ease-in-out infinite 0.8s' }} />
          <circle cx="29" cy="25" r="1.0" fill="#bae6fd" style={{ animation: 'dasanSparkleTwinkle 2.3s ease-in-out infinite 0.2s' }} />

          {/* Sleigh runner (gold) */}
          <path
            d="M36 37 H74 C79 37 82 34 83 30"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M44 37 V32 M66 37 V32" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" />

          {/* Gift sack */}
          <ellipse cx="47" cy="24" rx="7" ry="6.5" fill="#16a34a" />
          <path d="M44 19 L50 19" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />

          {/* Santa in sleigh */}
          <circle cx="60" cy="22" r="5" fill="#dc2626" />
          <circle cx="61" cy="14.5" r="3.6" fill="#fed7aa" />
          {/* Santa beard */}
          <path d="M59 15.5 C60 18.8 64 18.6 64.5 15.5 Z" fill="#ffffff" />
          {/* Santa hat */}
          <path d="M57.5 13 C58 9 63 8.5 64.8 12.2 Z" fill="#ef4444" />
          <rect x="57.2" y="11.6" width="7.8" height="2" rx="1" fill="#ffffff" />
          <circle cx="57" cy="10.2" r="1.4" fill="#ffffff" />

          {/* Sleigh body (crimson with gold trim) */}
          <path
            d="M39 24 C39 30 43 33 50 33 H68 C73 33 76 29 76 24 L72 25 C71 27.5 69 28.5 65 28.5 H46 C43 28.5 41 26.5 39 24 Z"
            fill="#b91c1c"
          />
          <path d="M42 29.5 H71" stroke="#fbbf24" strokeWidth="1.2" strokeLinecap="round" />

          {/* Reins */}
          <path d="M64 21 Q86 27 110 21" stroke="#fcd34d" strokeWidth="1" strokeDasharray="2 1.5" opacity="0.85" />

          {/* Rudolph (bounding forward) */}
          {/* Back & front legs */}
          <path d="M107 28 L101 35 M111 28 L107 35 M120 27 L125 34 M123 26 L130 31" stroke="#92400e" strokeWidth="2.1" strokeLinecap="round" />
          {/* Body */}
          <ellipse cx="115" cy="25" rx="9.5" ry="5" fill="#b45309" />
          {/* Tail */}
          <path d="M105 24 L102 22" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" />
          {/* Neck & Head */}
          <path d="M122 23 L127 16" stroke="#b45309" strokeWidth="4.2" strokeLinecap="round" />
          <ellipse cx="130.5" cy="15.5" rx="5.2" ry="3.7" fill="#b45309" />
          {/* Green festive scarf */}
          <path d="M121 20.5 Q125 22 127 20" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" />
          {/* Antlers */}
          <path d="M127.5 12 L126 6.5 M126.8 9 L129.5 7.5 M129.5 12 L131 6.5 M130.3 9 L133 8" stroke="#fde68a" strokeWidth="1.2" strokeLinecap="round" />
          {/* Eye */}
          <circle cx="131.5" cy="14.6" r="0.9" fill="#0f172a" />
          {/* Glowing Red Nose */}
          <circle
            cx="136"
            cy="16.2"
            r="3.8"
            fill="#ef4444"
            opacity="0.32"
            style={{ transformOrigin: '136px 16.2px', animation: 'dasanRudolphNose 1.8s ease-in-out infinite' }}
          />
          <circle cx="136" cy="16.2" r="1.8" fill="#ff3b3b" />
        </svg>
      </div>
    </div>
  );
}

/**
 * Compact cute miniature Santa & Rudolph resting gently on the bottom snowbank of the login card.
 */
export function MiniSantaAndRudolph() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-x-4 bottom-1.5 flex items-end justify-between z-[3]"
    >
      {/* Mini Cute Santa (Left) */}
      <svg
        width="34"
        height="38"
        viewBox="0 0 34 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
      >
        {/* Boots */}
        <ellipse cx="12.5" cy="34.5" rx="3.2" ry="1.8" fill="#1e293b" />
        <ellipse cx="21.5" cy="34.5" rx="3.2" ry="1.8" fill="#1e293b" />
        {/* Red Coat Body */}
        <path d="M8.5 32.5 C8.5 23 11 20 17 20 C23 20 25.5 23 25.5 32.5 Z" fill="#dc2626" />
        {/* White coat hem & center trim */}
        <rect x="8.2" y="31" width="17.6" height="2.4" rx="1.2" fill="#f8fafc" />
        <rect x="15.8" y="21" width="2.4" height="10" fill="#f8fafc" />
        {/* Belt & Gold Buckle */}
        <rect x="9.3" y="27" width="15.4" height="2.2" fill="#0f172a" />
        <rect x="15.1" y="26.5" width="3.8" height="3.2" rx="0.6" stroke="#fbbf24" strokeWidth="1" fill="none" />
        {/* Little waving arm */}
        <path d="M24 23.5 L29 19.5" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="29.6" cy="19" r="1.8" fill="#f8fafc" />
        {/* Head */}
        <circle cx="17" cy="14.5" r="5.5" fill="#fed7aa" />
        {/* Rosy cheeks & eyes */}
        <circle cx="15" cy="13.8" r="0.8" fill="#0f172a" />
        <circle cx="19" cy="13.8" r="0.8" fill="#0f172a" />
        <circle cx="13.6" cy="15.3" r="1.1" fill="#fca5a5" opacity="0.7" />
        <circle cx="20.4" cy="15.3" r="1.1" fill="#fca5a5" opacity="0.7" />
        {/* Fluffy white beard */}
        <path d="M11.6 15.8 C12.2 21.8 21.8 21.8 22.4 15.8 C20.5 17 13.5 17 11.6 15.8 Z" fill="#ffffff" />
        {/* Hat */}
        <path d="M11 11.5 C12 4.5 21 3.8 24.5 9.2 L22.5 11.5 Z" fill="#ef4444" />
        <rect x="10.5" y="10" width="13" height="2.6" rx="1.3" fill="#ffffff" />
        <circle cx="25.2" cy="9.6" r="2.1" fill="#ffffff" />
      </svg>

      {/* Mini Cute Rudolph (Right) */}
      <svg
        width="36"
        height="38"
        viewBox="0 0 36 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
      >
        {/* Hooves */}
        <ellipse cx="13" cy="34.5" rx="2.4" ry="1.6" fill="#451a03" />
        <ellipse cx="23" cy="34.5" rx="2.4" ry="1.6" fill="#451a03" />
        {/* Body */}
        <ellipse cx="18" cy="27.5" rx="7.2" ry="6.5" fill="#b45309" />
        <ellipse cx="18" cy="28.5" rx="4.2" ry="4.4" fill="#fde68a" opacity="0.75" />
        {/* Dasan Green Scarf */}
        <path d="M11.5 22.5 Q18 25.5 24.5 22.5" stroke="#10b981" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M21 23.8 L23.5 29" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" />
        {/* Antlers */}
        <path
          d="M13.5 10.5 L10 4.5 M11.8 7.5 L8.8 7.8 M12.2 6.8 L13.8 4.8 M22.5 10.5 L26 4.5 M24.2 7.5 L27.2 7.8 M23.8 6.8 L22.2 4.8"
          stroke="#fde68a"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Ears */}
        <ellipse cx="10.8" cy="13.5" rx="2.8" ry="1.6" transform="rotate(-20 10.8 13.5)" fill="#b45309" />
        <ellipse cx="25.2" cy="13.5" rx="2.8" ry="1.6" transform="rotate(20 25.2 13.5)" fill="#b45309" />
        {/* Head */}
        <ellipse cx="18" cy="15.5" rx="6.6" ry="5.6" fill="#b45309" />
        {/* Muzzle */}
        <ellipse cx="18" cy="18.2" rx="4.2" ry="2.8" fill="#fef3c7" />
        {/* Eyes */}
        <circle cx="15.2" cy="14.2" r="1" fill="#0f172a" />
        <circle cx="20.8" cy="14.2" r="1" fill="#0f172a" />
        {/* Glowing Red Nose */}
        <circle cx="18" cy="17.2" r="3.4" fill="#ef4444" opacity="0.3" />
        <circle cx="18" cy="17.2" r="1.8" fill="#ff3b3b" />
      </svg>
    </div>
  );
}
