import React from 'react';

// Exact Gold Accent Color from reference specification: #C49338
const GOLD = "#C49338";

/**
 * 1. Necklace Illustration (Hero, Category, Bestseller 1)
 * Matches the reference drawing with curved link chain and marquise pendant.
 */
export const NecklaceIcon = ({ className = "w-full h-full max-w-[280px] max-h-[280px]" }) => (
  <svg
    viewBox="0 0 300 300"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Left Chain drape with links */}
    <g stroke={GOLD} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="65" cy="85" rx="8" ry="4" transform="rotate(45 65 85)" />
      <ellipse cx="80" cy="100" rx="8" ry="4" transform="rotate(42 80 100)" />
      <ellipse cx="98" cy="115" rx="8" ry="4" transform="rotate(38 98 115)" />
      <ellipse cx="118" cy="128" rx="8" ry="4" transform="rotate(32 118 128)" />
      <ellipse cx="138" cy="138" rx="8" ry="4" transform="rotate(24 138 138)" />
      <path d="M 50,70 Q 100,120 145,142" strokeDasharray="3 3" strokeWidth="2" />
    </g>

    {/* Right Chain drape with links */}
    <g stroke={GOLD} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="235" cy="85" rx="8" ry="4" transform="rotate(-45 235 85)" />
      <ellipse cx="220" cy="100" rx="8" ry="4" transform="rotate(-42 220 100)" />
      <ellipse cx="202" cy="115" rx="8" ry="4" transform="rotate(-38 202 115)" />
      <ellipse cx="182" cy="128" rx="8" ry="4" transform="rotate(-32 182 128)" />
      <ellipse cx="162" cy="138" rx="8" ry="4" transform="rotate(-24 162 138)" />
      <path d="M 250,70 Q 200,120 155,142" strokeDasharray="3 3" strokeWidth="2" />
    </g>

    {/* Center Bail Loop */}
    <circle cx="150" cy="147" r="7" stroke={GOLD} strokeWidth="3" fill="#F0E7D6" />

    {/* Marquise Outer Pendant */}
    <path
      d="M 150,154 C 168,185 180,212 180,238 C 180,264 165,288 150,300 C 135,288 120,264 120,238 C 120,212 132,185 150,154 Z"
      stroke={GOLD}
      strokeWidth="4"
      fill="none"
    />

    {/* Marquise Inner Stone Fill */}
    <path
      d="M 150,166 C 162,192 171,215 171,238 C 171,260 158,278 150,288 C 142,278 129,260 129,238 C 129,215 138,192 150,166 Z"
      stroke={GOLD}
      strokeWidth="3"
      fill="#FAF7F0"
    />
  </svg>
);

/**
 * 2. Ring Illustration (Category "Rings", Bestseller 2, Custom Design section)
 * Matches the reference drawing with faceted diamond and circular ring band.
 */
export const RingIcon = ({ className = "w-full h-full max-w-[200px] max-h-[200px]" }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Faceted Diamond at Top */}
    <g stroke={GOLD} strokeWidth="3" strokeLinejoin="round">
      {/* Table facet (flat top) */}
      <line x1="82" y1="48" x2="118" y2="48" />
      {/* Girdle (horizontal line across widest part) */}
      <line x1="70" y1="65" x2="130" y2="65" />
      {/* Crown edges */}
      <line x1="82" y1="48" x2="70" y2="65" />
      <line x1="118" y1="48" x2="130" y2="65" />
      <line x1="94" y1="48" x2="88" y2="65" />
      <line x1="106" y1="48" x2="112" y2="65" />
      <line x1="82" y1="48" x2="100" y2="65" />
      <line x1="118" y1="48" x2="100" y2="65" />
      {/* Pavilion edges down to culet */}
      <line x1="70" y1="65" x2="100" y2="84" />
      <line x1="130" y1="65" x2="100" y2="84" />
      <line x1="88" y1="65" x2="100" y2="84" />
      <line x1="112" y1="65" x2="100" y2="84" />
      <line x1="100" y1="65" x2="100" y2="84" />
    </g>

    {/* Circular Ring Band */}
    <circle cx="100" cy="124" r="38" stroke={GOLD} strokeWidth="4" />
    <circle cx="100" cy="124" r="44" stroke={GOLD} strokeWidth="3" />
  </svg>
);

/**
 * 3. Earrings Illustration (Category "Earrings", Bestseller 3)
 * Matches the reference drawing with matching pair of geometric drop earrings.
 */
export const EarringsIcon = ({ className = "w-full h-full max-w-[200px] max-h-[200px]" }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Left Earring */}
    <g transform="translate(68, 40)" stroke={GOLD} strokeWidth="3" strokeLinejoin="round" fill="none">
      {/* Top Stud Circle */}
      <circle cx="0" cy="12" r="5" fill={GOLD} />
      {/* Connector line */}
      <line x1="0" y1="17" x2="0" y2="28" />
      {/* Upper Diamond / Kite */}
      <polygon points="0,28 10,42 0,56 -10,42" strokeWidth="3" />
      <circle cx="0" cy="42" r="3" fill={GOLD} />
      {/* Middle Connector */}
      <line x1="0" y1="56" x2="0" y2="68" />
      {/* Lower Larger Diamond / Drop */}
      <polygon points="0,68 14,88 0,108 -14,88" strokeWidth="3" />
      <line x1="-14" y1="88" x2="14" y2="88" />
      <circle cx="0" cy="88" r="4" fill="#F0E7D6" strokeWidth="2" />
    </g>

    {/* Right Earring */}
    <g transform="translate(132, 40)" stroke={GOLD} strokeWidth="3" strokeLinejoin="round" fill="none">
      {/* Top Stud Circle */}
      <circle cx="0" cy="12" r="5" fill={GOLD} />
      {/* Connector line */}
      <line x1="0" y1="17" x2="0" y2="28" />
      {/* Upper Diamond / Kite */}
      <polygon points="0,28 10,42 0,56 -10,42" strokeWidth="3" />
      <circle cx="0" cy="42" r="3" fill={GOLD} />
      {/* Middle Connector */}
      <line x1="0" y1="56" x2="0" y2="68" />
      {/* Lower Larger Diamond / Drop */}
      <polygon points="0,68 14,88 0,108 -14,88" strokeWidth="3" />
      <line x1="-14" y1="88" x2="14" y2="88" />
      <circle cx="0" cy="88" r="4" fill="#F0E7D6" strokeWidth="2" />
    </g>
  </svg>
);

