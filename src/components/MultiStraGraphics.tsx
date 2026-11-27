'use client';

import React from 'react';

/** Common rounded flat-top hexagon frame + hand base for all 4 Multi-Stra® icons */
function HexFrame({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 100 92"
      className="w-14 h-14 sm:w-16 sm:h-16 shrink-0"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Crisp Rounded Hexagon Outer Border */}
      <path
        d="M 31 5 H 69 C 73.5 5 76.5 7 78.7 10.8 L 94.5 39.2 C 96.7 43 96.7 49 94.5 52.8 L 78.7 81.2 C 76.5 85 73.5 87 69 87 H 31 C 26.5 87 23.5 85 21.3 81.2 L 5.5 52.8 C 3.3 49 3.3 43 5.5 39.2 L 21.3 10.8 C 23.5 7 26.5 5 31 5 Z"
        fill="#ffffff"
        stroke="#9aa5b1"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />

      {/* Icon-specific inner illustration */}
      {children}

      {/* Common Open Hand Silhouette at Bottom */}
      <g
        stroke="#007e3a"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {/* Cuff */}
        <path d="M 27 63.5 L 32.5 63.5 L 34 77.5 L 28.5 78 Z" fill="#ffffff" />
        {/* Palm & fingers */}
        <path d="M 33 65 C 38.5 62 45 62.5 50 66.5 L 57.5 69.5 C 59.5 70.3 58.8 73.2 56 73 L 45.5 70.8" />
        <path d="M 34 75.8 L 46.5 79.2 C 49.5 80 52.5 79.4 55.2 78 L 71.5 69.5 C 73.5 68.4 72.3 65.5 69.8 66.3 L 58 70.2" />
      </g>
    </svg>
  );
}

/** 1. CoMor Hexagon Icon: Coated core-shell sphere + microsphere + pellet cluster */
export function HexIconCoMor() {
  return (
    <HexFrame>
      <g stroke="#007e3a" strokeLinecap="round" strokeLinejoin="round">
        {/* Top sphere (half-filled coated droplet) */}
        <circle cx="46" cy="22" r="7.5" fill="#ffffff" strokeWidth="1.8" />
        <path
          d="M 39.2 24.5 A 7.5 7.5 0 0 0 52.8 24.5 C 49.5 26.2 42.5 26.2 39.2 24.5 Z"
          fill="#007e3a"
          stroke="none"
        />

        {/* Left cutaway multi-layer core-shell pellet */}
        <circle cx="32" cy="40" r="12.5" fill="#007e3a" strokeWidth="1.6" />
        {/* White upper cutaway hemisphere */}
        <path
          d="M 20.4 40.5 A 11.6 11.6 0 0 1 43.2 38.2 C 41.2 43.2 36.8 45.2 31.8 45.2 C 26.8 45.2 22.3 43.4 20.4 40.5 Z"
          fill="#ffffff"
          stroke="none"
        />
        {/* Radial layer texture strokes inside right cutaway */}
        <path
          d="M 35.5 29.8 L 34.2 35 M 39.5 31.8 L 36.2 36.2 M 42.2 35.2 L 37.5 38 M 42.6 39.2 L 37.6 40.2"
          stroke="#007e3a"
          strokeWidth="1.15"
        />
        {/* Inner solid core */}
        <ellipse cx="32" cy="39.5" rx="4.2" ry="3.4" fill="#007e3a" stroke="none" />
        {/* Crisp outer ring */}
        <circle cx="32" cy="40" r="12.5" fill="none" stroke="#007e3a" strokeWidth="1.8" />

        {/* Right pellet cluster */}
        <g strokeWidth="1.5">
          {/* Green backing behind cluster */}
          <circle cx="60" cy="40" r="10.5" fill="#007e3a" stroke="none" opacity="0.22" />
          <circle cx="64" cy="29.5" r="3.8" fill="#ffffff" />
          <circle cx="57" cy="32.5" r="3.8" fill="#ffffff" />
          <circle cx="69" cy="36.5" r="3.8" fill="#ffffff" />
          <circle cx="51.5" cy="37.5" r="3.8" fill="#ffffff" />
          <circle cx="62" cy="37.5" r="3.6" fill="#ffffff" />
          <circle cx="56" cy="42.5" r="3.8" fill="#ffffff" />
          <circle cx="67.5" cy="43.5" r="3.8" fill="#ffffff" />
          <circle cx="51" cy="46.5" r="3.4" fill="#ffffff" />
          <circle cx="61.5" cy="48" r="3.8" fill="#ffffff" />
          <circle cx="56" cy="50.5" r="3.2" fill="#ffffff" />
          <circle cx="66" cy="49.5" r="3.1" fill="#ffffff" />
        </g>
      </g>
    </HexFrame>
  );
}

