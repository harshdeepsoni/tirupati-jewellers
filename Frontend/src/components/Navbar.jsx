import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  X,
  Search as SearchIcon,
  ChevronDown,
  ChevronRight,
  Sparkles,
  ArrowRight,
  ShoppingBag,
  Truck,
  Award,
  ShieldCheck,
  User
} from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useShopCMS } from '../context/ShopCMSContext';
import { useAuth } from '../context/AuthContext';
import { PRODUCTS } from '../data/products';
import { formatINR } from '../utils/priceCalculator';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const megaMenuRef = useRef(null);
  const searchContainerRef = useRef(null);
  const { wishlistCount, cartCount, openCart } = useWishlist();
  const { theme, homepageConfig, liveRates, trackSearchQuery } = useShopCMS();
  const { user, isAuthenticated, isAdmin } = useAuth();

  // Close mega menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (megaMenuRef.current && !megaMenuRef.current.contains(e.target)) {
        setCategoriesOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const searchResults =
    searchQuery.trim() === ''
      ? []
      : PRODUCTS.filter((p) => {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.metal.toLowerCase().includes(q) ||
          p.purity.toLowerCase().includes(q)
        );
      }).slice(0, 6);

  // Left navbar item links
  const navLinks = [
    { name: 'Rings', path: '/gold?category=rings' },
    { name: 'Necklaces', path: '/gold?category=necklaces' },
    { name: 'Earrings', path: '/gold?category=earrings' },
    { name: 'Bangles', path: '/gold?category=bangles' },
    { name: 'Mangalsutra', path: '/gold?category=mangalsutra', desktopClass: 'hidden xl:inline-block' },
    { name: 'Bridal', path: '/gold?category=bridal', desktopClass: 'hidden 2xl:inline-block' },
    { name: 'Silver', path: '/silver' },
  ];

  const goldCategories = [
    { name: 'Rings', path: '/gold?category=rings' },
    { name: 'Necklaces & Chokers', path: '/gold?category=necklaces' },
    { name: 'Earrings & Jhumkas', path: '/gold?category=earrings' },
    { name: 'Bangles & Kadas', path: '/gold?category=bangles' },
    { name: 'Royal Bridal Sets', path: '/gold?category=bridal' },
    { name: 'Mangalsutras', path: '/gold?category=mangalsutra' },
    { name: 'Chains & Pendants', path: '/gold?category=chains' },
    { name: 'Gold Coins & Vedhnis', path: '/gold?category=coins' },
  ];

  const silverCategories = [
    { name: 'Silver Rings', path: '/silver?category=rings' },
    { name: 'Silver Necklaces & Hasli', path: '/silver?category=necklaces' },
    { name: 'Silver Earrings & Chandbalis', path: '/silver?category=earrings' },
    { name: 'Silver Bangles & Kadas', path: '/silver?category=bangles' },
    { name: 'Silver Payals & Anklets', path: '/silver?category=payal' },
    { name: 'Silver Pooja Articles', path: '/silver?category=pooja' },
    { name: 'Silver Idols & Coins', path: '/silver?category=idols' },
    { name: 'Silver Utensils & Glasses', path: '/silver?category=utensils' },
  ];

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────
          1. LUXURY LIVE BULLION BENCHMARK & ANNOUNCEMENT BAR
      ───────────────────────────────────────────────────────────── */}
      {homepageConfig?.announcementBar?.enabled !== false && (
        <div className="bg-gradient-to-r from-[#FAF5EC] via-[#EFE7D8] to-[#FAF5EC] border-b border-[#DDD3BE] text-[#2D211C] py-1.5 px-3 sm:px-6 text-[10.5px] sm:text-[12px] font-sans tracking-wide shadow-xs">
          <div className="max-w-[1720px] mx-auto flex flex-wrap items-center justify-between gap-2">

            {/* Live Gold & Silver Daily Bhav Ticker */}
            <div className="flex items-center gap-2.5 sm:gap-4 overflow-x-auto no-scrollbar whitespace-nowrap">
              <span className="inline-flex items-center gap-1 text-[#C49338] font-bold text-[9.5px] sm:text-[11px] uppercase tracking-wider bg-white/80 px-2 py-0.5 rounded-md border border-[#DDD3BE] shadow-2xs">
                <Sparkles className="w-3 h-3 text-[#C49338]" />
                <span>Today's Rates:</span>
              </span>

              {/* 24K Gold */}
              <span className="inline-flex items-center gap-1 text-[#2D211C]">
                <span className="text-[#C49338] font-bold">24K Gold:</span>
                <span className="font-semibold font-mono">{formatINR((liveRates?.gold?.['24K']?.ratePerGram || 7850) * 10)}</span>
                <span className="text-[10px] text-[#74685F] font-normal">/10g</span>
              </span>

              <span className="text-[#DDD3BE] font-bold">|</span>

              {/* 22K Hallmark Gold */}
              <span className="inline-flex items-center gap-1 text-[#2D211C]">
                <span className="text-[#193C32] font-bold">22K (916):</span>
                <span className="font-semibold font-mono">{formatINR((liveRates?.gold?.['22K']?.ratePerGram || 7250) * 10)}</span>
                <span className="text-[10px] text-[#74685F] font-normal">/10g</span>
              </span>

              <span className="text-[#DDD3BE] font-bold">|</span>

              {/* 999 Fine Silver */}
              <span className="inline-flex items-center gap-1 text-[#2D211C]">
                <span className="text-[#5A4F46] font-bold">Silver:</span>
                <span className="font-semibold font-mono">{formatINR((liveRates?.silver?.['999']?.ratePerGram || 94.5) * 10)}</span>
                <span className="text-[10px] text-[#74685F] font-normal">/10g</span>
                <span className="text-[#8C7E72] text-[10px] hidden sm:inline">({formatINR((liveRates?.silver?.['999']?.ratePerKg || 94500))}/kg)</span>
              </span>
            </div>

            {/* Right Side: Trust & Price Calculator Link */}
            <div className="hidden lg:flex items-center gap-4 text-[11px] text-[#74685F]">
              <span className="flex items-center gap-1 text-[#2D211C]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C49338]" />
                <span>100% BIS Hallmarked Purity</span>
              </span>
              <span className="text-[#DDD3BE]">|</span>
              <Link
                to="/price-calculator"
                className="text-[#C49338] hover:text-[#193C32] font-medium hover:underline flex items-center gap-1"
              >
                <span>Live Price Calculator</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. NAVIGATION BAR (Balanced Symmetrical Layout)
          Left: All Categories (dropdown) | Rings | Necklaces | Earrings | Bangles
          Center: TIRUPATI JEWELLERS (Official 3D Gold Logo with TJ Crown)
          Right: Search | Contact & Enquiry | Wishlist | Cart
      ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-[#FAF7F0] border-b border-[#EEE2C9]">
        <div className="w-full max-w-[1720px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10">
          <div className="h-[60px] sm:h-[72px] lg:h-[82px] grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3 lg:gap-4">

            {/* Mobile Left Quick Menu Pill (visible on mobile only) */}
            <div className="lg:hidden flex items-center justify-start min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F0E7D6] text-[#2D211C] border border-[#DDD4C0] text-[10.5px] font-medium hover:text-[#C49338]"
                aria-label="Open categories menu"
              >
                <Menu className="w-3.5 h-3.5 text-[#C49338]" />
                <span>Categories</span>
              </button>
            </div>

            {/* Left Nav (Desktop col 1 of symmetric 1fr_auto_1fr grid - evenly spaced, no gap before logo) */}
            <nav className="hidden lg:flex items-center justify-between gap-2 xl:gap-3 text-[12px] xl:text-[13px] font-sans text-[#2D211C] min-w-0 pr-2 xl:pr-4">

              {/* "All Categories" Dropdown Trigger */}
              <div className="relative" ref={megaMenuRef}>
                <button
                  type="button"
                  onClick={() => setCategoriesOpen(!categoriesOpen)}
                  onMouseEnter={() => setCategoriesOpen(true)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border transition-all cursor-pointer font-medium text-xs tracking-wide ${categoriesOpen
                    ? 'bg-[#193C32] text-white border-[#193C32]'
                    : 'bg-[#F0E7D6]/80 text-[#2D211C] border-[#DDD4C0] hover:border-[#C49338] hover:bg-[#F0E7D6]'
                    }`}
                  aria-expanded={categoriesOpen}
                >
                  <span>All Categories</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${categoriesOpen ? 'rotate-180 text-[#C49338]' : 'text-[#74685F]'}`} />
                </button>

                {/* All Categories Mega Dropdown Menu */}
                {categoriesOpen && (
                  <div
                    onMouseLeave={() => setCategoriesOpen(false)}
                    className="absolute top-full left-0 mt-3 w-[720px] bg-[#FAF7F0] border border-[#DDD4C0] rounded-2xl shadow-2xl p-7 z-50 animate-fade-in text-left grid grid-cols-12 gap-7"
                  >
                    {/* Column 1: 22K Gold Jewellery (5 cols) */}
                    <div className="col-span-5 space-y-3 border-r border-[#E8DEC8] pr-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-[#E8DEC8]">
                        <span className="w-2 h-2 rounded-full bg-[#C49338]" />
                        <h4 className="font-serif text-base text-[#2D211C] font-semibold tracking-wide">
                          22K Gold Jewellery
                        </h4>
                      </div>
                      <ul className="space-y-2 text-xs font-sans text-[#5A4F46]">
                        {goldCategories.map((cat) => (
                          <li key={cat.name}>
                            <Link
                              to={cat.path}
                              onClick={() => setCategoriesOpen(false)}
                              className="hover:text-[#C49338] hover:translate-x-1 transition-all inline-flex items-center gap-1.5 py-0.5"
                            >
                              <ChevronRight className="w-3 h-3 text-[#C49338]/60" />
                              <span>{cat.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-2">
                        <Link
                          to="/gold"
                          onClick={() => setCategoriesOpen(false)}
                          className="text-[11px] font-semibold text-[#193C32] hover:text-[#C49338] uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                        >
                          <span>Explore All Gold</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>

                    {/* Column 2: 925 Sterling Silver (4 cols) */}
                    <div className="col-span-4 space-y-3 border-r border-[#E8DEC8] pr-3">
                      <div className="flex items-center gap-2 pb-2 border-b border-[#E8DEC8]">
                        <span className="w-2 h-2 rounded-full bg-[#9E9B95]" />
                        <h4 className="font-serif text-base text-[#2D211C] font-semibold tracking-wide">
                          925 Sterling Silver
                        </h4>
                      </div>
                      <ul className="space-y-2 text-xs font-sans text-[#5A4F46]">
                        {silverCategories.map((cat) => (
                          <li key={cat.name}>
                            <Link
                              to={cat.path}
                              onClick={() => setCategoriesOpen(false)}
                              className="hover:text-[#C49338] hover:translate-x-1 transition-all inline-flex items-center gap-1.5 py-0.5"
                            >
                              <ChevronRight className="w-3 h-3 text-[#C49338]/60" />
                              <span>{cat.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-2">
                        <Link
                          to="/silver"
                          onClick={() => setCategoriesOpen(false)}
                          className="text-[11px] font-semibold text-[#193C32] hover:text-[#C49338] uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                        >
                          <span>Explore All Silver</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>

                    {/* Column 3: Bespoke Karigari & Collections (3 cols) */}
                    <div className="col-span-3 space-y-4">
                      <div className="bg-[#F0E7D6] rounded-xl p-4 border border-[#DDD4C0] space-y-2.5">
                        <span className="text-[10px] font-sans uppercase tracking-widest text-[#C49338] font-bold block">
                          BESPOKE KARIGARI
                        </span>
                        <h5 className="font-serif text-sm text-[#2D211C] leading-snug">
                          Apna design, hamare karigar
                        </h5>
                        <p className="text-[11px] text-[#74685F] font-sans leading-relaxed">
                          Bring your jewellery sketch or picture, we craft it in 22K pure gold.
                        </p>
                        <Link
                          to="/contact"
                          onClick={() => setCategoriesOpen(false)}
                          className="text-[11px] font-medium text-[#193C32] hover:text-[#C49338] inline-flex items-center gap-1 transition-colors"
                        >
                          <span>Request Custom Quote</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>

                      <div className="space-y-2 text-xs font-sans">
                        <Link
                          to="/new-arrivals"
                          onClick={() => setCategoriesOpen(false)}
                          className="flex items-center justify-between p-2 rounded-lg bg-white/70 hover:bg-white border border-[#EEE2C9] text-[#2D211C] hover:text-[#C49338] transition-colors"
                        >
                          <span>New Arrivals</span>
                          <Sparkles className="w-3.5 h-3.5 text-[#C49338]" />
                        </Link>
                        <Link
                          to="/best-sellers"
                          onClick={() => setCategoriesOpen(false)}
                          className="flex items-center justify-between p-2 rounded-lg bg-white/70 hover:bg-white border border-[#EEE2C9] text-[#2D211C] hover:text-[#C49338] transition-colors"
                        >
                          <span>Best Sellers</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#74685F]" />
                        </Link>
                      </div>
                    </div>

                  </div>
                )}
              </div>

              {/* Direct Jewellery Category Links */}
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`hover:text-[#C49338] transition-colors duration-200 py-2 whitespace-nowrap ${link.desktopClass || ''}`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Center Brand Logo (Locked mathematically dead-center) */}
            <div className="text-center py-1 flex items-center justify-center flex-shrink-0 px-2 lg:px-4">
              <Link to="/" className="inline-flex items-center justify-center group">
                <img
                  src={theme?.branding?.logoUrl || '/tirupati-gold-logo.png'}
                  alt={theme?.branding?.brandName || 'Tirupati Jewellers'}
                  className="h-10 sm:h-12 md:h-14 lg:h-[60px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </Link>
            </div>

            {/* Right Action Links: Compact Search Bar | Contact & Enquiry | Wishlist | Cart */}
            <div className="hidden lg:flex items-center gap-2 xl:gap-3 justify-between pl-2 xl:pl-4 text-[12px] xl:text-[13px] font-sans text-[#2D211C] min-w-0">

              {/* Compact Inline Search Bar */}
              <div className="relative w-28 xl:w-36 2xl:w-44 shrink-0" ref={searchContainerRef}>
                <div className="relative flex items-center">
                  <SearchIcon className="w-3 h-3 text-[#8C7E72] absolute left-2.5 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchFocused(true);
                    }}
                    className="w-full bg-white/90 hover:bg-white focus:bg-white text-[11.5px] text-[#2D211C] placeholder:text-[#9A8F85] pl-7 pr-6 py-1.5 rounded-full border border-[#DDD4C0] focus:outline-none focus:border-[#C49338] transition-all shadow-xs"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchFocused(false);
                      }}
                      className="absolute right-2.5 text-[#8C7E72] hover:text-[#2D211C] cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Instant Live Search Results Dropdown beneath search input */}
                {searchFocused && searchQuery.trim().length > 0 && (
                  <div className="absolute top-full right-0 mt-2 w-80 sm:w-96 bg-[#FAF7F0] rounded-2xl border border-[#DDD4C0] shadow-2xl p-3 z-50 animate-fade-in text-left divide-y divide-[#EADFCB] max-h-80 overflow-y-auto">
                    {searchResults.length > 0 ? (
                      searchResults.map((product) => (
                        <Link
                          key={product.id}
                          to={`/product/${product.id}`}
                          onClick={() => {
                            setSearchQuery('');
                            setSearchFocused(false);
                          }}
                          className="flex items-center justify-between gap-3 p-2.5 hover:bg-[#F0E7D6] rounded-xl transition-colors text-left"
                        >
                          <div className="min-w-0">
                            <p className="font-serif text-xs text-[#2D211C] font-medium truncate">{product.name}</p>
                            <p className="text-[10px] text-[#74685F]">{product.purity} {product.metal}</p>
                          </div>
                          <span className="text-xs font-semibold text-[#C49338] whitespace-nowrap">{formatINR(product.price)}</span>
                        </Link>
                      ))
                    ) : (
                      <div className="p-3 text-center text-xs text-[#74685F]">
                        No jewellery pieces found for "{searchQuery}"
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Contact & Enquiry */}
              <Link
                to="/contact"
                className="hover:text-[#C49338] transition-colors whitespace-nowrap font-medium text-[12px] xl:text-[13px]"
              >
                <span className="xl:hidden">Enquiry</span>
                <span className="hidden xl:inline">Contact & Enquiry</span>
              </Link>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="hover:text-[#C49338] transition-colors whitespace-nowrap font-medium text-[12px] xl:text-[13px]"
              >
                Wishlist {wishlistCount > 0 ? `(${wishlistCount})` : ''}
              </Link>

              {/* User Account / Sign In */}
              <div className="flex items-center">
                {isAuthenticated ? (
                  <Link
                    to={isAdmin ? '/admin' : '/account'}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F0E7D6] hover:bg-[#E8DEC8] text-[#193C32] font-semibold text-xs whitespace-nowrap border border-[#DDD4C0] transition-colors"
                    title={isAdmin ? 'Admin Dashboard' : 'My Account & Orders'}
                  >
                    <div className="w-5 h-5 rounded-full bg-[#193C32] text-[#C49338] flex items-center justify-center font-bold text-[10px]">
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <span className="max-w-[85px] truncate font-medium">
                      {isAdmin ? 'Admin' : (user?.name ? user.name.split(' ')[0] : 'Account')}
                    </span>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="hover:text-[#C49338] transition-colors whitespace-nowrap font-medium text-[13px] flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-[#F0E7D6]"
                  >
                    <User className="w-4 h-4 text-[#C49338]" />
                    <span>Sign In</span>
                  </Link>
                )}
              </div>

              {/* Cart Button Pill */}
              <div className="flex items-center">
                <Link
                  to="/cart"
                  className="hover:bg-[#142F27] transition-all flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#193C32] text-white font-medium text-xs whitespace-nowrap shadow-xs"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#C49338]" />
                  <span>Cart ({cartCount})</span>
                </Link>
              </div>

            </div>

            {/* Mobile Right Quick Actions (visible on mobile only) */}
            <div className="lg:hidden flex-1 flex items-center justify-end gap-1.5 sm:gap-2">
              <Link
                to={isAuthenticated ? (isAdmin ? '/admin' : '/account') : '/login'}
                className="text-[#2D211C] hover:text-[#C49338] text-[10.5px] font-medium p-1 flex items-center gap-0.5"
                aria-label="Account"
              >
                <User className="w-3.5 h-3.5 text-[#C49338]" />
                <span className="hidden sm:inline">{isAuthenticated ? 'Account' : 'Login'}</span>
              </Link>
              <Link
                to="/wishlist"
                className="text-[#2D211C] hover:text-[#C49338] text-[10.5px] font-medium p-1 relative"
                aria-label="Wishlist"
              >
                <span>Wishlist</span>
                {wishlistCount > 0 && (
                  <span className="ml-0.5 text-[#C49338] font-bold">({wishlistCount})</span>
                )}
              </Link>
              <Link
                to="/cart"
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#193C32] text-white text-[10.5px] font-medium shadow-xs"
                aria-label="Shopping Cart"
              >
                <ShoppingBag className="w-3 h-3 text-[#C49338]" />
                <span>Cart ({cartCount})</span>
              </Link>
            </div>

          </div>

          {/* Mobile Permanent Inline Search & Category Ribbon (Keeps everything visible in its place) */}
          <div className="lg:hidden pt-0.5 pb-2 border-t border-[#EEE2C9]/70">
            {/* Permanent Search Input Bar for Mobile */}
            <div className="relative mb-1.5">
              <div className="relative flex items-center">
                <SearchIcon className="w-3.5 h-3.5 text-[#8C7E72] absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search gold, silver, rings, necklaces..."
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  className="w-full bg-white text-[11.5px] text-[#2D211C] placeholder:text-[#9A8F85] pl-8 pr-7 py-1.5 rounded-full border border-[#DDD4C0] focus:outline-none focus:border-[#C49338] shadow-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchFocused(false);
                    }}
                    className="absolute right-2.5 text-[#8C7E72]"
                    aria-label="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Mobile Live Search Dropdown */}
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[#FAF7F0] rounded-xl border border-[#DDD4C0] shadow-xl p-2 z-50 animate-fade-in text-left divide-y divide-[#EADFCB] max-h-60 overflow-y-auto">
                  {searchResults.length > 0 ? (
                    searchResults.map((product) => (
                      <Link
                        key={product.id}
                        to={`/product/${product.id}`}
                        onClick={() => {
                          setSearchQuery('');
                          setSearchFocused(false);
                        }}
                        className="flex items-center justify-between gap-2 p-2 hover:bg-[#F0E7D6] rounded-lg text-left"
                      >
                        <div className="min-w-0">
                          <p className="font-serif text-[11px] text-[#2D211C] font-medium truncate">{product.name}</p>
                          <p className="text-[9px] text-[#74685F]">{product.purity} {product.metal}</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#C49338] whitespace-nowrap">{formatINR(product.price)}</span>
                      </Link>
                    ))
                  ) : (
                    <div className="p-2 text-center text-xs text-[#74685F]">
                      No jewellery pieces found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Category Navigation Ribbon */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[10.5px] font-sans whitespace-nowrap py-0.5">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="px-2.5 py-1 rounded-full bg-[#193C32] text-white flex items-center gap-1 flex-shrink-0 shadow-xs font-medium"
              >
                <span>All Categories</span>
                <ChevronDown className="w-2.5 h-2.5 text-[#C49338]" />
              </button>
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="px-2.5 py-1 rounded-full bg-[#F0E7D6] text-[#2D211C] hover:text-[#C49338] border border-[#DDD4C0] flex-shrink-0 transition-colors font-medium"
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/contact"
                className="px-2.5 py-1 rounded-full bg-[#F0E7D6] text-[#2D211C] hover:text-[#C49338] border border-[#DDD4C0] flex-shrink-0 transition-colors font-medium"
              >
                Contact & Enquiry
              </Link>
            </div>
          </div>
        </div>

        {/* Search Overlay */}
        {searchOpen && (
          <div className="bg-[#FAF7F0] border-t border-[#EEE2C9] py-4 px-6 shadow-md animate-fade-in">
            <div className="max-w-2xl mx-auto">
              <div className="relative flex items-center">
                <SearchIcon className="w-4 h-4 text-[#74685F] absolute left-3.5 pointer-events-none" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search rings, necklaces, earrings, bangles, silver payals..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white text-[13px] text-[#2D211C] pl-10 pr-10 py-2.5 rounded-xl border border-[#EEE2C9] focus:outline-none focus:border-[#193C32]"
                />
                <button
                  onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                  className="absolute right-3 text-[#74685F] hover:text-[#2D211C]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {searchResults.length > 0 && (
                <div className="mt-2 bg-white rounded-xl border border-[#EEE2C9] shadow-lg divide-y divide-[#F0E7D6] max-h-60 overflow-y-auto">
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                      className="flex items-center justify-between gap-3 p-3 hover:bg-[#FAF7F0] transition-colors text-left"
                    >
                      <div>
                        <p className="font-serif text-sm text-[#2D211C]">{product.name}</p>
                        <p className="text-[11px] text-[#74685F]">{product.purity} {product.metal}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#C49338]">{formatINR(product.price)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative bg-[#FAF7F0] w-4/5 max-w-sm h-full flex flex-col p-6 shadow-2xl justify-between overflow-y-auto">
            <div>
              {/* Header with Logo */}
              <div className="flex items-center justify-between pb-4 border-b border-[#EEE2C9] mb-5">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="inline-block py-1">
                  <img
                    src="/tirupati-gold-logo.png"
                    alt="Tirupati Jewellers"
                    className="h-11 w-auto object-contain"
                  />
                </Link>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-[#74685F] hover:text-black rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-3 text-left">

                {/* Mobile All Categories Accordion */}
                <div className="border-b border-[#EEE2C9] pb-3">
                  <button
                    onClick={() => setMobileCategoriesOpen(!mobileCategoriesOpen)}
                    className="w-full flex items-center justify-between font-serif text-xl text-[#2D211C] py-1.5"
                  >
                    <span>All Categories</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileCategoriesOpen ? 'rotate-180 text-[#C49338]' : ''}`} />
                  </button>

                  {mobileCategoriesOpen && (
                    <div className="pl-3 pt-2 space-y-3 text-sm font-sans animate-fade-in">
                      <div>
                        <span className="text-[10px] font-bold text-[#C49338] uppercase tracking-wider block mb-1">
                          22K GOLD
                        </span>
                        <div className="grid grid-cols-2 gap-1.5 text-xs text-[#5A4F46]">
                          {goldCategories.slice(0, 6).map((c) => (
                            <Link
                              key={c.name}
                              to={c.path}
                              onClick={() => setMobileMenuOpen(false)}
                              className="py-1 hover:text-[#C49338]"
                            >
                              {c.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#E8DEC8]">
                        <span className="text-[10px] font-bold text-[#74685F] uppercase tracking-wider block mb-1">
                          925 SILVER
                        </span>
                        <div className="grid grid-cols-2 gap-1.5 text-xs text-[#5A4F46]">
                          {silverCategories.slice(0, 6).map((c) => (
                            <Link
                              key={c.name}
                              to={c.path}
                              onClick={() => setMobileMenuOpen(false)}
                              className="py-1 hover:text-[#C49338]"
                            >
                              {c.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Direct Links */}
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block font-serif text-xl text-[#2D211C] hover:text-[#C49338] py-1"
                  >
                    {link.name}
                  </Link>
                ))}

                <div className="pt-4 border-t border-[#EEE2C9] space-y-3 text-sm font-sans">
                  {/* Account / Sign In */}
                  <Link
                    to={isAuthenticated ? (isAdmin ? '/admin' : '/account') : '/login'}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-[#193C32] font-semibold py-1 px-2.5 rounded-lg bg-[#F0E7D6] border border-[#DDD4C0]"
                  >
                    <User className="w-4 h-4 text-[#C49338]" />
                    <span>
                      {isAuthenticated
                        ? (isAdmin ? 'Admin Dashboard' : `My Account (${user?.name?.split(' ')[0] || 'User'})`)
                        : 'Sign In / Register Account'}
                    </span>
                  </Link>

                  {/* Contact & Enquiry */}
                  <Link
                    to="/contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-[#2D211C] hover:text-[#C49338] font-medium"
                  >
                    Contact & Enquiry
                  </Link>

                  {/* Shopping Bag / Cart */}
                  <Link
                    to="/cart"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between text-[#2D211C] hover:text-[#C49338] font-medium"
                  >
                    <span>Shopping Bag</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#C49338] text-white text-xs">
                      {cartCount}
                    </span>
                  </Link>

                  {/* Wishlist */}
                  <Link
                    to="/wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-[#2D211C] hover:text-[#C49338]"
                  >
                    Wishlist ({wishlistCount})
                  </Link>
                </div>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#EEE2C9] text-xs text-[#74685F] text-left">
              <p className="font-semibold text-[#2D211C] font-serif">Tirupati Jewellers</p>
              <p className="mt-1">Where Elegance Meets Tradition • Behror</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
