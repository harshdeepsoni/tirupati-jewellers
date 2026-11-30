import React from 'react';
import { ShieldCheck } from 'lucide-react';

const TermsConditions = () => {
  return (
    <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-[#F0E7D6] p-8 sm:p-12 border border-[#EEE2C9] space-y-6 text-left">
        <div className="flex items-center gap-2 text-[#C49338] text-xs font-semibold uppercase tracking-widest">
          <ShieldCheck className="w-4 h-4" />
          <span>Tirupati Jewellers • Terms of Service</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl text-[#2D211C] font-normal">Terms & Conditions</h1>
        <p className="text-xs text-[#74685F]">Last updated: November 2026</p>

        <div className="space-y-4 text-sm text-[#74685F] leading-relaxed pt-4 border-t border-[#EEE2C9] font-light">
          <h3 className="font-serif text-lg text-[#2D211C] font-normal">1. Metal Rates & Estimated Pricing</h3>
          <p>
            All gold and silver rates, product prices, and calculated quotes displayed on this digital website are DEMO estimates intended for preliminary guidance. Official invoices and billing are generated at our showroom based on live prevailing bullion market rates and exact digital weighing scale measurements.
          </p>

          <h3 className="font-serif text-lg text-[#2D211C] font-normal pt-2">2. Hallmarking & Purity Guarantee</h3>
          <p>
            All 22K (916) and 18K (750) gold items carry Bureau of Indian Standards (BIS) Hallmarking. Certified purity marks and HUID numbers are verified on the finished article upon collection.
          </p>

          <h3 className="font-serif text-lg text-[#2D211C] font-normal pt-2">3. Product Representation</h3>
          <p>
            Due to the handmade nature of traditional Indian jewellery, minor variations in weight (±2%), stone setting, and polish may occur, signifying authentic artisanal handiwork.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsConditions;