/** 2. MTab Hexagon Icon: Multi-layer MUPS tablet */
export function HexIconMTab() {
  return (
    <HexFrame>
      <g stroke="#007e3a" strokeLinecap="round" strokeLinejoin="round">
        {/* Outer capsule/tablet shape */}
        <path
          d="M 23 32 C 23 23.5 35 20.5 50 20.5 C 65 20.5 77 23.5 77 32 L 77 42 C 77 50.5 65 53.5 50 53.5 C 35 53.5 23 50.5 23 42 Z"
          fill="#f4fbf6"
          strokeWidth="2"
        />
        {/* Horizontal layer dividers */}
        <line x1="23.5" y1="32.5" x2="76.5" y2="32.5" strokeWidth="1.7" />
        <line x1="23.5" y1="42" x2="76.5" y2="42" strokeWidth="1.7" />

        {/* Top layer pellets & fine dots */}
        <circle cx="38" cy="27.2" r="1.4" fill="#007e3a" stroke="none" />
        <circle cx="48" cy="26.8" r="2.5" fill="#ffffff" strokeWidth="1.5" />
        <circle cx="58.5" cy="27.2" r="2.5" fill="#ffffff" strokeWidth="1.5" />
        <circle cx="66.5" cy="28" r="1.3" fill="#007e3a" stroke="none" />

        {/* Middle layer pellets */}
        <circle cx="31.5" cy="37.2" r="1.4" fill="#007e3a" stroke="none" />
        <circle cx="39" cy="37.2" r="2.5" fill="#ffffff" strokeWidth="1.5" />
        <circle cx="48.5" cy="36.8" r="2.5" fill="#ffffff" strokeWidth="1.5" />
        <circle cx="58" cy="37.4" r="2.5" fill="#ffffff" strokeWidth="1.5" />
        <circle cx="67.5" cy="37" r="2.5" fill="#ffffff" strokeWidth="1.5" />

        {/* Bottom layer pellets */}
        <circle cx="32.5" cy="45.8" r="2.4" fill="#ffffff" strokeWidth="1.5" />
        <circle cx="41" cy="48" r="2.5" fill="#ffffff" strokeWidth="1.5" />
        <circle cx="49.5" cy="47.2" r="2.4" fill="#ffffff" strokeWidth="1.5" />
        <circle cx="58.5" cy="47.8" r="2.5" fill="#ffffff" strokeWidth="1.5" />
        <circle cx="66.5" cy="45.8" r="2.3" fill="#ffffff" strokeWidth="1.5" />
      </g>
    </HexFrame>
  );
}

