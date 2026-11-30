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
  const [maxPrice, setMaxPrice] = useState(700000);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync with URL params if category changes
  useEffect(() => {
    const cat = searchParams.get('category');
    setSelectedCategory(cat || 'All');
    const search = searchParams.get('search');
    setSearchQuery(search || '');
  }, [searchParams]);

  const allGold = useMemo(() => getGoldProducts(), []);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return allGold
      .filter((p) => {
        // Category filter
        if (selectedCategory !== 'All' && p.category !== selectedCategory) {
          return false;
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
        // Price limit
        if (p.price > maxPrice) {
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
    setMaxPrice(700000);
    setSearchParams({});
  };

  return (
    <div className="bg-[#FAF7F2] text-[#2A2420] min-h-screen pb-24">
      {/* Page Header Editorial Campaign Banner */}
      <div className="relative py-16 sm:py-20 bg-[#F5ECE0] border-b border-[#E8DEC8] text-center">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 text-[#B39768] text-xs font-semibold tracking-widest uppercase mb-3 px-3.5 py-1 bg-white/70 border border-[#DDD4C0] rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-[#B8860B]" />
            <span>22K (916) & 18K BIS HALLMARKED</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl text-[#1E1A16] font-normal mb-4">
            The Gold <span className="italic font-light">Collection</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#6E6558] font-light leading-relaxed">
            Imperial bridal sets, hand-carved nakshi chokers, solid gold kadas, and daily diamond rings. Every piece authenticated with government BIS hallmarking.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-8">
        {/* Controls Bar (Search, Mobile Filter Toggle, Sorting) */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 pb-4 border-b border-white/10">
          {/* Search Box */}
          <div className="w-full md:w-80 relative">
            <Search className="w-4 h-4 text-[#A7A7A7] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search gold items or product ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#151515] text-sm text-[#F5F1E8] pl-10 pr-4 py-2.5 rounded-xl border border-white/10 focus:border-[#D4AF6E] focus:outline-none"
            />
          </div>

          {/* Right Actions */}
          <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3">
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-[#151515] border border-[#D4AF6E]/30 rounded-xl text-xs font-semibold uppercase tracking-wider text-[#D4AF6E]"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#A7A7A7] hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-[#151515] text-xs font-medium text-[#F5F1E8] border border-white/10 px-3.5 py-2.5 rounded-xl focus:border-[#D4AF6E] focus:outline-none cursor-pointer"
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
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block lg:col-span-3 bg-[#151515] p-6 rounded-2xl border border-[#D4AF6E]/20 space-y-6 sticky top-28">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-[#D4AF6E] text-xs font-bold uppercase tracking-wider">
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters</span>
              </div>
              <button
                onClick={resetFilters}
                className="text-[11px] text-[#A7A7A7] hover:text-[#D4AF6E] transition-colors"
              >
                Reset All
              </button>
            </div>

            {/* Category Filter */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] mb-3">
                Jewellery Category
              </h4>
              <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                    selectedCategory === 'All'
                      ? 'bg-[#D4AF6E] text-[#0B0B0B] font-semibold'
                      : 'text-[#A7A7A7] hover:bg-white/5 hover:text-[#F5F1E8]'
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
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                      selectedCategory === cat.name
                        ? 'bg-[#D4AF6E] text-[#0B0B0B] font-semibold'
                        : 'text-[#A7A7A7] hover:bg-white/5 hover:text-[#F5F1E8]'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Purity Filter */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] mb-3">
                Gold Purity
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {['All', '24K', '22K', '18K'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setSelectedPurity(p)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                      selectedPurity === p
                        ? 'bg-[#252219] border-[#D4AF6E] text-[#D4AF6E]'
                        : 'bg-[#1C1C1C] border-white/5 text-[#A7A7A7] hover:border-[#D4AF6E]/30'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Occasion Filter */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] mb-3">
                Occasion
              </h4>
              <div className="space-y-1">
                {['All', 'Bridal', 'Festive', 'Everyday Luxury', 'Pooja & Spiritual'].map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setSelectedOccasion(occ)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      selectedOccasion === occ
                        ? 'bg-[#252219] text-[#D4AF6E] font-medium'
                        : 'text-[#A7A7A7] hover:bg-white/5 hover:text-[#F5F1E8]'
                    }`}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Limit Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#F5F1E8] mb-2">
                <span>Max Price</span>
                <span className="font-mono text-[#D4AF6E]">₹{(maxPrice / 1000).toFixed(0)}k</span>
              </div>
              <input
                type="range"
                min="50000"
                max="700000"
                step="25000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 bg-[#252525] rounded-lg appearance-none cursor-pointer accent-[#D4AF6E]"
              />
            </div>

            {/* New Arrivals Toggle */}
            <div className="pt-2 border-t border-white/10">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-[#F5F1E8]">
                <input
                  type="checkbox"
                  checked={onlyNewArrivals}
                  onChange={(e) => setOnlyNewArrivals(e.target.checked)}
                  className="rounded border-white/20 bg-[#1C1C1C] text-[#D4AF6E] focus:ring-0"
                />
                <span>Only New Arrivals</span>
              </label>
            </div>
          </div>

          {/* Products Grid Column */}
          <div className="lg:col-span-9">
            {/* Active Filters Pill Bar */}
            <div className="flex flex-wrap items-center gap-2 mb-6 text-xs">
              <span className="text-[#A7A7A7]">Showing {filteredProducts.length} gold creations</span>
              {selectedCategory !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-[#1C180E] border border-[#D4AF6E]/40 text-[#D4AF6E] px-2.5 py-1 rounded-full">
                  Category: {selectedCategory}
                  <button onClick={() => setSelectedCategory('All')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedPurity !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-[#1C180E] border border-[#D4AF6E]/40 text-[#D4AF6E] px-2.5 py-1 rounded-full">
                  Purity: {selectedPurity}
                  <button onClick={() => setSelectedPurity('All')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedOccasion !== 'All' && (
                <span className="inline-flex items-center gap-1 bg-[#1C180E] border border-[#D4AF6E]/40 text-[#D4AF6E] px-2.5 py-1 rounded-full">
                  Occasion: {selectedOccasion}
                  <button onClick={() => setSelectedOccasion('All')}><X className="w-3 h-3" /></button>
                </span>
              )}
            </div>

            {/* Product Cards */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-[#151515] p-12 rounded-2xl border border-white/10 text-center">
                <Sparkles className="w-10 h-10 text-[#D4AF6E] mx-auto mb-3 opacity-60" />
                <h3 className="font-serif text-2xl text-[#F5F1E8] mb-2">No Matching Gold Designs Found</h3>
                <p className="text-sm text-[#A7A7A7] max-w-md mx-auto mb-6">
                  Try adjusting your filters or price limit to explore our wider collection of hallmarked jewellery.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-6 py-2.5 rounded-xl bg-[#D4AF6E] text-[#0B0B0B] font-semibold text-xs tracking-wider uppercase"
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
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end animate-fade-in lg:hidden">
          <div className="w-full max-w-xs bg-[#151515] h-full p-6 overflow-y-auto space-y-6 border-l border-[#D4AF6E]/30">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="font-serif text-lg text-[#F5F1E8]">Filter Gold Collection</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="text-[#A7A7A7]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-xs font-bold uppercase text-[#D4AF6E] mb-2">Categories</h4>
              <div className="space-y-1">
                <button
                  onClick={() => { setSelectedCategory('All'); setMobileFilterOpen(false); }}
                  className={`w-full text-left py-1 text-xs ${selectedCategory === 'All' ? 'text-[#D4AF6E] font-bold' : 'text-[#A7A7A7]'}`}
                >
                  All Categories
                </button>
                {GOLD_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => { setSelectedCategory(cat.name); setMobileFilterOpen(false); }}
                    className={`w-full text-left py-1 text-xs truncate ${selectedCategory === cat.name ? 'text-[#D4AF6E] font-bold' : 'text-[#A7A7A7]'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-white/10 flex gap-2">
              <button
                onClick={resetFilters}
                className="w-1/2 py-2.5 rounded-lg bg-[#222] text-xs font-medium text-[#A7A7A7]"
              >
                Reset
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-1/2 py-2.5 rounded-lg bg-[#D4AF6E] text-xs font-semibold text-[#0B0B0B]"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoldCollection;
