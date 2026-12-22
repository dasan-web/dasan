'use client';

import React, { useEffect, useRef } from 'react';

interface SnowCanvasProps {
  flakeCount?: number;
  maxDriftHeight?: number;
  initialDriftBase?: number;
  taperEdges?: boolean;
  rollingHills?: boolean;
  className?: string;
}

/**
 * Shared smooth rolling-hill snow terrain height (px from viewport bottom)
 * so both the rendered snowfield and walking Rudolph/sleigh follow the exact same contour.
 */
export function getRollingSnowHeight(x: number, width: number, base = 20): number {
  const safeW = Math.max(width, 360);
  const t = x / safeW;
  const hill =
    Math.sin(t * Math.PI * 3.0 + 0.35) * 7.2 +
    Math.sin(t * Math.PI * 6.5 + 1.9) * 3.6 +
    Math.cos(t * Math.PI * 11.0 + 0.6) * 1.4;
  return Math.max(7, base + hill);
}

/**
 * Antigravity-style crisp falling snow with organic, gently accumulating bottom snow drift.
 */
export function AntigravitySnowCanvas({
  flakeCount = 80,
  maxDriftHeight = 18,
  initialDriftBase = 7,
  taperEdges = true,
  rollingHills = false,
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
    let baseDrift: Float32Array = new Float32Array(0);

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
      baseDrift = new Float32Array(cols);
      for (let i = 0; i < cols; i++) {
        const x = Math.min(width, i * colStep);
        const t = i / (cols - 1);
        const edgeFade = taperEdges ? Math.min(1, t / 0.045, (1 - t) / 0.045) : 1;
        const smoothEdge = edgeFade * edgeFade * (3 - 2 * edgeFade);
        if (rollingHills) {
          const h = getRollingSnowHeight(x, width, initialDriftBase) * smoothEdge;
          drift[i] = h;
          baseDrift[i] = h;
        } else {
          const wave =
            Math.sin(t * Math.PI * 11) * 1.4 +
            Math.sin(t * Math.PI * 27 + 1.3) * 0.9 +
            Math.cos(t * Math.PI * 43 + 0.5) * 0.45;
          const h = Math.max(0, (initialDriftBase + wave) * smoothEdge);
          drift[i] = h;
          baseDrift[i] = h;
        }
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
      const edgeFade = taperEdges ? Math.min(1, t / 0.05, (1 - t) / 0.05) : 1;
      const cap = rollingHills
        ? Math.min(maxDriftHeight, (baseDrift[idx] || initialDriftBase) + 3.5)
        : maxDriftHeight * edgeFade;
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
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`;
        ctx.fill();

        // Subtle crisp white halo on slightly larger flakes
        if (f.r > 1.75) {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(f.alpha * 0.18).toFixed(2)})`;
          ctx.fill();
        }
      }

      // 2. Draw accumulated bottom snowbank (solid crisp pure white)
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

        ctx.fillStyle = '#ffffff';
        ctx.fill();

        // Crisp top pure white edge
        ctx.beginPath();
        for (let i = 0; i < cols; i++) {
          const x = Math.min(width, i * colStep);
          const y = height - drift[i];
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.9;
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
  }, [flakeCount, maxDriftHeight, initialDriftBase, taperEdges, rollingHills]);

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
 * Compact cute miniature Santa, Snowman & Rudolph resting directly on the bottom snowbank of the login card.
 */