/** 3. Ensolity 1 Hexagon Icon: Fused molecular ring structure */
export function HexIconEnsolity1() {
  return (
    <HexFrame>
      <g stroke="#007e3a" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Top-left benzene ring */}
        <polygon points="36,20 45,20 49.5,27.8 45,35.6 36,35.6 31.5,27.8" />
        <line x1="37.5" y1="23.2" x2="43.5" y2="23.2" strokeWidth="1.5" />
        <line x1="45.8" y1="27.8" x2="43.2" y2="32.4" strokeWidth="1.5" />

        {/* Bottom-left benzene ring */}
        <polygon points="36,35.6 45,35.6 49.5,43.4 45,51.2 36,51.2 31.5,43.4" />
        <line x1="37.5" y1="38.8" x2="43.5" y2="38.8" strokeWidth="1.5" />
        <line x1="45.8" y1="43.4" x2="43.2" y2="48" strokeWidth="1.5" />

        {/* Right fused benzene ring */}
        <polygon points="49.5,27.8 58.5,27.8 63,35.6 58.5,43.4 49.5,43.4 45,35.6" />
        <line x1="51" y1="31" x2="57" y2="31" strokeWidth="1.5" />

        {/* Extending side bonds */}
        <line x1="58.5" y1="27.8" x2="64.5" y2="19.2" />
        <line x1="58.5" y1="43.4" x2="64.5" y2="52" />

        {/* Functional group circles */}
        <circle cx="35.5" cy="19.5" r="3.4" fill="#ffffff" />
        <circle cx="65.5" cy="17.8" r="3.4" fill="#ffffff" />
        <circle cx="63.5" cy="35.6" r="3.4" fill="#ffffff" />
        <circle cx="65.5" cy="53.4" r="3.4" fill="#ffffff" />
        <circle cx="31.5" cy="43.4" r="3.4" fill="#ffffff" />
        <circle cx="44.8" cy="51.2" r="3.4" fill="#ffffff" />
      </g>
    </HexFrame>
  );
}

/** 4. Ensolity 2 Hexagon Icon: Hexagonal nanoparticle crystal lattice */
export function HexIconEnsolity2() {
  const nodes: [number, number][] = [
    [39, 19],
    [61, 19],
    [72, 36.5],
    [61, 54],
    [39, 54],
    [28, 36.5],
    [50, 18],
    [66.5, 27.5],
    [66.5, 45.5],
    [50, 55],
    [33.5, 45.5],
    [33.5, 27.5],
    [50, 29],
    [57, 39.5],
    [43, 39.5],
    [50, 46.5],
  ];

  return (
    <HexFrame>
      <g stroke="#007e3a" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Outer hexagonal scaffold */}
        <polygon
          points="39,19 61,19 72,36.5 61,54 39,54 28,36.5"
          strokeWidth="1.5"
        />
        {/* Inner interconnected crystal lattice lines */}
        <polygon points="50,27 59,39.5 50,47.5 41,39.5" strokeWidth="1.25" />
        <line x1="39" y1="19" x2="50" y2="27" strokeWidth="1.1" />
        <line x1="61" y1="19" x2="50" y2="27" strokeWidth="1.1" />
        <line x1="72" y1="36.5" x2="59" y2="39.5" strokeWidth="1.1" />
        <line x1="28" y1="36.5" x2="41" y2="39.5" strokeWidth="1.1" />
        <line x1="61" y1="54" x2="50" y2="47.5" strokeWidth="1.1" />
        <line x1="39" y1="54" x2="50" y2="47.5" strokeWidth="1.1" />

        {/* Crisp mini molecular clusters along lattice nodes */}
        {nodes.map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r="2.7" fill="#ffffff" stroke="#007e3a" strokeWidth="1.35" />
            <circle cx={cx} cy={cy} r="0.9" fill="#007e3a" stroke="none" />
          </g>
        ))}
      </g>
    </HexFrame>
  );
}

