import React, { useState, useEffect } from 'react';
import { 
  Search, 
  TrendingUp, 
  AlertCircle, 
  RefreshCw, 
  Sparkles,
  ArrowUpRight 
} from 'lucide-react';

import { API_BASE } from '../../config/api';

const SearchAnalyticsTab = ({ token }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('30d');

  const fetchSearchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/analytics/search?dateFilter=${dateFilter}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err) {
      console.warn('Error loading search analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSearchStats();
  }, [dateFilter]);

  return (
    <div className="space-y-8 text-left">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#DDD4C0] gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Website Search Analytics & Customer Demand
          </h2>
          <p className="text-xs text-[#74685F] font-light">
            Understand exactly what jewellery styles, weights, and items your visitors are searching for in real-time.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-[#DDD4C0]">
          {[
            { id: 'today', label: 'Today' },
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: '90d', label: '90 Days' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setDateFilter(item.id)}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-all ${
                dateFilter === item.id
                  ? 'bg-[#1A3025] text-[#E8DFC8]'
                  : 'text-[#74685F] hover:text-[#2D211C]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Most Popular Keywords Ranking (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-[#DDD4C0] shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F0E7D6]">
            <div>
              <h3 className="font-serif text-lg text-[#2D211C] font-normal">
                Top Searched Keywords Ranking
              </h3>
              <p className="text-xs text-[#74685F] font-light">
                Highest frequency customer queries
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#C49338]">
              {data?.totalSearches || 0} Total Searches
            </span>
          </div>

          {loading ? (
            <div className="py-20 text-center text-xs text-[#8C7E72]">Loading search data...</div>
          ) : !data?.topKeywords || data.topKeywords.length === 0 ? (
            <div className="py-20 text-center text-xs text-[#8C7E72]">
              No search logs recorded yet in this date range.
            </div>
          ) : (
            <div className="divide-y divide-[#F0E7D6]">
              {data.topKeywords.map((k, idx) => (
                <div key={k._id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-5 font-mono font-bold text-[#C49338]">#{idx + 1}</span>
                    <div>
                      <span className="font-semibold text-[#2D211C] capitalize">{k._id}</span>
                      <span className="text-[10px] text-[#8C7E72] block">
                        Last searched: {new Date(k.lastSearched).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-[#1A3025] font-mono">{k.count} times</span>
                    <span className="text-[10px] text-[#8C7E72] block">
                      Avg Results: {Math.round(k.avgResults || 0)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Searches With Zero Results (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#DDD4C0] shadow-xs space-y-4">
          <div className="pb-3 border-b border-[#F0E7D6]">
            <h3 className="font-serif text-lg text-[#2D211C] font-normal text-amber-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>Zero-Result Searches</span>
            </h3>
            <p className="text-xs text-[#74685F] font-light">
              Items customers wanted but could not find. Great for stocking opportunities!
            </p>
          </div>

          {loading ? (
            <div className="py-20 text-center text-xs text-[#8C7E72]">Loading...</div>
          ) : !data?.zeroResultSearches || data.zeroResultSearches.length === 0 ? (
            <div className="py-20 text-center text-xs text-emerald-800">
              No zero-result searches in this range.
            </div>
          ) : (
            <div className="space-y-3">
              {data.zeroResultSearches.map((z) => (
                <div
                  key={z._id}
                  className="p-3 bg-[#FAF7F0] rounded-xl border border-[#DDD4C0] flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-[#2D211C] capitalize">"{z._id}"</span>
                  <span className="font-mono text-xs text-amber-800 font-bold bg-amber-100 px-2 py-0.5 rounded">
                    {z.count} missed searches
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default SearchAnalyticsTab;
