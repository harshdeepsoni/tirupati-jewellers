import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Clock, TrendingUp, TrendingDown, ArrowRight, ShieldCheck } from 'lucide-react';
import { DEMO_RATES } from '../data/rates';
import { formatINR } from '../utils/priceCalculator';
import { useShopCMS } from '../context/ShopCMSContext';

const RateSection = () => {
  const { liveRates } = useShopCMS();
  const rates = liveRates || DEMO_RATES;

  const gold24k = rates.gold?.['24K'] || DEMO_RATES.gold['24K'];
  const gold22k = rates.gold?.['22K'] || DEMO_RATES.gold['22K'];
  const gold18k = rates.gold?.['18K'] || DEMO_RATES.gold['18K'];
  const silver999 = rates.silver?.['999'] || DEMO_RATES.silver['999'];
  const lastUpdated = rates.lastUpdatedText || rates.lastUpdated || 'Today, 10:30 AM IST';

  return (
    <section className="py-10 bg-[#FAF7F0] border-y border-[#EEE2C9] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        {/* Subtle Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-[#EEE2C9]">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#C49338]" />
            <h2 className="font-serif text-xl sm:text-2xl text-[#2D211C] font-normal tracking-wide">
              Today's Bullion Benchmark
            </h2>
            <span className="hidden md:inline text-xs text-[#74685F]">•</span>
            <span className="hidden md:inline text-xs text-[#74685F]">Standard 10 Gram (Tola) Rates</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#74685F]">
            <span className="bg-[#F0E7D6] px-2.5 py-1 text-[#2D211C] border border-[#EEE2C9] flex items-center gap-1.5 font-sans">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C49338]" />
              <span>{rates.rateSource || 'Showroom Benchmark • Behror'}</span>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#C49338]" />
              <span>{lastUpdated}</span>
            </span>
          </div>
        </div>

        {/* Minimal Luxury Rates Ticker (Per 10 Grams / Tola) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {/* 24K */}
          <div className="bg-[#F0E7D6] p-5 border border-[#EEE2C9] hover:border-[#C49338]/60 transition-colors">
            <div className="flex items-center justify-between text-[11px] text-[#74685F] uppercase tracking-wider mb-2">
              <span>24K Bullion</span>
              <span className="text-[#C49338] font-semibold">99.9%</span>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D211C]">
              {formatINR(gold24k.ratePerGram * 10)}
              <span className="text-xs font-sans text-[#74685F] font-normal ml-1">/ 10g</span>
            </div>
            <div className="text-[11px] text-[#74685F] font-mono mt-1">
              ₹{gold24k.ratePerGram?.toLocaleString('en-IN')}/gram
            </div>
            <div className="text-[10px] text-emerald-700 mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{gold24k.change || '+0.45%'} Today</span>
            </div>
          </div>

          {/* 22K Signature */}
          <div className="bg-white p-5 border-2 border-[#C49338] shadow-sm relative">
            <span className="absolute top-2 right-2 text-[9px] font-sans font-bold tracking-wider text-white bg-[#193C32] px-1.5 py-0.5">
              HALLMARK
            </span>
            <div className="flex items-center justify-between text-[11px] text-[#C49338] uppercase tracking-wider mb-2 font-semibold">
              <span>22K Jewellery</span>
              <span>916 BIS</span>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-bold text-[#2D211C]">
              {formatINR(gold22k.ratePerGram * 10)}
              <span className="text-xs font-sans text-[#74685F] font-normal ml-1">/ 10g</span>
            </div>
            <div className="text-[11px] text-[#193C32] font-mono font-semibold mt-1">
              ₹{gold22k.ratePerGram?.toLocaleString('en-IN')}/gram
            </div>
            <div className="text-[10px] text-emerald-700 mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{gold22k.change || '+0.38%'} Today</span>
            </div>
          </div>

          {/* 18K */}
          <div className="bg-[#F0E7D6] p-5 border border-[#EEE2C9] hover:border-[#C49338]/60 transition-colors">
            <div className="flex items-center justify-between text-[11px] text-[#74685F] uppercase tracking-wider mb-2">
              <span>18K Diamond</span>
              <span className="text-[#C49338] font-semibold">75.0%</span>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D211C]">
              {formatINR(gold18k.ratePerGram * 10)}
              <span className="text-xs font-sans text-[#74685F] font-normal ml-1">/ 10g</span>
            </div>
            <div className="text-[11px] text-[#74685F] font-mono mt-1">
              ₹{gold18k.ratePerGram?.toLocaleString('en-IN')}/gram
            </div>
            <div className="text-[10px] text-emerald-700 mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{gold18k.change || '+0.32%'} Today</span>
            </div>
          </div>

          {/* Silver */}
          <div className="bg-[#F0E7D6] p-5 border border-[#EEE2C9] hover:border-[#74685F]/60 transition-colors">
            <div className="flex items-center justify-between text-[11px] text-[#74685F] uppercase tracking-wider mb-2">
              <span>Fine Silver</span>
              <span className="text-[#2D211C] font-semibold">999 Pure</span>
            </div>
            <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D211C]">
              {formatINR(silver999.ratePerGram * 10)}
              <span className="text-xs font-sans text-[#74685F] font-normal ml-1">/ 10g</span>
            </div>
            <div className="text-[11px] text-[#74685F] font-mono mt-1">
              ₹{(silver999.ratePerKg || (silver999.ratePerGram * 1000)).toLocaleString('en-IN')}/kg (₹{silver999.ratePerGram}/g)
            </div>
            <div className="text-[10px] text-[#74685F] mt-2 flex items-center justify-between">
              <span className="text-rose-600 flex items-center gap-0.5">
                <TrendingDown className="w-3 h-3" />
                {silver999.change || '-0.20%'}
              </span>
              <span className="text-[10px] text-[#8C7E72]">Sarafa Bhav</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RateSection;