/** Shared helper for tangled amorphous solid dispersion ball */
function AmorphousCluster({
  cx,
  cy,
  scale = 1,
  strokeWidth = 1.6,
  withApi = false,
}: {
  cx: number;
  cy: number;
  scale?: number;
  strokeWidth?: number;
  withApi?: boolean;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* Soft shadow fill for volume */}
      <circle cx="0" cy="0" r="32" fill="#f3f4f6" opacity="0.65" />
      <g
        fill="none"
        stroke="#6b7280"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M -28 -8 C -34 -24, -12 -36, 4 -28 C 20 -20, 32 -30, 30 -10 C 28 10, 12 24, -6 20 C -22 16, -24 2, -10 -4 C 4 -10, 18 2, 12 16 C 6 28, -18 32, -26 18 C -34 4, -18 -14, -4 -18 C 12 -22, 26 -6, 22 10 C 18 26, -2 34, -14 26" />
        <path
          d="M -18 -24 C -6 -34, 18 -30, 26 -16 C 34 -2, 28 18, 12 28 C -4 36, -28 24, -32 6 C -34 -10, -16 -22, 0 -14 C 14 -6, 20 12, 4 22 C -12 30, -24 12, -14 -2 C -4 -14, 16 -18, 28 -4"
          stroke="#4b5563"
          opacity="0.85"
        />
        <path
          d="M -24 10 C -12 0, 6 -4, 18 6 C 30 16, 16 32, 0 28 C -16 24, -22 6, -8 -8 C 6 -22, 24 -18, 32 -2 M -14 -28 C 2 -24, 10 -8, -4 4 C -18 16, -34 10, -28 -6"
          stroke="#9ca3af"
        />
      </g>
      {withApi && (
        <g stroke="#c94a50" strokeWidth="1.9" strokeLinecap="round" opacity="0.75">
          <line x1="-14" y1="-10" x2="-9" y2="-8" />
          <line x1="8" y1="-16" x2="13" y2="-13" />
          <line x1="12" y1="6" x2="17" y2="4" />
          <line x1="-10" y1="14" x2="-5" y2="16" />
          <line x1="-2" y1="-1" x2="3" y2="2" />
        </g>
      )}
    </g>
  );
}