/**
 * 4. Bangles Illustration (Category "Bangles", Bestseller 4)
 * Matches the reference drawing with concentric circular gold bangle and studs.
 */
export const BanglesIcon = ({ className = "w-full h-full max-w-[200px] max-h-[200px]" }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Outer circle */}
    <circle cx="100" cy="100" r="52" stroke={GOLD} strokeWidth="4" />
    {/* Inner circle */}
    <circle cx="100" cy="100" r="42" stroke={GOLD} strokeWidth="3" />

    {/* Decorative beaded studs along the perimeter */}
    {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5].map((angle, i) => {
      const rad = (angle * Math.PI) / 180;
      const x = 100 + 47 * Math.cos(rad);
      const y = 100 + 47 * Math.sin(rad);
      return (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="2.5"
          fill={GOLD}
        />
      );
    })}

    {/* Top accent gem stud */}
    <circle cx="100" cy="47" r="5" stroke={GOLD} strokeWidth="2" fill="#FAF7F0" />
  </svg>
);

/**
 * 5. Bridal / Crown Illustration (Bridal Jewellery)
 */
export const BridalIcon = ({ className = "w-full h-full max-w-[200px] max-h-[200px]" }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Arch base */}
    <path
      d="M 40,140 Q 100,120 160,140"
      stroke={GOLD}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M 46,146 Q 100,128 154,146"
      stroke={GOLD}
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Peaks */}
    <path
      d="M 45,140 L 65,95 L 85,128 L 100,75 L 115,128 L 135,95 L 155,140"
      stroke={GOLD}
      strokeWidth="3"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Top Gems */}
    <circle cx="100" cy="72" r="5" fill={GOLD} />
    <circle cx="65" cy="92" r="4" fill={GOLD} />
    <circle cx="135" cy="92" r="4" fill={GOLD} />
    {/* Center Diamond */}
    <polygon points="100,95 108,110 100,125 92,110" stroke={GOLD} strokeWidth="2" fill="#FAF7F0" />
  </svg>
);

/**
 * 6. Kada / Cuff Illustration
 */
export const KadaIcon = ({ className = "w-full h-full max-w-[200px] max-h-[200px]" }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Heavy open cuff */}
    <path
      d="M 75,55 C 45,75 42,125 72,150 C 95,168 128,162 145,145 C 162,128 162,95 145,75 C 138,68 130,62 125,55"
      stroke={GOLD}
      strokeWidth="9"
      strokeLinecap="round"
    />
    <path
      d="M 75,55 C 45,75 42,125 72,150 C 95,168 128,162 145,145 C 162,128 162,95 145,75 C 138,68 130,62 125,55"
      stroke="#F0E7D6"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Finial Heads */}
    <circle cx="75" cy="55" r="9" stroke={GOLD} strokeWidth="3" fill="#FAF7F0" />
    <circle cx="125" cy="55" r="9" stroke={GOLD} strokeWidth="3" fill="#FAF7F0" />
  </svg>
);

/**
 * 7. Payal / Anklet Illustration
 */
export const PayalIcon = ({ className = "w-full h-full max-w-[200px] max-h-[200px]" }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Curved ankle chain */}
    <path
      d="M 35,95 Q 100,150 165,95"
      stroke={GOLD}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M 35,102 Q 100,157 165,102"
      stroke={GOLD}
      strokeWidth="1.5"
      strokeDasharray="3 3"
    />
    {/* Dangling Ghungroo bells */}
    {[55, 75, 100, 125, 145].map((x, i) => {
      const y = 95 + 50 * Math.sin(((x - 35) / 130) * Math.PI);
      return (
        <g key={i} stroke={GOLD} strokeWidth="2">
          <line x1={x} y1={y + 2} x2={x} y2={y + 12} />
          <circle cx={x} cy={y + 16} r="4.5" fill={GOLD} />
        </g>
      );
    })}
  </svg>
);

/**
 * 8. Bullion / Coin Illustration
 */
export const CoinIcon = ({ className = "w-full h-full max-w-[200px] max-h-[200px]" }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Outer circle */}
    <circle cx="100" cy="100" r="54" stroke={GOLD} strokeWidth="3.5" />
    {/* Inner reeded border */}
    <circle cx="100" cy="100" r="46" stroke={GOLD} strokeWidth="1.5" strokeDasharray="3 3" />
    <circle cx="100" cy="100" r="38" stroke={GOLD} strokeWidth="2" />
    {/* Emblem symbol in center (sacred kalash / star) */}
    <polygon points="100,80 106,94 120,94 109,102 113,116 100,107 87,116 91,102 80,94 94,94" stroke={GOLD} strokeWidth="2" fill="#FAF7F0" />
  </svg>
);
