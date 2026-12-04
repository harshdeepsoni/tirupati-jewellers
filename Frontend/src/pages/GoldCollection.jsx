import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Filter, 
  X, 
  SlidersHorizontal, 
  Search, 
  Sparkles, 
  ShieldCheck, 
  ChevronDown 
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getGoldProducts } from '../data/products';
import { GOLD_CATEGORIES } from '../data/categories';
import { API_BASE } from '../config/api';

const GoldCollection = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedPurity, setSelectedPurity] = useState('All');
  const [selectedOccasion, setSelectedOccasion] = useState('All');
  const [sortBy, setSortBy] = useState('latest');
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [onlyNewArrivals, setOnlyNewArrivals] = useState(false);
  const [maxPrice, setMaxPrice] = useState(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync with URL params if category changes
  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All');
    const search = searchParams.get('search');
    setSearchQuery(search || '');
  }, [searchParams]);

  const [dbGold, setDbGold] = useState([]);

  // Fetch published products dynamically from backend
  useEffect(() => {
    fetch(`${API_BASE}/products?metal=Gold`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data && data.products && data.products.length > 0) {
          const mapped = data.products.map((p) => ({
            id: p.sku || p._id,
            name: p.name,
            category: p.category,
            categorySlug: p.subcategory || p.category,
            metal: p.metal,
            purity: p.purity,
            purityDescription: p.purityDescription || `${p.purity} Hallmarked Gold`,
            weight: p.weight,
            price: p.fixedPrice || p.estimatedPrice || p.calculatedPrice || 0,
            makingCharges: `${p.makingChargePercent || 12}%`,
            occasion: p.occasion || 'Traditional',
            isNewArrival: !!p.isNewArrival,
            isBestSeller: !!p.isBestSeller,
            isFeatured: !!p.isFeatured,
            inStock: p.inStock,
            images: p.images && p.images.length > 0 ? p.images : p.thumbnailImage ? [p.thumbnailImage] : [],
            description: p.description,
          }));
          setDbGold(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const allGold = useMemo(() => {
    return dbGold.length > 0 ? dbGold : getGoldProducts();
  }, [dbGold]);

  const priceCeiling = useMemo(() => {
    const highest = allGold.reduce((max, p) => Math.max(max, Number(p.price) || 0), 700000);
    return Math.ceil(highest / 50000) * 50000;
  }, [allGold]);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return allGold
      .filter((p) => {
        // Category filter
        if (selectedCategory !== 'All') {
          const catLower = selectedCategory.toLowerCase();
          const pCatLower = p.category.toLowerCase();
          const pSlugLower = (p.categorySlug || '').toLowerCase();
          const matches =
            p.category === selectedCategory ||
            pCatLower === catLower ||
            pCatLower.includes(catLower) ||
            pSlugLower.includes(catLower) ||
            catLower.includes(pSlugLower);
          if (!matches) {
            return false;
          }
        }
        // Purity filter
        if (selectedPurity !== 'All' && p.purity !== selectedPurity) {
          return false;
        }
        // Occasion filter
        if (selectedOccasion !== 'All' && p.occasion !== selectedOccasion) {
          return false;
        }
        // New arrivals only
        if (onlyNewArrivals && !p.isNewArrival) {
          return false;
        }
        // Price limit (only filter when user explicitly adjusts the slider below ceiling)
        if (maxPrice !== null && p.price > maxPrice) {
          return false;
        }
        // Text Search
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchId = p.id.toLowerCase().includes(q);
          const matchCat = p.category.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          if (!matchName && !matchId && !matchCat && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'weight-desc') return b.weight - a.weight;
        return 0; // latest/default
      });
  }, [allGold, selectedCategory, selectedPurity, selectedOccasion, onlyNewArrivals, maxPrice, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedPurity('All');
    setSelectedOccasion('All');
    setSortBy('latest');
    setSearchQuery('');
    setOnlyNewArrivals(false);
    setMaxPrice(null);
    setSearchParams({});
  };

  return (
    <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen pb-24">
      {/* Page Header Editorial Campaign Banner - Compact & Clean */}
      <div className="relative py-8 sm:py-10 bg-[#F0E7D6] border-b border-[#EEE2C9] text-center">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-1.5 text-[#C49338] text-[10px] font-semibold tracking-widest uppercase mb-2 px-3 py-0.5 bg-white/70 border border-[#DDD4C0]">
            <Sparkles className="w-3 h-3 text-[#C49338]" />
            <span>22K (916) & 18K BIS HALLMARKED</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#2D211C] font-normal mb-2 tracking-tight">
            The Gold <span className="italic font-light">Collection</span>
          </h1>

          <p className="max-w-xl mx-auto text-xs sm:text-sm text-[#74685F] font-light leading-relaxed">
            Imperial bridal sets, hand-carved nakshi chokers, solid gold kadas, and daily diamond rings. Every piece authenticated with government BIS hallmarking.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-6">
        {/* Controls Bar (Search, Mobile Filter Toggle, Sorting) */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 pb-4 border-b border-[#EEE2C9]">
          {/* Search Box */}
          <div className="w-full md:w-80 relative">
            <Search className="w-4 h-4 text-[#74685F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search gold items or product ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F0E7D6] text-sm text-[#2D211C] pl-10 pr-4 py-2.5 border border-[#EEE2C9] focus:border-[#C49338] focus:outline-none"
            />
          </div>

          {/* Right Actions */}
          <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3">
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-[#F0E7D6] border border-[#EEE2C9] text-xs font-semibold uppercase tracking-wider text-[#2D211C]"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#74685F] hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-[#F0E7D6] text-xs font-medium text-[#2D211C] border border-[#EEE2C9] px-3.5 py-2.5 focus:border-[#C49338] focus:outline-none cursor-pointer"
              >
                <option value="latest">Latest Designs</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="weight-desc">Weight: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Layout Grid (Sidebar Filters + Products Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Filter Sidebar - Independently Scrollable & Sticky */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 self-start max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain bg-[#F0E7D6] p-6 border border-[#EEE2C9] space-y-6 [scrollbar-width:thin] [scrollbar-color:#C49338_#F0E7D6]">
            <div className="flex items-center justify-between pb-3 border-b border-[#EEE2C9]">
              <div className="flex items-center gap-2 text-[#2D211C] text-xs font-bold uppercase tracking-wider">
                <SlidersHorizontal className="w-4 h-4 text-[#C49338]" />
                <span>Filters</span>
              </div>
              <button
                onClick={resetFilters}
                className="text-[11px] text-[#74685F] hover:text-[#C49338] transition-colors cursor-pointer"
              >
                Reset All
              </button>
            </div>

            {/* Category Filter */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#2D211C] mb-3">
                Jewellery Category
              </h4>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`w-full text-left px-3 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                    selectedCategory === 'All'
                      ? 'bg-[#193C32] text-white font-medium'
                      : 'text-[#74685F] hover:bg-white hover:text-[#2D211C]'
                  }`}
                >
                  <span>All Categories</span>
                  <span>({allGold.length})</span>
                </button>
                {GOLD_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`w-full text-left px-3 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      selectedCategory === cat.name
                        ? 'bg-[#193C32] text-white font-medium'
                        : 'text-[#74685F] hover:bg-white hover:text-[#2D211C]'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Purity Filter */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#2D211C] mb-3">
                Gold Purity
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {['All', '24K', '22K', '18K'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSelectedPurity(p)}
                    className={`py-2 px-3 text-xs font-medium border transition-colors ${
                      selectedPurity === p
                        ? 'bg-[#193C32] border-[#193C32] text-white'
                        : 'bg-white border-[#EEE2C9] text-[#74685F] hover:border-[#C49338]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Occasion Filter */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#2D211C] mb-3">
                Occasion
              </h4>
              <div className="space-y-1">
                {['All', 'Bridal', 'Festive', 'Everyday Luxury', 'Pooja & Spiritual'].map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setSelectedOccasion(occ)}
                    className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${
                      selectedOccasion === occ
                        ? 'bg-[#193C32] text-white font-medium'
                        : 'text-[#74685F] hover:bg-white hover:text-[#2D211C]'
                    }`}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Limit Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2D211C] mb-2">
                <span>Max Price</span>
                <span className="font-mono text-[#2D211C]">
                  {maxPrice === null || maxPrice >= priceCeiling ? 'All Prices' : `₹${(maxPrice / 1000).toFixed(0)}k`}
                </span>
              </div>
              <input
                type="range"
                min="50000"
                max={priceCeiling}
                step="25000"
                value={maxPrice !== null ? Math.min(maxPrice, priceCeiling) : priceCeiling}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMaxPrice(val >= priceCeiling ? null : val);
                }}
                className="w-full h-1.5 bg-[#EEE2C9] appearance-none cursor-pointer accent-[#193C32]"
              />
            </div>

            {/* New Arrivals Toggle */}
            <div className="pt-2 border-t border-[#EEE2C9]">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-[#2D211C]">
                <input
                  type="checkbox"
                  checked={onlyNewArrivals}
                  onChange={(e) => setOnlyNewArrivals(e.target.checked)}
                  className="border-[#EEE2C9] text-[#193C32] focus:ring-0"
                />
                <span>Only New Arrivals</span>
              </label>
            </div>
          </aside>

          {/* Products Grid Column */}
          <div className="lg:col-span-9">
            {/* Active Filters Pill Bar */}
            <div className="flex flex-wrap items-center gap-2 mb-6 text-xs">
              <span className="text-[#74685F]">Showing {filteredProducts.length} gold creations</span>
              {selectedCategory !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-[#F0E7D6] border border-[#EEE2C9] text-[#2D211C] px-2.5 py-1">
                  Category: {selectedCategory}
                  <button onClick={() => setSelectedCategory('All')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedPurity !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-[#F0E7D6] border border-[#EEE2C9] text-[#2D211C] px-2.5 py-1">
                  Purity: {selectedPurity}
                  <button onClick={() => setSelectedPurity('All')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedOccasion !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-[#F0E7D6] border border-[#EEE2C9] text-[#2D211C] px-2.5 py-1">
                  Occasion: {selectedOccasion}
                  <button onClick={() => setSelectedOccasion('All')}><X className="w-3 h-3" /></button>
                </span>
              )}
            </div>

            {/* Product Cards */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5 sm:gap-7">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-[#F0E7D6] p-12 border border-[#EEE2C9] text-center">
                <Sparkles className="w-10 h-10 text-[#C49338] mx-auto mb-3 opacity-60" />
                <h3 className="font-serif text-2xl text-[#2D211C] mb-2">No Matching Gold Designs Found</h3>
                <p className="text-sm text-[#74685F] max-w-md mx-auto mb-6">
                  Try adjusting your filters or price limit to explore our wider collection of hallmarked jewellery.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-6 py-2.5 bg-[#193C32] text-white font-medium text-xs tracking-wider uppercase"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Slide-over Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex justify-end animate-fade-in lg:hidden">
          <div className="w-full max-w-xs bg-[#FAF7F0] h-full p-6 overflow-y-auto space-y-6 border-l border-[#EEE2C9]">
            <div className="flex items-center justify-between pb-4 border-b border-[#EEE2C9]">
              <h3 className="font-serif text-lg text-[#2D211C]">Filter Gold Collection</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="text-[#74685F] hover:text-[#2D211C]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-xs font-bold uppercase text-[#2D211C] mb-2">Categories</h4>
              <div className="space-y-1">
                <button
                  onClick={() => { setSelectedCategory('All'); setMobileFilterOpen(false); }}
                  className={`w-full text-left py-1.5 px-2 text-xs rounded ${selectedCategory === 'All' ? 'bg-[#193C32] text-white font-semibold' : 'text-[#74685F] hover:text-[#2D211C]'}`}
                >
                  All Categories
                </button>
                {GOLD_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => { setSelectedCategory(cat.name); setMobileFilterOpen(false); }}
                    className={`w-full text-left py-1.5 px-2 text-xs truncate rounded ${selectedCategory === cat.name ? 'bg-[#193C32] text-white font-semibold' : 'text-[#74685F] hover:text-[#2D211C]'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-[#EEE2C9] flex gap-2">
              <button
                onClick={resetFilters}
                className="w-1/2 py-2.5 rounded-lg bg-[#F0E7D6] text-xs font-medium text-[#2D211C] border border-[#EEE2C9]"
              >
                Reset
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-1/2 py-2.5 rounded-lg bg-[#193C32] text-xs font-semibold text-white"
              >
                Show Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoldCollection;