/** Diagram 1: CoMor (1st & 2nd Micro-particle coating) */
export function DiagramCoMor() {
  const outerBeadCount = 16;
  const outerBeads = Array.from({ length: outerBeadCount }, (_, i) => {
    const angle = (i * 2 * Math.PI) / outerBeadCount;
    return {
      x: 332 + Math.cos(angle) * 24.5,
      y: 44 + Math.sin(angle) * 24.5,
    };
  });

  const innerRingCount = 14;
  const midGreenBeads = Array.from({ length: innerRingCount }, (_, i) => {
    const angle = (i * 2 * Math.PI) / innerRingCount;
    return {
      x: 196 + Math.cos(angle) * 21,
      y: 46 + Math.sin(angle) * 21,
    };
  });

  return (
    <svg
      viewBox="0 0 380 108"
      className="w-full max-w-[335px] h-auto"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="1st Micro-particle coating and 2nd Micro-particle coating"
    >
      <defs>
        <radialGradient id="comorCoreGrad" cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#9e1989" />
          <stop offset="65%" stopColor="#770c67" />
          <stop offset="100%" stopColor="#4f0544" />
        </radialGradient>
        <linearGradient id="blueArrowGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#dbeeff" />
          <stop offset="100%" stopColor="#74b4f0" />
        </linearGradient>
      </defs>

      {/* Stage 1: Two purple cores + scattered pale-green droplets */}
      <g fill="#bcecb8">
        <circle cx="15" cy="34" r="3.4" />
        <circle cx="30" cy="18" r="3.6" />
        <circle cx="48" cy="10" r="3.4" />
        <circle cx="64" cy="20" r="3.2" />
        <circle cx="39" cy="37" r="3.4" />
        <circle cx="10" cy="60" r="3.2" />
        <circle cx="88" cy="28" r="3.4" />
        <circle cx="94" cy="39" r="3.4" />
        <circle cx="91" cy="52" r="3.4" />
        <circle cx="82" cy="61" r="3.4" />
        <circle cx="44" cy="64" r="3.4" />
        <circle cx="66" cy="76" r="3.4" />
        <circle cx="54" cy="86" r="3.2" />
        <circle cx="9" cy="84" r="3.2" />
      </g>
      <circle cx="70" cy="43" r="17.5" fill="url(#comorCoreGrad)" />
      <circle cx="29" cy="83" r="17.5" fill="url(#comorCoreGrad)" />

      {/* Arrow 1 */}
      <path
        d="M 106 34 H 133 V 27 L 147 40 L 133 53 V 46 H 106 Z"
        fill="url(#blueArrowGrad1)"
      />
      <text
        x="126"
        y="69"
        textAnchor="middle"
        fill="#111827"
        fontSize="11.5"
        fontWeight="700"
      >
        1<tspan baselineShift="super" fontSize="8">st</tspan> Micro-
      </text>
      <text x="126" y="83" textAnchor="middle" fill="#111827" fontSize="11.5" fontWeight="700">
        particle
      </text>
      <text x="126" y="97" textAnchor="middle" fill="#111827" fontSize="11.5" fontWeight="700">
        coating
      </text>

      {/* Stage 2: Green-coated core + approaching coral-pink 2nd coating droplets */}
      <g fill="#c2efc0">
        {midGreenBeads.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r="3.4" />
        ))}
      </g>
      <circle cx="196" cy="46" r="17" fill="url(#comorCoreGrad)" />
      {/* Incoming coral-pink droplets */}
      <g fill="#e39a9a">
        <circle cx="169" cy="18" r="3.8" />
        <circle cx="166" cy="30" r="3.8" />
        <circle cx="161" cy="56" r="3.8" />
        <circle cx="168" cy="71" r="3.8" />
        <circle cx="198" cy="20" r="3.8" />
        <circle cx="208" cy="22" r="3.8" />
        <circle cx="216" cy="28" r="3.8" />
        <circle cx="222" cy="36" r="3.8" />
        <circle cx="225" cy="45" r="3.8" />
      </g>

      {/* Arrow 2 */}
      <path
        d="M 240 34 H 267 V 27 L 281 40 L 267 53 V 46 H 240 Z"
        fill="url(#blueArrowGrad1)"
      />
      <text
        x="260"
        y="69"
        textAnchor="middle"
        fill="#111827"
        fontSize="11.5"
        fontWeight="700"
      >
        2<tspan baselineShift="super" fontSize="8">nd</tspan> Micro-
      </text>
      <text x="260" y="83" textAnchor="middle" fill="#111827" fontSize="11.5" fontWeight="700">
        particle
      </text>
      <text x="260" y="97" textAnchor="middle" fill="#111827" fontSize="11.5" fontWeight="700">
        coating
      </text>

      {/* Stage 3: Complete dual-coated micro-particle */}
      <circle cx="332" cy="44" r="22" fill="#e9f9e4" />
      <circle cx="332" cy="44" r="16.5" fill="url(#comorCoreGrad)" />
      <g fill="#e39a9a">
        {outerBeads.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r="3.7" />
        ))}
      </g>
    </svg>
  );
}

