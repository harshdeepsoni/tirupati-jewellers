import React, { useState, useMemo } from 'react';
import { Calculator, MessageCircle, AlertCircle, Info, Sparkles, RefreshCw } from 'lucide-react';
import { DEMO_RATES } from '../data/rates';
import { calculateJewelleryPrice, formatINR, generateEstimateWhatsAppUrl } from '../utils/priceCalculator';

const PriceCalculator = ({ embedded = false }) => {
  const [metal, setMetal] = useState('Gold');
  const [purity, setPurity] = useState('22K');
  const [weight, setWeight] = useState(15.5);
  const [makingCharges, setMakingCharges] = useState(12);
  const [additionalCharges, setAdditionalCharges] = useState(2500);

  // Switch default purity when metal changes
  const handleMetalChange = (newMetal) => {
    setMetal(newMetal);
    if (newMetal === 'Gold') {
      setPurity('22K');
      setMakingCharges(12);
    } else {
      setPurity('925');
      setMakingCharges(25);
    }
  };

  // Memoized Calculation Result
  const result = useMemo(() => {
    return calculateJewelleryPrice({
      metal,
      purity,
      weightInGrams: weight,
      makingChargePercent: makingCharges,
      additionalCharges,
      gstPercent: 3
    });
  }, [metal, purity, weight, makingCharges, additionalCharges]);

  const whatsappUrl = generateEstimateWhatsAppUrl(result);

  return (
    <div className={`w-full ${embedded ? '' : 'py-12'}`}>
      <div className="max-w-5xl mx-auto">
        {!embedded && (
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-[#D4AF6E] text-xs font-semibold tracking-widest uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Transparent Gold & Silver Estimator</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl text-[#F5F1E8] mb-4">
              Jewellery <span className="text-gold-gradient font-semibold">Price Calculator</span>
            </h1>
            <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#A7A7A7] leading-relaxed">
              Calculate the approximate price of your desired gold or silver jewellery piece with transparent breakdown of metal weight, hallmarked purity, making charges, and applicable GST.
            </p>
          </div>
        )}

        {/* Demo Notice Banner */}
        <div className="mb-6 p-4 rounded-xl bg-[#1C180E] border border-[#D4AF6E]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-[#D4AF6E] flex-shrink-0" />
            <div className="text-xs sm:text-sm text-[#F5F1E8]/90">
              <span className="font-semibold text-[#D4AF6E]">Demo Rates Active:</span> {DEMO_RATES.disclaimer}
            </div>
          </div>
          <div className="text-xs text-[#D4AF6E] font-medium whitespace-nowrap">
            Current Demo Rate: {formatINR(result.ratePerGram)}/g
          </div>
        </div>

        {/* Calculator Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#151515] p-6 sm:p-8 rounded-2xl border border-[#D4AF6E]/30 shadow-2xl">
          {/* Left Column: Interactive Inputs */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Metal Selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] mb-2.5">
                1. Select Precious Metal
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleMetalChange('Gold')}
                  className={`py-3 px-4 rounded-xl font-medium text-sm transition-all duration-300 border flex items-center justify-center gap-2 ${
                    metal === 'Gold'
                      ? 'bg-[#D4AF6E] text-[#0B0B0B] border-[#D4AF6E] font-semibold shadow-[0_0_15px_rgba(212,175,110,0.3)]'
                      : 'bg-[#1C1C1C] text-[#F5F1E8] border-white/10 hover:border-[#D4AF6E]/50'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF6E] border border-black/40" />
                  Gold Jewellery
                </button>

                <button
                  type="button"
                  onClick={() => handleMetalChange('Silver')}
                  className={`py-3 px-4 rounded-xl font-medium text-sm transition-all duration-300 border flex items-center justify-center gap-2 ${
                    metal === 'Silver'
                      ? 'bg-[#E5E5E5] text-[#0B0B0B] border-white font-semibold shadow-[0_0_15px_rgba(255,255,255,0.3)]'
                      : 'bg-[#1C1C1C] text-[#F5F1E8] border-white/10 hover:border-white/40'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E5E5E5] border border-black/40" />
                  Silver Jewellery
                </button>
              </div>
            </div>

            {/* 2. Purity Selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] mb-2.5">
                2. Select Metal Purity
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {metal === 'Gold' ? (
                  <>
                    {[
                      { key: '24K', title: '24K (99.9% Pure)', desc: 'Pure Bullion' },
                      { key: '22K', title: '22K (91.6% Hallmark)', desc: 'Standard Jewellery' },
                      { key: '18K', title: '18K (75.0% Gold)', desc: 'Diamond Jewellery' },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setPurity(item.key)}
                        className={`p-3 rounded-lg text-left transition-all border ${
                          purity === item.key
                            ? 'bg-[#252219] border-[#D4AF6E] text-[#D4AF6E] shadow-sm'
                            : 'bg-[#1A1A1A] border-white/5 text-[#A7A7A7] hover:border-[#D4AF6E]/30'
                        }`}
                      >
                        <div className="font-semibold text-xs sm:text-sm text-[#F5F1E8]">{item.title}</div>
                        <div className="text-[10px] text-[#A7A7A7] mt-0.5">{item.desc}</div>
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    {[
                      { key: '999', title: '999 Fine Silver', desc: 'Coins & Pure Murti' },
                      { key: '925', title: '925 Sterling Silver', desc: 'Hallmarked Ornaments' },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setPurity(item.key)}
                        className={`p-3 rounded-lg text-left transition-all border ${
                          purity === item.key
                            ? 'bg-[#202020] border-white/80 text-white shadow-sm'
                            : 'bg-[#1A1A1A] border-white/5 text-[#A7A7A7] hover:border-white/30'
                        }`}
                      >
                        <div className="font-semibold text-xs sm:text-sm text-[#F5F1E8]">{item.title}</div>
                        <div className="text-[10px] text-[#A7A7A7] mt-0.5">{item.desc}</div>
                      </button>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* 3. Weight in Grams */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#D4AF6E]">
                  3. Approximate Weight (Grams)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="0.1"
                    max="500"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-24 bg-[#1F1F1F] text-right font-mono text-sm px-2.5 py-1 rounded border border-[#D4AF6E]/40 text-[#F5F1E8] focus:outline-none focus:border-[#D4AF6E]"
                  />
                  <span className="text-xs text-[#A7A7A7]">g</span>
                </div>
              </div>
              <input
                type="range"
                min="0.5"
                max={metal === 'Gold' ? 100 : 250}
                step="0.5"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value))}
                className="w-full h-2 bg-[#252525] rounded-lg appearance-none cursor-pointer accent-[#D4AF6E]"
              />
              <div className="flex justify-between text-[11px] text-[#A7A7A7] mt-1 font-mono">
                <span>0.5g</span>
                <span>{metal === 'Gold' ? '50g' : '125g'}</span>
                <span>{metal === 'Gold' ? '100g+' : '250g+'}</span>
              </div>
            </div>

            {/* 4. Making Charges & Stones */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] mb-2">
                  4. Making Charges (%)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max="35"
                    step="0.5"
                    value={makingCharges}
                    onChange={(e) => setMakingCharges(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-[#1F1F1F] font-mono text-sm px-3 py-2 rounded-lg border border-white/10 text-[#F5F1E8] focus:outline-none focus:border-[#D4AF6E]"
                  />
                  <span className="text-xs text-[#A7A7A7]">%</span>
                </div>
                <p className="text-[11px] text-[#A7A7A7] mt-1">Typical: 8% to 16%</p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] mb-2">
                  5. Stone / Enamel Charges (₹)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#A7A7A7]">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={additionalCharges}
                    onChange={(e) => setAdditionalCharges(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-[#1F1F1F] font-mono text-sm px-3 py-2 rounded-lg border border-white/10 text-[#F5F1E8] focus:outline-none focus:border-[#D4AF6E]"
                  />
                </div>
                <p className="text-[11px] text-[#A7A7A7] mt-1">Kundan, pearls, diamonds</p>
              </div>
            </div>
          </div>

          {/* Right Column: Price Breakdown Summary Card */}
          <div className="lg:col-span-5 bg-[#0F0F0F] rounded-xl p-6 border border-[#D4AF6E]/40 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF6E]">
                  Price Breakdown
                </span>
                <span className="text-xs text-[#A7A7A7] font-mono">
                  {metal} • {purity}
                </span>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#A7A7A7]">
                    Metal Rate ({purity})
                  </span>
                  <span className="font-mono text-[#F5F1E8]">
                    {formatINR(result.ratePerGram)} / g
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#A7A7A7]">
                    Pure Metal Value ({result.weightInGrams}g)
                  </span>
                  <span className="font-mono text-[#F5F1E8]">
                    {formatINR(result.metalValue)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#A7A7A7]">
                    Making Charges ({result.makingChargePercent}%)
                  </span>
                  <span className="font-mono text-[#F5F1E8]">
                    {formatINR(result.makingCharges)}
                  </span>
                </div>

                {result.additionalCharges > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#A7A7A7]">Stones / Enamel</span>
                    <span className="font-mono text-[#F5F1E8]">
                      {formatINR(result.additionalCharges)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <span className="text-[#A7A7A7]">Subtotal</span>
                  <span className="font-mono text-[#F5F1E8]">
                    {formatINR(result.subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#A7A7A7] flex items-center gap-1">
                    <span>Applicable GST (3%)</span>
                    <Info className="w-3.5 h-3.5 text-[#D4AF6E]" />
                  </span>
                  <span className="font-mono text-[#F5F1E8]">
                    {formatINR(result.gstAmount)}
                  </span>
                </div>
              </div>

              {/* Total Estimated Price Display */}
              <div className="mt-6 pt-5 border-t-2 border-[#D4AF6E]/40">
                <div className="text-xs text-[#D4AF6E] uppercase tracking-wider font-semibold mb-1">
                  Estimated Final Price
                </div>
                <div className="font-serif text-3xl sm:text-4xl font-bold text-gold-gradient">
                  {formatINR(result.totalEstimatedPrice)}
                </div>
                <p className="text-[11px] text-[#A7A7A7] mt-2 italic leading-normal">
                  "Estimated price only. Final price will be confirmed by Tirupati Jewellers."
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 pt-4 border-t border-white/10 space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#D4AF6E] hover:bg-[#C5A05A] text-[#0B0B0B] font-semibold text-sm shadow-lg transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,175,110,0.4)]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Estimate on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setWeight(15.5);
                  setMakingCharges(12);
                  setAdditionalCharges(2500);
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-[#A7A7A7] hover:text-[#D4AF6E] transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset to Standard Defaults</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceCalculator;
