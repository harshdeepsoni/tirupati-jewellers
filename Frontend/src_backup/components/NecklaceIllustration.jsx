import React from 'react';

/**
 * Exact vector replica of the luxury necklace from the user's reference design
 * (media_1794821808410_2e14c0c0.png)
 * Features curved gold link chain, gold circular bail, and elegant marquise pendant.
 */
const NecklaceIllustration = ({ className = "w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[420px] h-auto" }) => {
  return (
    <svg
      viewBox="0 0 500 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Handcrafted Gold Necklace with Marquise Pendant"
    >
      <defs>
        {/* Rich metallic gold gradient matching reference image */}
        <linearGradient id="goldChainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C99834" />
          <stop offset="50%" stopColor="#B8860B" />
          <stop offset="100%" stopColor="#A0720A" />
        </linearGradient>

        <linearGradient id="innerGemGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FAF7F2" />
          <stop offset="60%" stopColor="#F5ECE0" />
          <stop offset="100%" stopColor="#E8DEC8" />
        </linearGradient>
      </defs>

      {/* ── Left Chain Links along natural drape curve ── */}
      <g stroke="#B8860B" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Link 1 (Top Left) */}
        <path d="M 60,110 Q 75,125 90,140" />
        <ellipse cx="75" cy="125" rx="14" ry="7" transform="rotate(45 75 125)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 2 */}
        <ellipse cx="100" cy="150" rx="14" ry="7" transform="rotate(40 100 150)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 3 */}
        <ellipse cx="128" cy="173" rx="14" ry="7" transform="rotate(35 128 173)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 4 */}
        <ellipse cx="158" cy="194" rx="14" ry="7" transform="rotate(30 158 194)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 5 */}
        <ellipse cx="190" cy="211" rx="14" ry="7" transform="rotate(22 190 211)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 6 */}
        <ellipse cx="223" cy="222" rx="14" ry="7" transform="rotate(12 223 222)" stroke="#B8860B" strokeWidth="4" />

        {/* Continuous underlying chain guide curve */}
        <path
          d="M 60,110 C 130,170 190,220 236,225"
          stroke="#B8860B"
          strokeWidth="3.5"
          strokeDasharray="8 6"
        />
      </g>

      {/* ── Right Chain Links along natural drape curve ── */}
      <g stroke="#B8860B" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Link 1 (Top Right) */}
        <ellipse cx="425" cy="125" rx="14" ry="7" transform="rotate(-45 425 125)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 2 */}
        <ellipse cx="400" cy="150" rx="14" ry="7" transform="rotate(-40 400 150)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 3 */}
        <ellipse cx="372" cy="173" rx="14" ry="7" transform="rotate(-35 372 173)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 4 */}
        <ellipse cx="342" cy="194" rx="14" ry="7" transform="rotate(-30 342 194)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 5 */}
        <ellipse cx="310" cy="211" rx="14" ry="7" transform="rotate(-22 310 211)" stroke="#B8860B" strokeWidth="4" />

        {/* Link 6 */}
        <ellipse cx="277" cy="222" rx="14" ry="7" transform="rotate(-12 277 222)" stroke="#B8860B" strokeWidth="4" />

        {/* Continuous underlying chain guide curve */}
        <path
          d="M 440,110 C 370,170 310,220 264,225"
          stroke="#B8860B"
          strokeWidth="3.5"
          strokeDasharray="8 6"
        />
      </g>

      {/* ── Center Bail Ring (Connects chain to pendant) ── */}
      <circle
        cx="250"
        cy="228"
        r="11"
        stroke="#B8860B"
        strokeWidth="4.5"
        fill="#EADEC7"
      />

      {/* Small connector loop */}
      <circle
        cx="250"
        cy="242"
        r="5"
        fill="#B8860B"
      />

      {/* ── Marquise Pendant Outer Gold Border ── */}
      <path
        d="M 250,248
           C 278,295 296,335 296,375
           C 296,412 274,448 250,466
           C 226,448 204,412 204,375
           C 204,335 222,295 250,248 Z"
        stroke="#B8860B"
        strokeWidth="5"
        fill="#B8860B"
        strokeLinejoin="round"
      />

      {/* ── Marquise Pendant Inner Inlay / Gem ── */}
      <path
        d="M 250,268
           C 270,308 284,342 284,375
           C 284,404 266,434 250,448
           C 234,434 216,404 216,375
           C 216,342 230,308 250,268 Z"
        stroke="#B8860B"
        strokeWidth="4"
        fill="url(#innerGemGrad)"
        strokeLinejoin="round"
      />

      {/* ── Inner Core Accent Highlight ── */}
      <path
        d="M 250,300
           C 258,328 266,352 266,375
           C 266,396 256,418 250,428
           C 244,418 234,396 234,375
           C 234,352 242,328 250,300 Z"
        fill="#FAF7F2"
        opacity="0.9"
      />
    </svg>
  );
};

export default NecklaceIllustration;
