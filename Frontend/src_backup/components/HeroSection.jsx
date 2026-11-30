import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const HeroSection = () => {
  return (
    <div className="relative w-full h-screen min-h-[700px] max-h-[1050px] overflow-hidden bg-[#080808] flex items-end sm:items-center">
      {/* 1. Large High-Resolution Editorial Campaign Photography (75-85% visual area) */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1748798856811-6a9a2941f685?q=85&w=2400&auto=format&fit=crop"
          alt="Tirupati Jewellers Fine Indian Gold Jewellery Editorial Campaign"
          className="w-full h-full object-cover object-[center_28%] sm:object-[68%_25%] md:object-[65%_22%] scale-100 transform animate-fade-in filter contrast-[1.08] brightness-[0.78]"
          loading="eager"
        />

        {/* Cinematic Studio Shadows & Deep Vignettes (Positioned so typography is readable without obstructing jewellery) */}
        {/* Left Side Shadow for Text */}
        <div className="absolute inset-y-0 left-0 w-full sm:w-2/3 md:w-3/5 bg-gradient-to-r from-[#080808] via-[#080808]/75 to-transparent z-[1]" />
        
        {/* Bottom Shadow for Mobile & Floor Fade */}
        <div className="absolute inset-x-0 bottom-0 h-48 sm:h-36 bg-gradient-to-t from-[#080808] via-[#080808]/80 to-transparent z-[1]" />

        {/* Top Vignette for Nav Contrast */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#080808]/90 via-[#080808]/40 to-transparent z-[1]" />
      </div>

      {/* 2. Editorial Typography & CTAs (Placed cleanly away from the necklace and earrings) */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full pb-14 sm:pb-0">
        <div className="max-w-xl sm:max-w-xl md:max-w-2xl text-left">
          {/* Brand Eyebrow */}
          <div className="inline-flex items-center gap-2.5 mb-4 sm:mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF6E]" />
            <span className="text-[#D4AF6E] text-[11px] sm:text-xs tracking-luxury-wide uppercase font-semibold">
              TIRUPATI JEWELLERS
            </span>
          </div>

          {/* Main Editorial Headline */}
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-[#F5F0E6] font-normal tracking-tight leading-[1.06] mb-4 sm:mb-5">
            THE ART OF <br />
            <span className="text-gold-luxury italic font-light">TIMELESS ELEGANCE</span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base md:text-lg text-[#F5F0E6]/85 font-serif italic tracking-wide mb-8 max-w-md">
            "Where Every Piece Tells a Story."
          </p>

          {/* Buttons: Clean, Luxury, Refined */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-5 w-full sm:w-auto">
            <Link
              to="/gold"
              className="px-8 py-3.5 sm:py-4 rounded-none bg-[#D4AF6E] hover:bg-[#C5A05A] text-[#080808] font-sans font-semibold text-xs tracking-luxury uppercase transition-all duration-300 shadow-gold-subtle hover:shadow-gold-hover text-center flex items-center justify-center gap-2 group"
            >
              <span>EXPLORE GOLD</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/silver"
              className="px-8 py-3.5 sm:py-4 rounded-none bg-[#141414]/80 hover:bg-[#1E1E1E] text-[#F5F0E6] hover:text-[#D4AF6E] font-sans font-medium text-xs tracking-luxury uppercase border border-white/20 hover:border-[#D4AF6E] backdrop-blur-md transition-all duration-300 text-center flex items-center justify-center gap-2 group"
            >
              <span>EXPLORE SILVER</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Subtle Campaign Corner Indicator */}
      <div className="hidden lg:flex absolute bottom-8 right-12 z-10 items-center gap-3 text-[10px] tracking-luxury uppercase text-[#9E9E9E]">
        <span className="w-6 h-[1px] bg-[#D4AF6E]/40" />
        <span>Heirloom Campaign 2026</span>
        <span className="text-white/20">•</span>
        <span className="text-[#D4AF6E]">100% BIS Hallmarked</span>
      </div>
    </div>
  );
};

export default HeroSection;