export function MiniSantaAndRudolph() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-x-5 bottom-[3px] flex items-end justify-between z-[3]"
    >
      {/* Mini Cute Santa, Snowman & Rudolph animation styles */}
      <style>{`
        @keyframes dasanMiniRudolphBodySquat {
          0%, 12%, 100% { transform: translateY(0px) scaleX(1) scaleY(1); }
          42%, 58% { transform: translateY(1.2px) scaleX(1.13) scaleY(0.72); }
          76% { transform: translateY(-1.1px) scaleX(0.96) scaleY(1.05); }
          88% { transform: translateY(0px) scaleX(1) scaleY(1); }
        }
        @keyframes dasanMiniRudolphHeadSquat {
          0%, 12%, 100% { transform: translateY(0px) rotate(0deg); }
          42%, 58% { transform: translateY(5px) rotate(-2.5deg); }
          76% { transform: translateY(-1.8px) rotate(1.5deg); }
          88% { transform: translateY(0px) rotate(0deg); }
        }
        @keyframes dasanMiniRudolphHoofL {
          0%, 12%, 100% { transform: translateX(0px); }
          42%, 58% { transform: translateX(-1.1px); }
          76%, 88% { transform: translateX(0px); }
        }
        @keyframes dasanMiniRudolphHoofR {
          0%, 12%, 100% { transform: translateX(0px); }
          42%, 58% { transform: translateX(1.1px); }
          76%, 88% { transform: translateX(0px); }
        }
      `}</style>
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
        <g
          style={{
            transformBox: 'view-box',
            transformOrigin: '24px 23.5px',
            animation: 'dasanSantaWave 0.9s ease-in-out infinite',
          }}
        >
          <path d="M24 23.5 L29 19.5" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="29.6" cy="19" r="1.8" fill="#f8fafc" />
        </g>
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

      {/* Mini Cute Snowman (Center) */}
      <svg
        width="34"
        height="38"
        viewBox="0 0 34 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <radialGradient id="dasanSnowmanBody" cx="38%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="75%" stopColor="#e2effd" />
            <stop offset="100%" stopColor="#bfdbfe" />
          </radialGradient>
        </defs>
        {/* Twig Arms */}
        <path
          d="M10.2 25.2 L4.8 21.4 M7 23 L5.6 20 M23.8 25.2 L29.2 21.4 M27 23 L28.4 20"
          stroke="#92400e"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Lower Snowball */}
        <circle cx="17" cy="28" r="7.5" fill="url(#dasanSnowmanBody)" />
        {/* Coal Buttons */}
        <circle cx="17" cy="26" r="1" fill="#1e293b" />
        <circle cx="17" cy="29.6" r="1" fill="#1e293b" />
        {/* Head Snowball */}
        <circle cx="17" cy="16.5" r="5.3" fill="url(#dasanSnowmanBody)" />
        {/* Cozy Red Scarf */}
        <path d="M11.8 21 Q17 23.3 22.2 21" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M20.2 21.8 L21.8 27.6" stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M20.9 25.4 L22.1 25.1" stroke="#fde047" strokeWidth="1" strokeLinecap="round" />
        {/* Eyes & Rosy Cheeks */}
        <circle cx="15.1" cy="15.3" r="0.95" fill="#0f172a" />
        <circle cx="18.9" cy="15.3" r="0.95" fill="#0f172a" />
        <circle cx="13.5" cy="16.8" r="1.05" fill="#fca5a5" opacity="0.65" />
        <circle cx="20.5" cy="16.8" r="1.05" fill="#fca5a5" opacity="0.65" />
        {/* Carrot Nose */}
        <path d="M17 16.4 L21.4 17.3 L17 18 Z" fill="#f97316" />
        {/* Cute Smile */}
        <circle cx="15.2" cy="18.8" r="0.55" fill="#0f172a" />
        <circle cx="16.6" cy="19.3" r="0.55" fill="#0f172a" />
        <circle cx="18.1" cy="19" r="0.55" fill="#0f172a" />
        {/* Classic Winter Top Hat with Dasan Green Ribbon */}
        <g transform="rotate(-7 17 11)">
          <rect x="10.4" y="10.5" width="13.2" height="2" rx="1" fill="#1e293b" />
          <rect x="12.4" y="4.8" width="9.2" height="6" rx="1.2" fill="#1e293b" />
          <rect x="12.4" y="8.9" width="9.2" height="1.6" fill="#10b981" />
          <circle cx="19.6" cy="9.7" r="0.9" fill="#ef4444" />
        </g>
      </svg>

      {/* Mini Cute Rudolph (Right) - Squatting down & standing up animation */}
      <svg
        width="36"
        height="38"
        viewBox="0 0 36 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] overflow-visible"
      >
        {/* Hooves planted on snow */}
        <ellipse
          cx="13"
          cy="34.5"
          rx="2.4"
          ry="1.6"
          fill="#451a03"
          style={{
            transformBox: 'view-box',
            transformOrigin: '13px 34.5px',
            animation: 'dasanMiniRudolphHoofL 2.1s ease-in-out infinite',
          }}
        />
        <ellipse
          cx="23"
          cy="34.5"
          rx="2.4"
          ry="1.6"
          fill="#451a03"
          style={{
            transformBox: 'view-box',
            transformOrigin: '23px 34.5px',
            animation: 'dasanMiniRudolphHoofR 2.1s ease-in-out infinite',
          }}
        />
        {/* Squatting Body + Scarf */}
        <g
          style={{
            transformBox: 'view-box',
            transformOrigin: '18px 34.5px',
            animation: 'dasanMiniRudolphBodySquat 2.1s ease-in-out infinite',
          }}
        >
          {/* Body */}
          <ellipse cx="18" cy="27.5" rx="7.2" ry="6.5" fill="#b45309" />
          <ellipse cx="18" cy="28.5" rx="4.2" ry="4.4" fill="#fde68a" opacity="0.75" />
          {/* Dasan Green Scarf */}
          <path d="M11.5 22.5 Q18 25.5 24.5 22.5" stroke="#10b981" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M21 23.8 L23.5 29" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        {/* Head, Antlers, Ears & Glowing Red Nose moving down/up cleanly with squat */}
        <g
          style={{
            transformBox: 'view-box',
            transformOrigin: '18px 18px',
            animation: 'dasanMiniRudolphHeadSquat 2.1s ease-in-out infinite',
          }}
        >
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
        </g>
      </svg>
    </div>
  );
}

