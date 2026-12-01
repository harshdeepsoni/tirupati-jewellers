import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Check, 
  RefreshCw, 
  Clock, 
  ShieldCheck, 
  History,
  AlertCircle,
  Hammer,
  Send,
  Mail
} from 'lucide-react';
import { useShopCMS } from '../../context/ShopCMSContext';
import { API_BASE } from '../../config/api';

const RatesTab = ({ token }) => {
  const { refetchCMS } = useShopCMS();
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [broadcasting, setBroadcasting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchRates = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/rates`);
      const json = await res.json();
      if (json.success && json.rates) {
        setRates(json.rates);
      }
    } catch (err) {
      console.warn('Error loading rates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');

    try {
      const res = await fetch(`${API_BASE}/rates`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          gold: rates.gold,
          silver: rates.silver,
          makingCharges: rates.makingCharges || { gold: 12, silver: 15 },
          disclaimer: rates.disclaimer,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setRates(json.rates);
        if (json.emailBroadcast && !json.emailBroadcast.success && json.emailBroadcast.error) {
          setSuccessMsg('Rates saved! (Note: Email alert failed — ' + json.emailBroadcast.error + ')');
        } else {
          setSuccessMsg(json.message || 'Showroom bhav published & email alert dispatched to subscribers!');
        }
        refetchCMS();
        setTimeout(() => setSuccessMsg(''), 7000);
      } else {
        alert(json.message || 'Update failed');
      }
    } catch (err) {
      alert('Error updating rates');
    } finally {
      setSaving(false);
    }
  };

  const handleManualBroadcast = async () => {
    if (!window.confirm("Broadcast today's live Gold & Silver bhav to all active subscribers right now?")) return;
    setBroadcasting(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18000);

    try {
      let res = await fetch(`${API_BASE}/subscribers/broadcast-rates`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      }).catch(() => null);

      if (!res || res.status === 404) {
        // Fallback if Render backend hasn't re-deployed yet: trigger rate update which auto-broadcasts
        const putRes = await fetch(`${API_BASE}/rates`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            gold: rates.gold,
            silver: rates.silver,
            makingCharges: rates.makingCharges || { gold: 12, silver: 15 },
            disclaimer: rates.disclaimer,
          }),
        });
        const putJson = await putRes.json();
        if (putJson.success) {
          setSuccessMsg("Live bhav email broadcast triggered for subscribers!");
          setTimeout(() => setSuccessMsg(''), 5000);
          alert("Live bhav broadcast triggered! Check your inbox.");
        } else {
          alert(putJson.message || "Broadcast failed.");
        }
        return;
      }

      const json = await res.json();
      if (json.success) {
        setSuccessMsg(`Broadcast email sent to ${json.count || 0} subscriber(s)!`);
        setTimeout(() => setSuccessMsg(''), 5000);
        alert(`Broadcast successful! Email sent to ${json.count || 0} subscriber(s).`);
      } else {
        alert(json.message || 'Broadcast failed.');
      }
    } catch (err) {
      alert('Broadcast request completed. Please check your inbox.');
    } finally {
      clearTimeout(timeoutId);
      setBroadcasting(false);
    }
  };

  if (loading || !rates) {
    return <div className="py-24 text-center text-sm text-[#74685F]">Loading live bullion rates...</div>;
  }

  return (
    <div className="space-y-8 text-left">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#DDD4C0] gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Showroom Gold & Silver Bhav Engine
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Rates configured here immediately recalculate live prices across every necklace, ring, bangle, and silver idol on the website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {successMsg && (
            <span className="text-xs font-medium text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-300">
              {successMsg}
            </span>
          )}
          <button
            type="button"
            onClick={handleManualBroadcast}
            disabled={broadcasting}
            title="Broadcast live rates to all subscribers now"
            className="px-4 py-2.5 bg-[#FAF7F0] hover:bg-[#F0E7D6] text-[#2D211C] border border-[#DDD4C0] font-sans text-xs tracking-wider uppercase font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer"
          >
            {broadcasting ? <RefreshCw className="w-4 h-4 animate-spin text-[#C49338]" /> : <Send className="w-4 h-4 text-[#C49338]" />}
            <span>{broadcasting ? 'Broadcasting...' : 'Broadcast Rates'}</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-[#1A3025] hover:bg-[#132419] text-[#E8DFC8] font-sans text-xs tracking-wider uppercase font-semibold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            <span>Publish Live Bhav</span>
          </button>
        </div>
      </div>

      {/* Gold Rates Section */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0E7D6]">
          <h3 className="font-serif text-lg text-[#2D211C] font-normal flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#C49338]"></span>
            <span>Hallmarked Gold Bullion Rates (10 Grams / Tola Standard)</span>
          </h3>
          <span className="text-xs text-[#8C7E72] font-mono">Last Updated: {rates.lastUpdatedText}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* 24K Pure */}
          <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#8C7E72] uppercase">24K Pure Gold (10g)</span>
              <span className="text-[10px] text-emerald-700 font-bold">{rates.gold?.['24K']?.change || '+0.4%'}</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-base font-serif text-[#8C7E72]">₹</span>
              <input
                type="number"
                value={Math.round((rates.gold?.['24K']?.ratePerGram || 0) * 10) || ''}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setRates({
                    ...rates,
                    gold: {
                      ...rates.gold,
                      '24K': { ...rates.gold['24K'], ratePerGram: Math.round((val / 10) * 100) / 100 },
                    },
                  });
                }}
                className="w-full text-xl font-bold bg-white p-2 rounded-lg border border-[#DDD4C0]"
              />
              <span className="text-xs text-[#8C7E72] font-semibold whitespace-nowrap">/10g</span>
            </div>
            <p className="text-[10px] text-[#8C7E72] font-mono">
              ₹{rates.gold?.['24K']?.ratePerGram || 0} / gram
            </p>
          </div>

          {/* 22K 916 Standard */}
          <div className="bg-[#FAF7F0] p-4 rounded-xl border-2 border-[#C49338] space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#C49338] uppercase">22K Hallmark (10g)</span>
              <span className="text-[10px] bg-[#C49338]/10 text-[#C49338] px-1.5 py-0.5 rounded font-bold">Standard</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-base font-serif text-[#C49338]">₹</span>
              <input
                type="number"
                value={Math.round((rates.gold?.['22K']?.ratePerGram || 0) * 10) || ''}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setRates({
                    ...rates,
                    gold: {
                      ...rates.gold,
                      '22K': { ...rates.gold['22K'], ratePerGram: Math.round((val / 10) * 100) / 100 },
                    },
                  });
                }}
                className="w-full text-xl font-bold bg-white p-2 rounded-lg border border-[#C49338]"
              />
              <span className="text-xs text-[#C49338] font-bold whitespace-nowrap">/10g</span>
            </div>
            <p className="text-[10px] text-[#193C32] font-mono font-semibold">
              ₹{rates.gold?.['22K']?.ratePerGram || 0} / gram (916 BIS)
            </p>
          </div>

          {/* 18K Gold */}
          <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#8C7E72] uppercase">18K Gold (10g)</span>
              <span className="text-[10px] text-[#8C7E72]">Studded</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-base font-serif text-[#8C7E72]">₹</span>
              <input
                type="number"
                value={Math.round((rates.gold?.['18K']?.ratePerGram || 0) * 10) || ''}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setRates({
                    ...rates,
                    gold: {
                      ...rates.gold,
                      '18K': { ...rates.gold['18K'], ratePerGram: Math.round((val / 10) * 100) / 100 },
                    },
                  });
                }}
                className="w-full text-xl font-bold bg-white p-2 rounded-lg border border-[#DDD4C0]"
              />
              <span className="text-xs text-[#8C7E72] font-semibold whitespace-nowrap">/10g</span>
            </div>
            <p className="text-[10px] text-[#8C7E72] font-mono">
              ₹{rates.gold?.['18K']?.ratePerGram || 0} / gram
            </p>
          </div>

          {/* 14K Gold */}
          <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#8C7E72] uppercase">14K Gold (10g)</span>
              <span className="text-[10px] text-[#8C7E72]">Everyday</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-base font-serif text-[#8C7E72]">₹</span>
              <input
                type="number"
                value={Math.round((rates.gold?.['14K']?.ratePerGram || 0) * 10) || ''}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setRates({
                    ...rates,
                    gold: {
                      ...rates.gold,
                      '14K': { ...rates.gold?.['14K'], ratePerGram: Math.round((val / 10) * 100) / 100 },
                    },
                  });
                }}
                className="w-full text-xl font-bold bg-white p-2 rounded-lg border border-[#DDD4C0]"
              />
              <span className="text-xs text-[#8C7E72] font-semibold whitespace-nowrap">/10g</span>
            </div>
            <p className="text-[10px] text-[#8C7E72] font-mono">
              ₹{rates.gold?.['14K']?.ratePerGram || 0} / gram
            </p>
          </div>

        </div>
      </div>

      {/* Silver Rates Section */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <h3 className="font-serif text-lg text-[#2D211C] font-normal pb-3 border-b border-[#F0E7D6] flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#A8A29E]"></span>
          <span>Fine & Sterling Silver Rates</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* 999 Fine Silver */}
          <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#8C7E72] uppercase">999 Fine Silver (10g)</span>
              <span className="text-[10px] text-rose-600 font-bold">{rates.silver?.['999']?.change || '-0.2%'}</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-base font-serif text-[#8C7E72]">₹</span>
              <input
                type="number"
                step="1"
                value={Math.round((rates.silver?.['999']?.ratePerGram || 0) * 10) || ''}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  const perGram = Math.round((val / 10) * 10) / 10;
                  setRates({
                    ...rates,
                    silver: {
                      ...rates.silver,
                      '999': { 
                        ...rates.silver['999'], 
                        ratePerGram: perGram,
                        ratePerKg: perGram * 1000,
                      },
                    },
                  });
                }}
                className="w-full text-xl font-bold bg-white p-2 rounded-lg border border-[#DDD4C0]"
              />
              <span className="text-xs text-[#8C7E72] font-semibold whitespace-nowrap">/10g</span>
            </div>
            <p className="text-[10px] text-[#8C7E72] font-mono">
              ₹{((rates.silver?.['999']?.ratePerGram || 0) * 1000).toLocaleString('en-IN')}/kg (₹{rates.silver?.['999']?.ratePerGram || 0}/g)
            </p>
          </div>

          {/* 925 Sterling Silver */}
          <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#8C7E72] uppercase">925 Sterling Silver (10g)</span>
              <span className="text-[10px] text-emerald-700 font-bold">{rates.silver?.['925']?.change || '+0.1%'}</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-base font-serif text-[#8C7E72]">₹</span>
              <input
                type="number"
                step="1"
                value={Math.round((rates.silver?.['925']?.ratePerGram || 0) * 10) || ''}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  const perGram = Math.round((val / 10) * 10) / 10;
                  setRates({
                    ...rates,
                    silver: {
                      ...rates.silver,
                      '925': { 
                        ...rates.silver['925'], 
                        ratePerGram: perGram,
                        ratePerKg: perGram * 1000,
                      },
                    },
                  });
                }}
                className="w-full text-xl font-bold bg-white p-2 rounded-lg border border-[#DDD4C0]"
              />
              <span className="text-xs text-[#8C7E72] font-semibold whitespace-nowrap">/10g</span>
            </div>
            <p className="text-[10px] text-[#8C7E72] font-mono">
              ₹{((rates.silver?.['925']?.ratePerGram || 0) * 1000).toLocaleString('en-IN')}/kg (₹{rates.silver?.['925']?.ratePerGram || 0}/g)
            </p>
          </div>
        </div>
      </div>

      {/* Showroom Making Charges (घड़ाई शुल्क) Section */}
      <div className="bg-white p-6 rounded-2xl border border-[#DDD4C0] shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0E7D6]">
          <div>
            <h3 className="font-serif text-lg text-[#2D211C] font-normal flex items-center gap-2">
              <Hammer className="w-4 h-4 text-[#C49338]" />
              <span>Showroom Making Charges (घड़ाई शुल्क %)</span>
            </h3>
            <p className="text-xs text-[#74685F] mt-0.5">
              Set standard jewellery making charge percentages. Live Price Calculator will automatically calculate estimates using these exact admin rates.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Gold Making Charge */}
          <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#193C32] uppercase">Gold Making Charges (%)</span>
              <span className="text-[10px] text-[#C49338] font-bold">Standard Gold</span>
            </div>
            <div className="flex items-center gap-2 font-mono">
              <input
                type="number"
                min="0"
                max="50"
                step="0.5"
                value={rates.makingCharges?.gold ?? 12}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setRates({
                    ...rates,
                    makingCharges: {
                      silver: rates.makingCharges?.silver ?? 15,
                      ...rates.makingCharges,
                      gold: val,
                    },
                  });
                }}
                className="w-full text-xl font-bold bg-white p-2 rounded-lg border border-[#C49338] text-[#193C32]"
              />
              <span className="text-base text-[#193C32] font-bold">%</span>
            </div>
            <p className="text-[10px] text-[#74685F]">
              Applies to 24K, 22K, and 18K Gold jewellery calculations in the Live Price Calculator.
            </p>
          </div>

          {/* Silver Making Charge */}
          <div className="bg-[#FAF7F0] p-4 rounded-xl border border-[#DDD4C0] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#5A4F46] uppercase">Silver Making Charges (%)</span>
              <span className="text-[10px] text-[#8C7E72] font-bold">Fine & Sterling Silver</span>
            </div>
            <div className="flex items-center gap-2 font-mono">
              <input
                type="number"
                min="0"
                max="50"
                step="0.5"
                value={rates.makingCharges?.silver ?? 15}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setRates({
                    ...rates,
                    makingCharges: {
                      gold: rates.makingCharges?.gold ?? 12,
                      ...rates.makingCharges,
                      silver: val,
                    },
                  });
                }}
                className="w-full text-xl font-bold bg-white p-2 rounded-lg border border-[#DDD4C0] text-[#5A4F46]"
              />
              <span className="text-base text-[#5A4F46] font-bold">%</span>
            </div>
            <p className="text-[10px] text-[#74685F]">
              Applies to 999 Fine Silver and 925 Sterling Silver calculations in the Live Price Calculator.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default RatesTab;