/** Diagram 2: MTab (MUPS Tablet Single Layer & Double Layer) */
export function DiagramMTab() {
  const singlePellets: [number, number][] = [
    [22, 31], [32, 29], [42, 32], [53, 29], [63, 31], [72, 30],
    [26, 38], [36, 37], [47, 39], [58, 37], [68, 39],
    [21, 45], [31, 46], [42, 46], [52, 45], [63, 46], [73, 45],
  ];

  const doubleSrPellets: [number, number][] = [
    [131, 45], [142, 43], [153, 46], [165, 43], [176, 45], [186, 44],
    [136, 53], [148, 52], [160, 54], [171, 52], [182, 53],
    [131, 61], [143, 62], [154, 61], [166, 62], [177, 61], [187, 61],
  ];

  return (
    <svg
      viewBox="0 0 410 112"
      className="w-full max-w-[350px] h-auto"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="MUPS Tablet Single Layer and Double Layer with IR Layer and SR or ER Layer"
    >
      {/* Left: Single Layer MUPS Tablet */}
      <rect
        x="14"
        y="23"
        width="66"
        height="29"
        rx="4"
        fill="#edf6ed"
        stroke="#97b89c"
        strokeWidth="1.5"
      />
      <g fill="#6d1757">
        {singlePellets.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="2.3" />
        ))}
      </g>
      <text x="47" y="72" textAnchor="middle" fill="#111827" fontSize="12" fontWeight="800">
        MUPS Tablet
      </text>
      <text x="47" y="87" textAnchor="middle" fill="#374151" fontSize="11" fontWeight="700">
        (single Layer)
      </text>

      {/* Right: Double Layer MUPS Tablet */}
      <rect
        x="122"
        y="8"
        width="74"
        height="60"
        rx="3"
        fill="#edf6ed"
        stroke="#4a6354"
        strokeWidth="2"
      />
      {/* Top IR Layer fill */}
      <rect x="123" y="9" width="72" height="29" fill="#eef6ef" />
      {/* Micro/Nano porous particles inside IR Layer */}
      <g fill="#dfd2df" stroke="#a69ba8" strokeWidth="0.9">
        <ellipse cx="135" cy="17" rx="7" ry="4.5" />
        <ellipse cx="151" cy="16" rx="6.5" ry="4.5" />
        <ellipse cx="167" cy="18" rx="7" ry="4.5" />
        <ellipse cx="183" cy="16" rx="6" ry="4.5" />
        <ellipse cx="136" cy="29" rx="6.5" ry="4.5" />
        <ellipse cx="153" cy="30" rx="7" ry="4.5" />
        <ellipse cx="170" cy="29" rx="7" ry="4.5" />
        <ellipse cx="184" cy="30" rx="5.5" ry="4" />
      </g>

      {/* Horizontal Layer Divider */}
      <line x1="122" y1="38" x2="196" y2="38" stroke="#4a6354" strokeWidth="1.8" />

      {/* Bottom SR or ER Layer pellets */}
      <g fill="#5b1448">
        {doubleSrPellets.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="2.4" />
        ))}
      </g>

      {/* Right-side Layer Labels */}
      <text x="204" y="27" fill="#111827" fontSize="12" fontWeight="800">
        IR Layer(Micro or Nano particle)
      </text>
      <text x="204" y="57" fill="#111827" fontSize="12" fontWeight="800">
        SR or ER Layer
      </text>

      {/* Double Layer Caption */}
      <text x="159" y="88" textAnchor="middle" fill="#111827" fontSize="12" fontWeight="800">
        MUPS Tablet
      </text>
      <text x="159" y="103" textAnchor="middle" fill="#374151" fontSize="11" fontWeight="700">
        (Double Layer)
      </text>
    </svg>
  );
}

