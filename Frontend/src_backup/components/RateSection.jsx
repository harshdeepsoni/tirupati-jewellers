import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Clock, TrendingUp, TrendingDown, ArrowRight, ShieldCheck } from 'lucide-react';
import { DEMO_RATES } from '../data/rates';
import { formatINR } from '../utils/priceCalculator';

const RateSection = () => {
  return (
    <section className="py-12 bg-[#0C0C0C] border-y border-white/[0.06] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        {/* Subtle Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8 pb-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#D4AF6E]" />
            <h2 className="font-serif text-xl sm:text-2xl text-[#F5F0E6] font-normal tracking-wide">
              Today's Bullion Benchmark
            </h2>
            <span className="hidden md:inline text-xs text-[#9E9E9E]">•</span>
            <span className="hidden md:inline text-xs text-[#9E9E9E]">Per Gram Purity Standard</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#9E9E9E]">
            <span className="bg-[#181818] px-2.5 py-1 text-[#D4AF6E] border border-[#D4AF6E]/20 flex items-center gap-1.5 font-sans">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Demo Benchmark • Indicative</span>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#D4AF6E]" />
              <span>{DEMO_RATES.lastUpdated}</span>
            </span>
          </div>
        </div>

        {/* Minimal Luxury Rates Ticker */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {/* 24K */}
          <div className="bg-[#141414] p-5 border border-white/[0.05] hover:border-[#D4AF6E]/40 transition-colors">
            <div className="flex items-center justify-between text-[11px] text-[#9E9E9E] uppercase tracking-wider mb-2">
              <span>24K Bullion</span>
              <span className="text-[#D4AF6E]">99.9%</span>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F0E6]">
              {formatINR(DEMO_RATES.gold['24K'].ratePerGram)}
              <span className="text-xs font-sans text-[#9E9E9E] font-normal ml-1">/g</span>
            </div>
            <div className="text-[10px] text-emerald-400 mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{DEMO_RATES.gold['24K'].change} Today</span>
            </div>
          </div>

          {/* 22K Signature */}
          <div className="bg-[#181611] p-5 border border-[#D4AF6E]/50 shadow-gold-subtle relative">
            <span className="absolute top-2 right-2 text-[9px] font-sans font-bold tracking-wider text-[#D4AF6E] bg-[#080808] px-1.5 py-0.5 border border-[#D4AF6E]/30">
              HALLMARK
            </span>
            <div className="flex items-center justify-between text-[11px] text-[#D4AF6E] uppercase tracking-wider mb-2">
              <span>22K Jewellery</span>
              <span>916 BIS</span>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold text-gold-luxury">
              {formatINR(DEMO_RATES.gold['22K'].ratePerGram)}
              <span className="text-xs font-sans text-[#9E9E9E] font-normal ml-1">/g</span>
            </div>
            <div className="text-[10px] text-emerald-400 mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{DEMO_RATES.gold['22K'].change} Today</span>
            </div>
          </div>

          {/* 18K */}
          <div className="bg-[#141414] p-5 border border-white/[0.05] hover:border-[#D4AF6E]/40 transition-colors">
            <div className="flex items-center justify-between text-[11px] text-[#9E9E9E] uppercase tracking-wider mb-2">
              <span>18K Diamond</span>
              <span className="text-[#D4AF6E]">75.0%</span>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F0E6]">
              {formatINR(DEMO_RATES.gold['18K'].ratePerGram)}
              <span className="text-xs font-sans text-[#9E9E9E] font-normal ml-1">/g</span>
            </div>
            <div className="text-[10px] text-emerald-400 mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{DEMO_RATES.gold['18K'].change} Today</span>
            </div>
          </div>

          {/* Silver */}
          <div className="bg-[#141414] p-5 border border-white/[0.05] hover:border-white/30 transition-colors">
            <div className="flex items-center justify-between text-[11px] text-[#9E9E9E] uppercase tracking-wider mb-2">
              <span>Fine Silver</span>
              <span className="text-[#F5F0E6]">999 / 925</span>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-silver-luxury">
              {formatINR(DEMO_RATES.silver['999'].ratePerGram)}
              <span className="text-xs font-sans text-[#9E9E9E] font-normal ml-1">/g</span>
            </div>
            <div className="text-[10px] text-[#9E9E9E] mt-2 flex items-center justify-between">
              <span>₹{DEMO_RATES.silver['999'].ratePerKg.toLocaleString('en-IN')}/kg</span>
              <span className="text-rose-400 flex items-center gap-0.5">
                <TrendingDown className="w-3 h-3" />
                {DEMO_RATES.silver['999'].change}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RateSection;
