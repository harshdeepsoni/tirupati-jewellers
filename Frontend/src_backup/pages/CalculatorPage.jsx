import React from 'react';
import PriceCalculator from '../components/PriceCalculator';
import RateSection from '../components/RateSection';
import { ShieldCheck, Info, Sparkles, Scale, Percent } from 'lucide-react';

const CalculatorPage = () => {
  return (
    <div className="bg-[#0B0B0B] text-[#F5F1E8] min-h-screen pb-24">
      {/* Live Metal Rates Reference */}
      <RateSection />

      {/* Main Interactive Calculator */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <PriceCalculator embedded={false} />

        {/* Educational Guide on Jewellery Pricing */}
        <div className="mt-20 pt-12 border-t border-white/10 max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs text-[#D4AF6E] font-bold uppercase tracking-widest">
              Jewellery Buying Guide
            </span>
            <h2 className="font-serif text-3xl text-[#F5F1E8] mt-1">
              Understanding Gold & Silver Calculation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#151515] p-6 rounded-2xl border border-white/10">
              <Scale className="w-8 h-8 text-[#D4AF6E] mb-3" />
              <h3 className="font-serif text-lg text-[#F5F1E8] mb-2">1. Pure Metal Weight</h3>
              <p className="text-xs text-[#A7A7A7] leading-relaxed">
                Price is determined by the net weight of gold or silver in grams multiplied by the daily metal market rate according to purity (24K, 22K, 18K, or 925).
              </p>
            </div>

            <div className="bg-[#151515] p-6 rounded-2xl border border-white/10">
              <Percent className="w-8 h-8 text-[#D4AF6E] mb-3" />
              <h3 className="font-serif text-lg text-[#F5F1E8] mb-2">2. Making Charges (V.A.)</h3>
              <p className="text-xs text-[#A7A7A7] leading-relaxed">
                Reflects the artisan craftsmanship, intricate filigree, Kundan setting, and hand-polishing required to forge raw bullion into royal jewellery.
              </p>
            </div>

            <div className="bg-[#151515] p-6 rounded-2xl border border-white/10">
              <ShieldCheck className="w-8 h-8 text-[#D4AF6E] mb-3" />
              <h3 className="font-serif text-lg text-[#F5F1E8] mb-2">3. Statutory 3% GST</h3>
              <p className="text-xs text-[#A7A7A7] leading-relaxed">
                As per Indian government taxation norms, a 3% Goods and Services Tax is applicable on the combined value of precious metal and making charges.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalculatorPage;
