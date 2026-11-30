import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Eye, 
  ShoppingBag, 
  MessageSquare, 
  TrendingUp, 
  Smartphone, 
  Monitor, 
  Calendar, 
  Clock, 
  ArrowUpRight,
  PhoneCall,
  Search,
  Sparkles,
  Package,
  Flame,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Filter
} from 'lucide-react';
import { formatINR } from '../../utils/priceCalculator';
import { API_BASE } from '../../config/api';

const DashboardTab = ({ token, onNavigateTab }) => {
  const [dateFilter, setDateFilter] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sub-tab: 'views' (Konse product ko kitni baar dekha) vs 'visitors' (Kis kis ne visit kiya)
  const [activeSection, setActiveSection] = useState('views');
  const [productSearch, setProductSearch] = useState('');
  const [productMetalFilter, setProductMetalFilter] = useState('all');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/analytics/dashboard?dateFilter=${dateFilter}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err) {
      console.warn('Failed to load dashboard analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [dateFilter]);

  const metrics = data?.metrics || {};
  const products = metrics?.products || {};
  const allProducts = data?.allProductViews || data?.topProducts || [];
  const recentVisitors = data?.recentVisitors || [];

  // Filtered products for "Konse product ko kitni baar dekha"
  const filteredProducts = allProducts.filter((p) => {
    if (productMetalFilter !== 'all' && p.metal?.toLowerCase() !== productMetalFilter.toLowerCase()) {
      return false;
    }
    if (productSearch.trim()) {
      const q = productSearch.toLowerCase();
      const matchName = p.name?.toLowerCase().includes(q);
      const matchSku = p.sku?.toLowerCase().includes(q);
      const matchCat = p.category?.toLowerCase().includes(q);
      return matchName || matchSku || matchCat;
    }
    return true;
  });

  return (
    <div className="space-y-6 text-left">
      
      {/* 1. Header with Clean Title & Date Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C49338] uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Store Overview & Visitor Insights</span>
          </div>
          <h2 className="font-serif text-2xl text-[#2D211C] font-normal">
            Website Traffic & Product Popularity
          </h2>
          <p className="text-xs text-[#74685F] mt-0.5">
            Real-time website traffic, visitor sessions, and jewellery popularity
          </p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex items-center gap-1.5 bg-[#FAF7F0] p-1 rounded-xl border border-[#DDD4C0]">
          {[
            { id: 'today', label: 'Today' },
            { id: '7d', label: 'Last 7 Days' },
            { id: '30d', label: 'Last 30 Days' },
            { id: '90d', label: 'Last 90 Days' },
          ].map((btn) => (
            <button
              key={btn.id}
              onClick={() => setDateFilter(btn.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                dateFilter === btn.id
                  ? 'bg-[#193C32] text-white shadow-xs'
                  : 'text-[#74685F] hover:text-[#2D211C]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Key Metrics Cards (4 Clear Numbers) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Visitors */}
        <div className="bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#FAF7F0] border border-[#DDD4C0] flex items-center justify-center text-[#193C32]">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-[#74685F] font-semibold uppercase block">
              Website Visitors
            </span>
            <div className="font-serif text-2xl font-bold text-[#2D211C]">
              {loading ? '...' : (metrics.uniqueVisitors || 0)}
            </div>
            <span className="text-[10px] text-[#8C7E72]">
              {metrics.totalVisitors || 0} Total Sessions
            </span>
          </div>
        </div>

        {/* Page Views */}
        <div className="bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#FAF7F0] border border-[#DDD4C0] flex items-center justify-center text-[#C49338]">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-[#74685F] font-semibold uppercase block">
              Total Page Views
            </span>
            <div className="font-serif text-2xl font-bold text-[#2D211C]">
              {loading ? '...' : (metrics.totalPageViews || 0)}
            </div>
            <span className="text-[10px] text-[#8C7E72]">
              Website pages opened
            </span>
          </div>
        </div>

        {/* WhatsApp Clicks */}
        <div className="bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
            <PhoneCall className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-emerald-800 font-semibold uppercase block">
              WhatsApp Inquiries
            </span>
            <div className="font-serif text-2xl font-bold text-emerald-900">
              {loading ? '...' : (metrics.totalWhatsAppClicks || 0)}
            </div>
            <span className="text-[10px] text-emerald-700">
              Direct chat clicks
            </span>
          </div>
        </div>

        {/* Total Jewellery Items */}
        <div className="bg-white p-5 rounded-2xl border border-[#DDD4C0] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#FAF7F0] border border-[#DDD4C0] flex items-center justify-center text-[#9B7326]">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] text-[#74685F] font-semibold uppercase block">
              Total Jewellery Items
            </span>
            <div className="font-serif text-2xl font-bold text-[#2D211C]">
              {loading ? '...' : (products.total || 0)}
            </div>
            <button
              onClick={() => onNavigateTab('products')}
              className="text-[10px] text-[#C49338] hover:underline font-semibold flex items-center gap-0.5"
            >
              <span>+ Add / Manage Items</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Section Selector Bar: Product Views vs Visitor Logs */}
      <div className="bg-white rounded-2xl border border-[#DDD4C0] shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center justify-between border-b border-[#DDD4C0] px-5 py-3 bg-[#FAF7F0]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSection('views')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                activeSection === 'views'
                  ? 'bg-[#193C32] text-white shadow-xs'
                  : 'bg-white text-[#5A4F46] border border-[#DDD4C0] hover:bg-[#F5EFE0]'
              }`}
            >
              <Flame className="w-4 h-4 text-[#C49338]" />
              <span>Product Views Tracker</span>
              <span className="bg-[#FAF7F0]/30 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                {allProducts.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection('visitors')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                activeSection === 'visitors'
                  ? 'bg-[#193C32] text-white shadow-xs'
                  : 'bg-white text-[#5A4F46] border border-[#DDD4C0] hover:bg-[#F5EFE0]'
              }`}
            >
              <Users className="w-4 h-4 text-[#193C32]" />
              <span>Live Visitor Activity Log</span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded-full">
                {recentVisitors.length} Live
              </span>
            </button>
          </div>

          <span className="text-[11px] text-[#8C7E72] hidden md:inline">
            Real-time Database Analytics
          </span>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            SECTION A: KONSE PRODUCT KO KITNI BAAR DEKHA (Product Views)
        ───────────────────────────────────────────────────────────── */}
        {activeSection === 'views' && (
          <div className="p-5 space-y-4">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-[#74685F] font-medium flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" />
                  Filter Metal:
                </span>
                <div className="flex items-center gap-1 bg-[#FAF7F0] p-1 rounded-xl border border-[#DDD4C0]">
                  {[
                    { id: 'all', label: 'All Items' },
                    { id: 'gold', label: 'Gold Only' },
                    { id: 'silver', label: 'Silver Only' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setProductMetalFilter(m.id)}
                      className={`px-3 py-1 text-xs rounded-lg cursor-pointer ${
                        productMetalFilter === m.id
                          ? 'bg-white text-[#2D211C] font-semibold shadow-xs'
                          : 'text-[#74685F] hover:text-[#2D211C]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Box */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#8C7E72] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search jewellery by name or SKU..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF7F0] border border-[#DDD4C0] rounded-xl focus:outline-none focus:border-[#C49338]"
                />
              </div>
            </div>

            {/* Product Views Ranking Table */}
            {filteredProducts.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8C7E72] bg-[#FAF7F0] rounded-xl border border-[#DDD4C0]">
                No jewellery pieces match your search criteria.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#DDD4C0]">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#FAF7F0] text-[#74685F] uppercase text-[10px] tracking-wider border-b border-[#DDD4C0]">
                    <tr>
                      <th className="py-3 px-4">Rank / Photo</th>
                      <th className="py-3 px-4">Jewellery Name</th>
                      <th className="py-3 px-4">Metal & Purity</th>
                      <th className="py-3 px-4">Weight</th>
                      <th className="py-3 px-4">Price</th>
                      <th className="py-3 px-4">Stock</th>
                      <th className="py-3 px-4 text-right">Total Views</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E7D6]">
                    {filteredProducts.map((p, idx) => (
                      <tr key={p._id || p.sku} className="hover:bg-[#FAF7F0]/60 transition-colors">
                        {/* Rank & Image */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <span className={`w-5 text-center font-mono font-bold ${
                              idx === 0 ? 'text-amber-600 text-sm' : idx < 3 ? 'text-[#C49338]' : 'text-[#8C7E72]'
                            }`}>
                              #{idx + 1}
                            </span>
                            {p.thumbnailImage || p.images?.[0] ? (
                              <img
                                src={p.thumbnailImage || p.images[0]}
                                alt={p.name}
                                className="w-11 h-11 object-cover rounded-lg border border-[#DDD4C0] bg-white"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-lg bg-[#FAF7F0] border border-[#DDD4C0] flex items-center justify-center text-[10px] text-[#8C7E72]">
                                TJ
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Name & SKU */}
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#2D211C] text-sm leading-snug">{p.name}</p>
                          <p className="text-[11px] text-[#8C7E72] font-mono mt-0.5">{p.sku}</p>
                        </td>

                        {/* Metal & Purity */}
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            p.metal === 'Gold'
                              ? 'bg-amber-50 text-amber-900 border border-amber-200'
                              : 'bg-slate-100 text-slate-800 border border-slate-200'
                          }`}>
                            <span>{p.metal === 'Gold' ? '🟡' : '⚪'}</span>
                            <span>{p.purity || (p.metal === 'Gold' ? '22K' : '925')} {p.metal}</span>
                          </span>
                        </td>

                        {/* Weight */}
                        <td className="py-3 px-4 font-mono text-[#5A4F46]">
                          {p.weight ? `${p.weight} g` : '—'}
                        </td>

                        {/* Estimated Price */}
                        <td className="py-3 px-4 font-medium text-[#2D211C]">
                          {p.estimatedPrice || p.fixedPrice ? formatINR(p.estimatedPrice || p.fixedPrice) : 'On Request'}
                        </td>

                        {/* Stock */}
                        <td className="py-3 px-4">
                          {p.inStock !== false ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>In Stock</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Out of Stock</span>
                            </span>
                          )}
                        </td>

                        {/* Total Views Badge */}
                        <td className="py-3 px-4 text-right">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-mono font-bold text-xs">
                            <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                            <span>{p.viewsCount || 0}</span>
                            <span className="font-normal text-[10px] text-amber-700">views</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────
            SECTION B: KIS KIS NE VISIT KIYA (Live Visitor Log)
        ───────────────────────────────────────────────────────────── */}
        {activeSection === 'visitors' && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-serif text-base text-[#2D211C] font-normal">
                  Live Customer Visits & Activity Feed
                </h4>
                <p className="text-xs text-[#74685F]">
                  Detailed history of visitor sessions, devices used, and viewed jewellery
                </p>
              </div>
              <span className="text-[11px] text-[#8C7E72] bg-[#FAF7F0] px-2.5 py-1 rounded-lg border border-[#DDD4C0]">
                Last 50 Events Logged
              </span>
            </div>

            {recentVisitors.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8C7E72] bg-[#FAF7F0] rounded-xl border border-[#DDD4C0]">
                No visitor activity recorded in this time range. Visits to the store will automatically log here.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#DDD4C0]">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#FAF7F0] text-[#74685F] uppercase text-[10px] tracking-wider border-b border-[#DDD4C0]">
                    <tr>
                      <th className="py-3 px-4">Date & Time</th>
                      <th className="py-3 px-4">Action Type</th>
                      <th className="py-3 px-4">Visited Page / Product</th>
                      <th className="py-3 px-4">Device</th>
                      <th className="py-3 px-4">Visitor Session ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E7D6]">
                    {recentVisitors.map((v) => {
                      const dateObj = new Date(v.timestamp);
                      const isProduct = v.type === 'product_view';
                      const isWhatsApp = v.type === 'whatsapp_click';

                      return (
                        <tr key={v._id} className="hover:bg-[#FAF7F0]/60 transition-colors">
                          {/* Date & Time */}
                          <td className="py-3 px-4 whitespace-nowrap text-[#5A4F46]">
                            <div className="flex items-center gap-1.5 font-mono text-[11px]">
                              <Clock className="w-3.5 h-3.5 text-[#C49338]" />
                              <span>{dateObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                              <span className="text-[#8C7E72]">·</span>
                              <span>{dateObj.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                            </div>
                          </td>

                          {/* Action Type */}
                          <td className="py-3 px-4">
                            {isWhatsApp ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                                <PhoneCall className="w-3 h-3" />
                                <span>WhatsApp Enquiry</span>
                              </span>
                            ) : isProduct ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-medium">
                                <Flame className="w-3 h-3 text-amber-600" />
                                <span>Product Viewed</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px]">
                                <Eye className="w-3 h-3" />
                                <span>Page Opened</span>
                              </span>
                            )}
                          </td>

                          {/* Visited Page / Product */}
                          <td className="py-3 px-4">
                            {v.productName ? (
                              <span className="font-semibold text-[#2D211C]">
                                {v.productName}
                              </span>
                            ) : (
                              <span className="font-mono text-[#74685F]">
                                {v.path === '/' ? '🏠 Homepage' : v.path}
                              </span>
                            )}
                          </td>

                          {/* Device */}
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-[#5A4F46]">
                              {v.deviceType === 'mobile' ? (
                                <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Monitor className="w-3.5 h-3.5 text-blue-600" />
                              )}
                              <span className="capitalize">{v.deviceType || 'Desktop'}</span>
                            </span>
                          </td>

                          {/* Visitor ID */}
                          <td className="py-3 px-4 font-mono text-[11px] text-[#8C7E72] truncate max-w-[150px]">
                            {v.visitorId || 'Anonymous'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
};

export default DashboardTab;