/** Diagram 3: Ensolity 1 (API + Polymer -> Solid Dispersion) */
export function DiagramEnsolity1() {
  const apiRods: [number, number, number][] = [
    [14, 34, 8], [32, 37, 25], [52, 33, -15], [70, 36, 30], [84, 34, -10],
    [22, 48, -22], [44, 49, 12], [63, 50, 48], [80, 48, -30],
    [12, 62, 18], [34, 64, -35], [52, 62, 65], [71, 65, -8], [86, 61, 22],
    [20, 77, -12], [41, 79, 28], [61, 78, -24], [78, 80, 15],
    [16, 91, 35], [48, 92, -18], [72, 91, 5],
  ];

  const polymerRows = [36, 58, 80];
  const strandCols = Array.from({ length: 10 }, (_, i) => i);

  return (
    <svg
      viewBox="0 0 436 112"
      className="w-full max-w-[375px] h-auto"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="API and Polymer to Solid Dispersion"
    >
      <defs>
        <linearGradient id="blueArrowGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#dbeeff" />
          <stop offset="100%" stopColor="#74b4f0" />
        </linearGradient>
      </defs>

      {/* API Section */}
      <text x="48" y="17" textAnchor="middle" fill="#111827" fontSize="13" fontWeight="800">
        API
      </text>
      <g stroke="#c94a50" strokeWidth="2.4" strokeLinecap="round">
        {apiRods.map(([x, y, deg], i) => (
          <line
            key={i}
            x1={x - 4.5}
            y1={y}
            x2={x + 4.5}
            y2={y}
            transform={`rotate(${deg} ${x} ${y})`}
          />
        ))}
      </g>

      {/* Polymer Section */}
      <text x="148" y="17" textAnchor="middle" fill="#111827" fontSize="13" fontWeight="800">
        Polymer
      </text>
      <g stroke="#df8252" strokeWidth="2.5" strokeLinecap="round">
        {polymerRows.map((rowY, rIdx) =>
          strandCols.map((cIdx) => {
            const x = 116 + cIdx * 6.8;
            return (
              <line
                key={`${rIdx}-${cIdx}`}
                x1={x}
                y1={rowY}
                x2={x + 4.0}
                y2={rowY + 14}
              />
            );
          })
        )}
      </g>

      {/* Arrow & Solid Dispersion Label (generous left/right spacing) */}
      <path
        d="M 238 48 H 270 V 39 L 286 55 L 270 71 V 62 H 238 Z"
        fill="url(#blueArrowGrad2)"
      />
      <text x="262" y="92" textAnchor="middle" fill="#111827" fontSize="11.5" fontWeight="800">
        Solid Dispersion
      </text>

      {/* Right: Tangled Solid Dispersion Ball */}
      <AmorphousCluster cx={382} cy={56} scale={1.15} strokeWidth={1.55} withApi />
    </svg>
  );
}

/** Diagram 4: Ensolity 2 (Milling system -> Particle size control of micro to nano size) */
export function DiagramEnsolity2() {
  return (
    <svg
      viewBox="0 0 385 114"
      className="w-full max-w-[340px] h-auto"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Milling system for particle size control of micro to nano size"
    >
      <defs>
        <linearGradient id="blueArrowGrad3" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#dbeeff" />
          <stop offset="100%" stopColor="#74b4f0" />
        </linearGradient>
      </defs>

      {/* Left: Large Amorphous Solid Dispersion Cluster */}
      <AmorphousCluster cx={54} cy={48} scale={1.15} strokeWidth={1.55} />

      {/* Center: Arrow & Milling system Label */}
      <path
        d="M 134 36 H 168 V 27 L 184 43 L 168 59 V 50 H 134 Z"
        fill="url(#blueArrowGrad3)"
      />
      <text x="159" y="75" textAnchor="middle" fill="#111827" fontSize="12" fontWeight="800">
        Milling system
      </text>

      {/* Right: 4 Smaller Milled Micro-to-Nano Particles */}
      <AmorphousCluster cx={294} cy={20} scale={0.44} strokeWidth={2.2} />
      <AmorphousCluster cx={262} cy={44} scale={0.42} strokeWidth={2.2} />
      <AmorphousCluster cx={326} cy={44} scale={0.42} strokeWidth={2.2} />
      <AmorphousCluster cx={294} cy={64} scale={0.40} strokeWidth={2.2} />

      {/* Bottom Right Caption */}
      <text x="294" y="93" textAnchor="middle" fill="#111827" fontSize="12" fontWeight="800">
        Particle size control of
      </text>
      <text x="294" y="108" textAnchor="middle" fill="#111827" fontSize="12" fontWeight="800">
        micro to nano size
      </text>
    </svg>
  );
}
