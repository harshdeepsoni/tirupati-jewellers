import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  Home, 
  Sparkles, 
  Crown, 
  CircleDot, 
  Gem, 
  ShieldCheck, 
  Calculator, 
  Store, 
  Phone, 
  Flame, 
  Clock, 
  Heart,
  ShoppingBag
} from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { wishlistCount, cartCount, openCart } = useWishlist();

  const navigation = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Bridal Jewellery', path: '/gold?category=Bridal%20Jewellery', icon: Crown },
    { name: 'Gold Necklaces', path: '/gold?category=Gold%20Necklaces', icon: Sparkles },
    { name: 'Gold Rings', path: '/gold?category=Gold%20Rings', icon: CircleDot },
    { name: 'Earrings & Jhumka', path: '/gold?category=Gold%20Jhumka', icon: Gem },
    { name: 'Bangles & Kada', path: '/gold?category=Gold%20Bangles', icon: ShieldCheck },
    { name: 'Gold Chains', path: '/gold?category=Gold%20Chains', icon: Flame },
    { name: 'Silver Payal', path: '/silver?category=Silver%20Payal', icon: Clock },
    { name: 'Silver Coins', path: '/silver?category=Silver%20Coins', icon: Gem },
    { name: 'Pooja & Idols', path: '/silver?category=Pooja%20Items', icon: Crown },
    { name: 'Price Calculator', path: '/calculator', icon: Calculator },
    { name: 'About Showroom', path: '/about', icon: Store },
    { name: 'Contact Us', path: '/contact', icon: Phone },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Main Left Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0A0A0A] border-r border-white/[0.08] flex flex-col justify-between py-6 px-4 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Logo Crest (Inspired by LUMIÈRE crest in uploaded image) */}
          <Link
            to="/"
            onClick={onClose}
            className="flex flex-col items-center text-center pb-6 border-b border-white/[0.08] mb-6 group"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#D4AF6E] to-[#967332] p-[1px] mb-2.5 shadow-gold-subtle group-hover:shadow-gold-hover transition-shadow">
              <div className="w-full h-full bg-[#0A0A0A] rounded-full flex items-center justify-center">
                <Crown className="w-5 h-5 text-[#D4AF6E]" />
              </div>
            </div>
            <span className="font-serif text-lg tracking-wider text-[#F5F0E6] font-bold group-hover:text-[#D4AF6E] transition-colors">
              TIRUPATI <span className="text-gold-luxury font-normal">JEWELLERS</span>
            </span>
            <span className="text-[8px] tracking-luxury-wide uppercase text-[#9E9E9E] font-sans -mt-0.5">
              Royal Indian Luxury
            </span>
          </Link>

          {/* Navigation Links with Active Gold Pill */}
          <div className="space-y-1 overflow-y-auto max-h-[calc(100vh-320px)] pr-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-sans tracking-wide transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#D4AF6E] to-[#C5A05A] text-[#080808] font-bold shadow-md'
                        : 'text-[#9E9E9E] hover:text-[#F5F0E6] hover:bg-white/[0.04]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Bottom Card (Inspired by "Shine Everyday - More Than Jewelry, A Feeling" in reference image) */}
        <div className="pt-4 border-t border-white/[0.08] space-y-3">
          {/* Quick Vault & Cart triggers */}
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/wishlist"
              onClick={onClose}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md bg-[#141414] hover:bg-[#1E1E1E] text-[#F5F0E6] text-[11px] font-sans border border-white/10"
            >
              <Heart className="w-3.5 h-3.5 text-[#D4AF6E]" />
              <span>Saved ({wishlistCount})</span>
            </Link>

            <button
              onClick={() => {
                onClose();
                openCart();
              }}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md bg-[#1C180E] hover:bg-[#D4AF6E] text-[#D4AF6E] hover:text-[#080808] text-[11px] font-sans border border-[#D4AF6E]/40 transition-colors font-medium"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Cart ({cartCount})</span>
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#141414] to-[#1A1813] border border-[#D4AF6E]/30 text-center">
            <Gem className="w-5 h-5 text-[#D4AF6E] mx-auto mb-1 animate-pulse" />
            <span className="text-[11px] font-serif font-semibold text-[#F5F0E6] block">
              Shine Everyday
            </span>
            <span className="text-[9px] text-[#9E9E9E] font-sans block mt-0.5">
              More than jewellery, an emotion.
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
