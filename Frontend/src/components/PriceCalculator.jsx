import React, { useState, useMemo } from 'react';
import { Calculator, MessageCircle, AlertCircle, Info, Sparkles, RefreshCw, ShieldCheck } from 'lucide-react';
import { useShopCMS } from '../context/ShopCMSContext';
import { calculateJewelleryPrice, formatINR, generateEstimateWhatsAppUrl } from '../utils/priceCalculator';

const PriceCalculator = ({ embedded = false }) => {
  const { liveRates } = useShopCMS();
  const [metal, setMetal] = useState('Gold');
  const [purity, setPurity] = useState('22K');
  const [weight, setWeight] = useState(15.5);

  // Switch default purity when metal changes
  const handleMetalChange = (newMetal) => {
    setMetal(newMetal);
    if (newMetal === 'Gold') {
      setPurity('22K');
    } else {
      setPurity('999');
    }
  };

  // Making charges set officially by showroom Admin in CMS
  const adminMakingChargePercent = useMemo(() => {
    if (metal === 'Gold') {
      return liveRates?.makingCharges?.gold ?? 12;
    }
    return liveRates?.makingCharges?.silver ?? 15;
  }, [metal, liveRates]);

  // Resolve current active bullion rate per gram from liveRates or standard
  const activeRatePerGram = useMemo(() => {
    if (metal === 'Gold') {
      if (liveRates?.gold?.[purity]?.ratePerGram) {
        return liveRates.gold[purity].ratePerGram;
      }
      return purity === '24K' ? 7850 : purity === '18K' ? 5910 : 7250;
    } else {
      if (liveRates?.silver?.[purity]?.ratePerGram) {
        return liveRates.silver[purity].ratePerGram;
      }
      return purity === '999' ? 94.5 : 87.5;
    }
  }, [metal, purity, liveRates]);

  // Memoized Calculation Result using real live rates and admin making charges
  const result = useMemo(() => {
    return calculateJewelleryPrice({
      metal,
      purity,
      weightInGrams: weight,
      makingChargePercent: adminMakingChargePercent,
      additionalCharges: 0,
      gstPercent: 3,
      customRatePerGram: activeRatePerGram
    });
  }, [metal, purity, weight, adminMakingChargePercent, activeRatePerGram]);

  const whatsappUrl = generateEstimateWhatsAppUrl(result);

  return (
    <div className={`w-full ${embedded ? '' : 'py-12'}`}>
      <div className="max-w-5xl mx-auto">
        {!embedded && (
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-[#C49338] text-xs font-semibold tracking-widest uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Transparent Gold & Silver Estimator</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl text-[#2D211C] mb-4">
              Jewellery <span className="font-semibold text-[#193C32]">Price Calculator</span>
            </h1>
            <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#74685F] leading-relaxed">
              Calculate the approximate price of your desired gold or silver jewellery piece with transparent breakdown of metal weight, hallmarked purity, making charges, and applicable GST.
            </p>
          </div>
        )}

        {/* Live Showroom Rates Banner */}
        <div className="mb-6 p-4 rounded-xl bg-[#F0E7D6] border border-[#EEE2C9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#C49338] flex-shrink-0" />
            <div className="text-xs sm:text-sm text-[#2D211C]">
              <span className="font-semibold text-[#193C32]">Live Showroom Benchmark:</span> Calculated using Tirupati Jewellers live showroom rates.
            </div>
          </div>
          <div className="text-xs text-[#2D211C] font-semibold whitespace-nowrap bg-white/80 px-3 py-1.5 rounded-lg border border-[#DDD4C0] shadow-2xs">
            Current Rate: <span className="font-mono text-[#193C32] font-bold">{formatINR(activeRatePerGram * 10)}/10g</span> <span className="text-[#74685F] text-[11px] font-normal">({formatINR(activeRatePerGram)}/g)</span>
          </div>
        </div>

        {/* Calculator Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white p-6 sm:p-8 rounded-2xl border border-[#EEE2C9] shadow-sm">
          {/* Left Column: Interactive Inputs */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Metal Selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#2D211C] mb-2.5">
                1. Select Precious Metal
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleMetalChange('Gold')}
                  className={`py-3 px-4 rounded-xl font-medium text-sm transition-all duration-300 border flex items-center justify-center gap-2 cursor-pointer ${
                    metal === 'Gold'
                      ? 'bg-[#193C32] text-white border-[#193C32] font-semibold shadow-sm'
                      : 'bg-[#FAF7F0] text-[#2D211C] border-[#EEE2C9] hover:border-[#193C32]/40'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C49338]" />
                  Gold Jewellery
                </button>

                <button
                  type="button"
                  onClick={() => handleMetalChange('Silver')}
                  className={`py-3 px-4 rounded-xl font-medium text-sm transition-all duration-300 border flex items-center justify-center gap-2 cursor-pointer ${
                    metal === 'Silver'
                      ? 'bg-[#193C32] text-white border-[#193C32] font-semibold shadow-sm'
                      : 'bg-[#FAF7F0] text-[#2D211C] border-[#EEE2C9] hover:border-[#193C32]/40'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#A0A0A0]" />
                  Silver Jewellery
                </button>
              </div>
            </div>

            {/* 2. Purity Selection */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#2D211C] mb-2.5">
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
                        className={`p-3 rounded-lg text-left transition-all border cursor-pointer ${
                          purity === item.key
                            ? 'bg-[#FAF7F0] border-2 border-[#193C32] text-[#193C32] shadow-sm'
                            : 'bg-white border-[#EEE2C9] text-[#74685F] hover:border-[#C49338]/40'
                        }`}
                      >
                        <div className="font-semibold text-xs sm:text-sm text-[#2D211C]">{item.title}</div>
                        <div className="text-[10px] text-[#74685F] mt-0.5">{item.desc}</div>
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
                        className={`p-3 rounded-lg text-left transition-all border cursor-pointer ${
                          purity === item.key
                            ? 'bg-[#FAF7F0] border-2 border-[#193C32] text-[#193C32] shadow-sm'
                            : 'bg-white border-[#EEE2C9] text-[#74685F] hover:border-[#C49338]/40'
                        }`}
                      >
                        <div className="font-semibold text-xs sm:text-sm text-[#2D211C]">{item.title}</div>
                        <div className="text-[10px] text-[#74685F] mt-0.5">{item.desc}</div>
                      </button>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* 3. Weight in Grams */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#2D211C]">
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
                    className="w-24 bg-[#FAF7F0] text-right font-mono text-sm px-2.5 py-1 rounded border border-[#EEE2C9] text-[#2D211C] focus:outline-none focus:border-[#193C32]"
                  />
                  <span className="text-xs text-[#74685F]">g</span>
                </div>
              </div>
              <input
                type="range"
                min="0.5"
                max={metal === 'Gold' ? 100 : 250}
                step="0.5"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value))}
                className="w-full h-2 bg-[#EEE2C9] rounded-lg appearance-none cursor-pointer accent-[#193C32]"
              />
              <div className="flex justify-between text-[11px] text-[#74685F] mt-1 font-mono">
                <span>0.5g</span>
                <span>{metal === 'Gold' ? '50g' : '125g'}</span>
                <span>{metal === 'Gold' ? '100g+' : '250g+'}</span>
              </div>
            </div>

            {/* 4. Showroom Making Charges (Set Officially by Admin) */}
            <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#EEE2C9]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#2D211C]">
                  4. Making Charges (घड़ाई शुल्क)
                </label>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#193C32] bg-[#E8DFC8]/70 px-2.5 py-0.5 rounded-full border border-[#DDD3BE]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C49338]" />
                  Showroom Standard Rate
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold text-[#193C32]">
                  {adminMakingChargePercent}%
                </span>
                <span className="text-xs text-[#74685F] font-medium">
                  (Set Officially by Tirupati Jewellers Admin)
                </span>
              </div>
              <p className="text-[11px] text-[#74685F] mt-1.5 leading-relaxed">
                Standard hallmarked {metal.toLowerCase()} jewellery making charge set transparently by our showroom administration.
              </p>
            </div>
          </div>

          {/* Right Column: Price Breakdown Summary Card */}
          <div className="lg:col-span-5 bg-[#FAF7F0] rounded-xl p-6 border border-[#EEE2C9] flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#EEE2C9] mb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#2D211C]">
                  Price Breakdown
                </span>
                <span className="text-xs text-[#74685F] font-mono">
                  {metal} • {purity}
                </span>
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#74685F]">
                    Metal Rate ({purity})
                  </span>
                  <span className="font-mono text-[#2D211C]">
                    {formatINR(result.ratePerGram)} / g
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#74685F]">
                    Pure Metal Value ({result.weightInGrams}g)
                  </span>
                  <span className="font-mono text-[#2D211C]">
                    {formatINR(result.metalValue)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#74685F]">
                    Making Charges ({result.makingChargePercent}%)
                  </span>
                  <span className="font-mono text-[#2D211C]">
                    {formatINR(result.makingCharges)}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#EEE2C9]">
                  <span className="text-[#74685F]">Subtotal</span>
                  <span className="font-mono text-[#2D211C]">
                    {formatINR(result.subtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#74685F] flex items-center gap-1">
                    <span>Applicable GST (3%)</span>
                    <Info className="w-3.5 h-3.5 text-[#C49338]" />
                  </span>
                  <span className="font-mono text-[#2D211C]">
                    {formatINR(result.gstAmount)}
                  </span>
                </div>
              </div>

              {/* Total Estimated Price Display */}
              <div className="mt-6 pt-5 border-t-2 border-[#EEE2C9]">
                <div className="text-xs text-[#74685F] uppercase tracking-wider font-semibold mb-1">
                  Estimated Final Price
                </div>
                <div className="font-serif text-3xl sm:text-4xl font-bold text-[#193C32]">
                  {formatINR(result.totalEstimatedPrice)}
                </div>
                <p className="text-[11px] text-[#74685F] mt-2 italic leading-normal">
                  "Estimated price only. Final price will be confirmed by Tirupati Jewellers."
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 pt-4 border-t border-[#EEE2C9] space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#193C32] hover:bg-[#132e26] text-white font-semibold text-sm shadow-sm transition-all duration-200"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Estimate on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setWeight(15.5);
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-[#74685F] hover:text-[#2D211C] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset Weight to 15.5g</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceCalculator;