interface BottomSnowSleighProps {
  terrainBase?: number;
}

/**
 * Animated Santa riding a gift-laden sleigh pulled by red-booted Rudolph
 * following the exact rolling-hill height & slope of the bottom white snowfield in real time.
 */
export function BottomSnowSleigh({ terrainBase = 20 }: BottomSnowSleighProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const rig = rigRef.current;
    if (!container || !rig) return;

    let rafId = 0;
    const DURATION_MS = 26000;
    const START_X = -220;
    const SLEIGH_CONTACT_X = 68; // center of golden runners in 192x62 SVG
    const RUDOLPH_CONTACT_X = 154; // center of Rudolph's 4 red boots in 192x62 SVG
    const FOOT_BOTTOM_INSET = 62 - 56.5; // 5.5px below contact line in SVG
    const startTime = performance.now();

    const step = (now: number) => {
      const vw = container.clientWidth || window.innerWidth || 1280;
      const endX = vw + 220;
      const progress = ((now - startTime) % DURATION_MS) / DURATION_MS;
      const x = START_X + progress * (endX - START_X);

      // Sample the exact same rolling-hill contour under the sleigh runners and Rudolph's boots
      const hSleigh = getRollingSnowHeight(x + SLEIGH_CONTACT_X, vw, terrainBase);
      const hRudolph = getRollingSnowHeight(x + RUDOLPH_CONTACT_X, vw, terrainBase);
      const hMid = (hSleigh + hRudolph) * 0.5;

      // Exact terrain tilt angle: climbing up hill -> negative deg (nose up); descending -> positive deg (nose down)
      const rawDeg = (Math.atan2(-(hRudolph - hSleigh), RUDOLPH_CONTACT_X - SLEIGH_CONTACT_X) * 180) / Math.PI;
      const tiltDeg = Math.max(-16, Math.min(16, rawDeg));

      // Nest contact line 1.5px gently into the soft snow crest so there is zero floating gap
      const yOffsetFromBottom = hMid - FOOT_BOTTOM_INSET - 1.5;

      // Soft edge fade only far off-screen
      const opacity = progress < 0.03 ? progress / 0.03 : progress > 0.97 ? (1 - progress) / 0.03 : 1;

      rig.style.transform = `translate3d(${x.toFixed(2)}px, ${(-yOffsetFromBottom).toFixed(2)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
      rig.style.opacity = opacity.toFixed(3);

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [terrainBase]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-[120px] overflow-hidden z-[3]"
    >
      <style>{`
        @keyframes dasanBottomRudolphNose {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.72; transform: scale(1.28); }
        }
        @keyframes dasanSnowSpray {
          0% { opacity: 0; transform: translate(2px, 1px) scale(0.6); }
          40% { opacity: 0.95; transform: translate(-2px, -2px) scale(1.05); }
          100% { opacity: 0; transform: translate(-7px, -4px) scale(0.45); }
        }
        @keyframes dasanSantaWave {
          0%, 100% { transform: rotate(-16deg); }
          50% { transform: rotate(22deg); }
        }
        @keyframes dasanLegWalkA {
          0%, 100% { transform: rotate(-16deg); }
          50% { transform: rotate(18deg); }
        }
        @keyframes dasanLegWalkB {
          0%, 100% { transform: rotate(18deg); }
          50% { transform: rotate(-16deg); }
        }
        @keyframes dasanRudolphBob {
          0%, 100% { transform: translateY(0px) rotate(-0.8deg); }
          50% { transform: translateY(-1px) rotate(1deg); }
        }
      `}</style>
      <div
        ref={rigRef}
        className="absolute left-0 bottom-0 will-change-transform"
        style={{
          transformOrigin: '111px 56.5px',
          opacity: 0,
        }}
      >
        <svg
          width="192"
          height="62"
          viewBox="0 0 192 62"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Pure white snow contact blend under runners & boots */}
          <ellipse cx="68" cy="57.4" rx="33" ry="1.9" fill="#ffffff" />
          <ellipse cx="154" cy="57.6" rx="17" ry="1.8" fill="#ffffff" />

          {/* Kicked-up pure white snow puffs behind runners & boots */}
          <circle cx="14" cy="54" r="1.8" fill="#ffffff" style={{ animation: 'dasanSnowSpray 1.4s ease-out infinite' }} />
          <circle cx="23" cy="51" r="1.3" fill="#ffffff" style={{ animation: 'dasanSnowSpray 1.7s ease-out infinite 0.35s' }} />
          <circle cx="31" cy="55" r="1.6" fill="#ffffff" style={{ animation: 'dasanSnowSpray 1.5s ease-out infinite 0.65s' }} />
          <circle cx="136" cy="55.5" r="1.5" fill="#ffffff" style={{ animation: 'dasanSnowSpray 0.9s ease-out infinite 0.1s' }} />
          <circle cx="159" cy="55.5" r="1.4" fill="#ffffff" style={{ animation: 'dasanSnowSpray 0.9s ease-out infinite 0.55s' }} />

          {/* Golden Sleigh Runners (resting flush on the white snow at y=56) */}
          <path
            d="M36 56 H94 C101 56 106 52 107 46 C107.5 43.5 105.5 42 103.5 43.5"
            stroke="#fbbf24"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M49 56 V48 M82 56 V48" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />

          {/* Overflowing Gift Sack (선물보따리) & Wrapped Presents */}
          {/* Wrapped gifts peeking out top of sack */}
          <rect x="44" y="19" width="9" height="9" rx="1.2" transform="rotate(-12 44 19)" fill="#f59e0b" />
          <path d="M48 18.5 L49.8 27.5 M43.5 23.8 L52.5 22" stroke="#dc2626" strokeWidth="1.2" />
          <rect x="53" y="16" width="10" height="10" rx="1.4" transform="rotate(8 53 16)" fill="#0ea5e9" />
          <path d="M58 16 L56.8 26 M52.5 20.5 L62.5 22" stroke="#ffffff" strokeWidth="1.2" />
          <rect x="38" y="25" width="8" height="8" rx="1.2" transform="rotate(-18 38 25)" fill="#ec4899" />
          <path d="M41.5 24.5 L44 32" stroke="#fde047" strokeWidth="1.1" />
          {/* Big plump gift sack */}
          <path
            d="M38 36 C37 28 42 24 52 24 C62 24 67 28 66 37 C65.5 43 60 46 52 46 C43 46 38.5 42 38 36 Z"
            fill="#15803d"
          />
          <path
            d="M41 35 C41 29.5 45 27 52 27 C58 27 62 29.5 62 35"
            stroke="#22c55e"
            strokeWidth="1.3"
            opacity="0.55"
            strokeLinecap="round"
          />
          {/* Gold tie ribbon around gift sack neck */}
          <path d="M44 26.5 Q52 29 60 26.5" stroke="#fde047" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="52" cy="27.8" r="1.6" fill="#fbbf24" />

          {/* Santa sitting in sleigh */}
          {/* Red coat torso */}
          <ellipse cx="76" cy="35" rx="7.5" ry="7.5" fill="#dc2626" />
          <rect x="75" y="29" width="2.4" height="10" fill="#f8fafc" />
          {/* Waving arm & rein-holding arm */}
          <g
            style={{
              transformBox: 'view-box',
              transformOrigin: '71px 32px',
              animation: 'dasanSantaWave 0.65s ease-in-out infinite',
            }}
          >
            <path d="M71 32 L65 25" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="64.5" cy="24.3" r="1.9" fill="#f8fafc" />
          </g>
          <path d="M81 33 L90 32" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
          <circle cx="90.8" cy="32" r="1.7" fill="#f8fafc" />
          {/* Santa Head */}
          <circle cx="77.5" cy="24.5" r="5" fill="#fed7aa" />
          {/* Eyes & Rosy cheek */}
          <circle cx="79.2" cy="23.8" r="0.85" fill="#0f172a" />
          <circle cx="77.2" cy="25.2" r="1" fill="#fca5a5" opacity="0.7" />
          {/* Fluffy white beard */}
          <path d="M74.5 25.8 C75.5 30.8 81.8 30.6 82.8 25.8 C80.5 27 76.5 27 74.5 25.8 Z" fill="#ffffff" />
          {/* Santa Hat */}
          <path d="M72.5 22 C73 15.5 80.5 15 83.2 20.2 Z" fill="#ef4444" />
          <rect x="72" y="20.2" width="11.4" height="2.4" rx="1.2" fill="#ffffff" />
          <circle cx="71.6" cy="18.2" r="1.9" fill="#ffffff" />

          {/* Crimson & Gold Sleigh Body */}
          <path
            d="M36 37 C36 46 42 50 52 50 H86 C94 50 98 45 99 37 L93 38.5 C91.5 42.5 88.5 44 83 44 H48 C43 44 40 41.5 36 37 Z"
            fill="#b91c1c"
          />
          <path
            d="M37.5 39 C40.5 43 44 45.5 49 45.5 H83 C88.5 45.5 92.5 43.5 94.5 39.5"
            stroke="#fbbf24"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Gold decorative stars on sleigh side */}
          <circle cx="67" cy="47.2" r="1.2" fill="#fde68a" />
          <circle cx="75" cy="47.2" r="1.2" fill="#fde68a" />
          <circle cx="59" cy="47.2" r="1.2" fill="#fde68a" />

          {/* Golden Reins connecting Santa to Rudolph */}
          <path d="M91 32 Q118 40 147 32" stroke="#fcd34d" strokeWidth="1.3" strokeDasharray="3 2" opacity="0.9" />
          <path d="M97 43 Q122 45 146 39" stroke="#f59e0b" strokeWidth="1.1" opacity="0.7" />

          {/* Rudolph wearing cute red Christmas boots walking naturally across the white snow */}
          <g
            style={{
              transformBox: 'view-box',
              transformOrigin: '154px 41px',
              animation: 'dasanRudolphBob 0.72s ease-in-out infinite',
            }}
          >
            {/* Far-side Back Leg + Red Boot */}
            <g
              style={{
                transformBox: 'view-box',
                transformOrigin: '146px 44px',
                animation: 'dasanLegWalkB 0.72s ease-in-out infinite',
              }}
            >
              <path d="M146 44 L145 53.4" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="143.2" y="52.2" width="3.7" height="1.5" rx="0.7" fill="#ffffff" />
              <path
                d="M143.5 53.5 H146.7 V54.9 L149.3 55.3 C150.1 55.5 150.2 56.8 149.1 57 H143.8 C143.2 57 143 56.5 143.1 55.7 Z"
                fill="#b91c1c"
              />
            </g>
            {/* Far-side Front Leg + Red Boot */}
            <g
              style={{
                transformBox: 'view-box',
                transformOrigin: '161px 44px',
                animation: 'dasanLegWalkA 0.72s ease-in-out infinite',
              }}
            >
              <path d="M161 44 L162 53.4" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="160.2" y="52.2" width="3.7" height="1.5" rx="0.7" fill="#ffffff" />
              <path
                d="M160.5 53.5 H163.7 V54.9 L166.3 55.3 C167.1 55.5 167.2 56.8 166.1 57 H160.8 C160.2 57 160 56.5 160.1 55.7 Z"
                fill="#b91c1c"
              />
            </g>
            {/* Near-side Back Leg + Bright Red Boot */}
            <g
              style={{
                transformBox: 'view-box',
                transformOrigin: '142px 44px',
                animation: 'dasanLegWalkA 0.72s ease-in-out infinite',
              }}
            >
              <path d="M142 44 L141 53.4" stroke="#92400e" strokeWidth="2.7" strokeLinecap="round" />
              <rect x="139.1" y="52.2" width="3.9" height="1.6" rx="0.8" fill="#ffffff" />
              <path
                d="M139.4 53.5 H142.8 V55 L145.5 55.4 C146.4 55.6 146.5 56.9 145.3 57.1 H139.7 C139.1 57.1 138.9 56.6 139 55.8 Z"
                fill="#ef4444"
              />
              <ellipse cx="144.3" cy="56" rx="0.9" ry="0.4" fill="#fca5a5" opacity="0.85" />
            </g>
            {/* Near-side Front Leg + Bright Red Boot */}
            <g
              style={{
                transformBox: 'view-box',
                transformOrigin: '165px 43.5px',
                animation: 'dasanLegWalkB 0.72s ease-in-out infinite',
              }}
            >
              <path d="M165 43.5 L166 53.4" stroke="#92400e" strokeWidth="2.7" strokeLinecap="round" />
              <rect x="164.1" y="52.2" width="3.9" height="1.6" rx="0.8" fill="#ffffff" />
              <path
                d="M164.4 53.5 H167.8 V55 L170.5 55.4 C171.4 55.6 171.5 56.9 170.3 57.1 H164.7 C164.1 57.1 163.9 56.6 164 55.8 Z"
                fill="#ef4444"
              />
              <ellipse cx="169.3" cy="56" rx="0.9" ry="0.4" fill="#fca5a5" opacity="0.85" />
            </g>
            {/* Reindeer Body */}
            <ellipse cx="154" cy="41" rx="13.5" ry="6.8" fill="#b45309" />
            <ellipse cx="154" cy="43.4" rx="9" ry="3.3" fill="#fde68a" opacity="0.45" />
            {/* Harness saddle strap with gold bell */}
            <path d="M149 34.5 V47.5" stroke="#dc2626" strokeWidth="2.2" />
            <circle cx="149" cy="42" r="1.5" fill="#fbbf24" />
            {/* Little White Tail */}
            <path d="M140 39 L136 35.5" stroke="#fef3c7" strokeWidth="2.6" strokeLinecap="round" />
            {/* Neck & Head */}
            <path d="M163 38 L169 27" stroke="#b45309" strokeWidth="5.8" strokeLinecap="round" />
            <ellipse cx="174.5" cy="26" rx="7.2" ry="5" fill="#b45309" />
            {/* Muzzle */}
            <ellipse cx="179" cy="27.5" rx="3.4" ry="2.6" fill="#fef3c7" opacity="0.85" />
            {/* Fluttering Dasan Green Scarf */}
            <path d="M161 34 Q166 36.5 170 33.5" stroke="#10b981" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M162 34.5 Q156 33.5 152 36.5" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
            {/* Ear */}
            <ellipse cx="168.5" cy="23" rx="2.8" ry="1.4" transform="rotate(-28 168.5 23)" fill="#92400e" />
            {/* Antlers */}
            <path
              d="M170.5 21.5 L168.5 13.5 M169.5 17 L173 15 M173.5 21.5 L176 13 M174.8 16.8 L178.5 15.2"
              stroke="#fde68a"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Eye */}
            <circle cx="175.5" cy="24.8" r="1.1" fill="#0f172a" />
            {/* Glowing Red Nose */}
            <circle
              cx="182"
              cy="27"
              r="5"
              fill="#ef4444"
              style={{
                transformOrigin: '182px 27px',
                animation: 'dasanBottomRudolphNose 1.8s ease-in-out infinite',
              }}
            />
            <circle cx="182" cy="27" r="2.3" fill="#ff3b3b" />
          </g>
        </svg>
      </div>
    </div>
  );
}
