import React from 'react';
import { RefreshCcw, ShieldCheck } from 'lucide-react';

const ReturnPolicy = () => {
  return (
    <div className="bg-[#0B0B0B] text-[#F5F1E8] min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-[#151515] p-8 sm:p-12 rounded-2xl border border-[#D4AF6E]/20 shadow-xl space-y-6">
        <div className="flex items-center gap-2 text-[#D4AF6E] text-xs font-semibold uppercase tracking-widest">
          <RefreshCcw className="w-4 h-4" />
          <span>Tirupati Jewellers • Exchange Policy</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F1E8]">Return & Exchange Policy</h1>
        <p className="text-xs text-[#A7A7A7]">Last updated: November 2026</p>

        <div className="space-y-4 text-sm text-[#A7A7A7] leading-relaxed pt-4 border-t border-white/10">
          <h3 className="font-serif text-lg text-[#F5F1E8] font-medium">1. Lifetime Gold Exchange</h3>
          <p>
            Tirupati Jewellers offers a lifetime exchange guarantee on all hallmarked gold jewellery. Patrons may exchange their gold at prevailing market metal value following standard net weight verification.
          </p>

          <h3 className="font-serif text-lg text-[#F5F1E8] font-medium pt-2">2. Return & Buyback Guidelines</h3>
          <p>
            Due to the high-value precious nature of custom gold and silver ornaments, items may be returned or upgraded at our showroom with the original authenticity invoice and intact hallmark stamps.
          </p>

          <h3 className="font-serif text-lg text-[#F5F1E8] font-medium pt-2">3. Silver Articles</h3>
          <p>
            Pure 99.9% silver coins, bars, and idols must remain in their original tamper-evident packaging to qualify for full bullion melt value credit.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReturnPolicy;
