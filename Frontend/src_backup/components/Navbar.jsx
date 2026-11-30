import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Search as SearchIcon } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { PRODUCTS } from '../data/products';
import { formatINR } from '../utils/priceCalculator';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { wishlistCount, cartCount, openCart } = useWishlist();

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
        }).slice(0, 5);

  const navLinks = [
    { name: 'Rings',     path: '/gold?category=Gold%20Rings' },
    { name: 'Necklaces', path: '/gold?category=Gold%20Necklaces' },
    { name: 'Earrings',  path: '/gold?category=Gold%20Earrings' },
    { name: 'Bangles',   path: '/gold?category=Gold%20Bangles' },
    { name: 'Bridal',    path: '/gold?category=Bridal%20Jewellery' },
  ];

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────────
          1. TOP ANNOUNCEMENT BAR (Exact match to media_1794821808410_2e14c0c0.png)
             Dark green background with centered text
      ───────────────────────────────────────────────────────────────── */}
      <div className="bg-[#1E352B] text-[#FAF7F2] py-2 px-4 text-center text-[11px] sm:text-xs font-sans tracking-wide">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 sm:gap-6 flex-wrap">
          <span>Free insured shipping</span>
          <span className="text-[#A5BAAF]">·</span>
          <span>BIS Hallmarked</span>
          <span className="text-[#A5BAAF]">·</span>
          <span>15-day easy returns</span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────────
          2. MAIN NAVIGATION BAR (Exact match to media_1794821808410_2e14c0c0.png)
             Background: #FAF7F2 (warm ivory)
             Left: Rings  Necklaces  Earrings  Bangles  Bridal
             Center: TIRUPATI (in Aurelia-style luxury serif)
             Right: Search  Account  Wishlist  Cart (0)
      ───────────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2] border-b border-[#E8DEC8]/80 transition-all">
        <div className="w-full px-4 sm:px-8 lg:px-14">
          <div className="h-[68px] sm:h-20 flex items-center justify-between">
            
            {/* Left Nav Links (Desktop) */}
            <nav className="hidden lg:flex items-center gap-7 xl:gap-9 text-[13px] font-sans text-[#2A2420] flex-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="font-normal text-[#2A2420] hover:text-[#B8860B] transition-colors duration-200"
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Mobile Hamburger Menu Toggle */}
            <div className="lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-1 text-[#2A2420] hover:text-[#B8860B]"
                aria-label="Open mobile menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>

            {/* Center Brand Name (Exact Cormorant Garamond luxury serif as in reference) */}
            <div className="flex-1 lg:flex-none text-center">
              <Link to="/" className="inline-block group">
                <span className="block font-serif text-[24px] sm:text-[30px] md:text-[34px] tracking-[0.24em] text-[#1E1A16] font-light uppercase leading-tight">
                  TIRUPATI
                </span>
                <span className="block text-[8px] tracking-[0.42em] text-[#B8860B] uppercase font-sans -mt-1 font-semibold">
                  JEWELLERS
                </span>
              </Link>
            </div>

            {/* Right Action Links (Clean text links matching reference wireframe) */}
            <div className="flex items-center gap-5 sm:gap-7 flex-1 justify-end text-[13px] font-sans text-[#2A2420]">
              {/* Search text button */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="hover:text-[#B8860B] transition-colors"
              >
                Search
              </button>

              {/* Account / Rates */}
              <Link
                to="/calculator"
                className="hidden sm:inline hover:text-[#B8860B] transition-colors"
                title="Bullion Rates & Calculator"
              >
                Account
              </Link>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="hover:text-[#B8860B] transition-colors"
              >
                Wishlist {wishlistCount > 0 ? `(${wishlistCount})` : ''}
              </Link>

              {/* Cart (0) */}
              <button
                onClick={openCart}
                className="hover:text-[#B8860B] transition-colors"
              >
                Cart ({cartCount})
              </button>
            </div>

          </div>
        </div>

        {/* Search Dropdown Overlay */}
        {searchOpen && (
          <div className="bg-[#F5ECE0] border-t border-[#E8DEC8] py-4 px-4 sm:px-8 shadow-md animate-fade-in">
            <div className="max-w-2xl mx-auto">
              <div className="relative flex items-center">
                <SearchIcon className="w-4 h-4 text-[#8C8072] absolute left-3.5 pointer-events-none" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search rings, necklaces, bridal, earrings, bangles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white text-[13px] text-[#1E1A16] pl-10 pr-10 py-2.5 border border-[#DDD4C0] focus:outline-none focus:border-[#1E352B] rounded-none shadow-sm placeholder:text-[#9A8E82]"
                />
                <button
                  onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                  className="absolute right-3 text-[#8C8072] hover:text-[#1E1A16]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {searchResults.length > 0 && (
                <div className="mt-2 bg-white border border-[#DDD4C0] shadow-lg divide-y divide-[#F2ECE0] max-h-64 overflow-y-auto">
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                      className="flex items-center justify-between gap-3 p-3 hover:bg-[#FAF7F2] transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-10 h-10 object-cover bg-[#EADEC7]"
                        />
                        <div>
                          <p className="font-serif text-sm text-[#1E1A16] font-medium leading-tight">{product.name}</p>
                          <p className="text-[11px] text-[#6E6558]">{product.purity} {product.metal}</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#B8860B]">{formatINR(product.price)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative bg-[#FAF7F2] w-4/5 max-w-sm h-full flex flex-col p-6 shadow-2xl justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E8DEC8] mb-6">
                <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                  <span className="font-serif text-xl tracking-[0.2em] text-[#1E1A16] uppercase">
                    TIRUPATI
                  </span>
                </Link>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-[#6E6558] hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-4 text-left">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block font-serif text-xl text-[#2A2420] hover:text-[#B8860B] transition-colors py-1"
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="pt-4 border-t border-[#E8DEC8] space-y-3 text-xs font-sans">
                  <Link
                    to="/calculator"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-[#2A2420] hover:text-[#B8860B]"
                  >
                    Gold & Silver Live Calculator
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-[#2A2420] hover:text-[#B8860B]"
                  >
                    My Wishlist ({wishlistCount})
                  </Link>
                </div>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E8DEC8] text-xs text-[#6E6558] text-left">
              <p className="font-semibold text-[#1E1A16] font-serif text-sm">Tirupati Jewellers</p>
              <p className="mt-1">Johari Bazar, Heritage City</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
