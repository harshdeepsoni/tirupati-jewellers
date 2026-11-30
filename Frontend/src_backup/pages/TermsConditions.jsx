import React from 'react';
import { ShieldCheck } from 'lucide-react';

const TermsConditions = () => {
  return (
    <div className="bg-[#0B0B0B] text-[#F5F1E8] min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-[#151515] p-8 sm:p-12 rounded-2xl border border-[#D4AF6E]/20 shadow-xl space-y-6">
        <div className="flex items-center gap-2 text-[#D4AF6E] text-xs font-semibold uppercase tracking-widest">
          <ShieldCheck className="w-4 h-4" />
          <span>Tirupati Jewellers • Terms of Service</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F1E8]">Terms & Conditions</h1>
        <p className="text-xs text-[#A7A7A7]">Last updated: November 2026</p>

        <div className="space-y-4 text-sm text-[#A7A7A7] leading-relaxed pt-4 border-t border-white/10">
          <h3 className="font-serif text-lg text-[#F5F1E8] font-medium">1. Metal Rates & Estimated Pricing</h3>
          <p>
            All gold and silver rates, product prices, and calculated quotes displayed on this digital website are DEMO estimates intended for preliminary guidance. Official invoices and billing are generated at our showroom based on live prevailing bullion market rates and exact digital weighing scale measurements.
          </p>

          <h3 className="font-serif text-lg text-[#F5F1E8] font-medium pt-2">2. Hallmarking & Purity Guarantee</h3>
          <p>
            All 22K (916) and 18K (750) gold items carry Bureau of Indian Standards (BIS) Hallmarking. Certified purity marks and HUID numbers are verified on the finished article upon collection.
          </p>

          <h3 className="font-serif text-lg text-[#F5F1E8] font-medium pt-2">3. Product Representation</h3>
          <p>
            Due to the handmade nature of traditional Indian jewellery, minor variations in weight (±2%), stone setting, and polish may occur, signifying authentic artisanal handiwork.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsConditions;
