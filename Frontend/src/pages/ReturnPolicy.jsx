import React from 'react';
import { RefreshCcw, ShieldCheck } from 'lucide-react';

const ReturnPolicy = () => {
  return (
    <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-[#F0E7D6] p-8 sm:p-12 border border-[#EEE2C9] space-y-6 text-left">
        <div className="flex items-center gap-2 text-[#C49338] text-xs font-semibold uppercase tracking-widest">
          <RefreshCcw className="w-4 h-4" />
          <span>Tirupati Jewellers • Exchange Policy</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl text-[#2D211C] font-normal">Return & Exchange Policy</h1>
        <p className="text-xs text-[#74685F]">Last updated: November 2026</p>

        <div className="space-y-4 text-sm text-[#74685F] leading-relaxed pt-4 border-t border-[#EEE2C9] font-light">
          <h3 className="font-serif text-lg text-[#2D211C] font-normal">1. Lifetime Gold Exchange</h3>
          <p>
            Tirupati Jewellers offers a lifetime exchange guarantee on all hallmarked gold jewellery. Patrons may exchange their gold at prevailing market metal value following standard net weight verification.
          </p>

          <h3 className="font-serif text-lg text-[#2D211C] font-normal pt-2">2. Return & Buyback Guidelines</h3>
          <p>
            Due to the high-value precious nature of custom gold and silver ornaments, items may be returned or upgraded at our showroom with the original authenticity invoice and intact hallmark stamps.
          </p>

          <h3 className="font-serif text-lg text-[#2D211C] font-normal pt-2">3. Silver Articles</h3>
          <p>
            Pure 99.9% silver coins, bars, and idols must remain in their original tamper-evident packaging to qualify for full bullion melt value credit.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReturnPolicy;
