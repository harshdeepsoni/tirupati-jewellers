import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ArrowRight, MessageCircle, Sparkles } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { STORE_CONTACT, formatINR } from '../utils/priceCalculator';

const Wishlist = () => {
  const { wishlist, clearWishlist, wishlistCount } = useWishlist();

  const totalWishlistValue = wishlist.reduce((acc, curr) => acc + (curr.price || 0), 0);

  const generateBulkWhatsAppEnquiry = () => {
    const itemsList = wishlist
      .map((p, idx) => `${idx + 1}. ${p.name} (${p.id}) - ${formatINR(p.price)}`)
      .join('\n');

    const message = encodeURIComponent(
`Hello Tirupati Jewellers,

I have shortlisted the following jewellery items from my wishlist:
${itemsList}

Total Estimated Value: ${formatINR(totalWishlistValue)}

Could you please confirm the current showroom availability and arrange a bridal/viewing appointment?`
    );

    return `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${message}`;
  };

  return (
    <div className="bg-[#0B0B0B] text-[#F5F1E8] min-h-screen pb-24">
      {/* Header Banner */}
      <div className="py-16 bg-gradient-to-b from-[#151515] to-[#0B0B0B] border-b border-[#D4AF6E]/20 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-[#D4AF6E] text-xs font-semibold tracking-widest uppercase mb-3 px-3.5 py-1 rounded-full bg-[#1C180E] border border-[#D4AF6E]/30">
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Your Personal Jewellery Vault</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl text-[#F5F1E8] mb-3">
            Saved <span className="text-gold-gradient font-semibold">Wishlist</span>
          </h1>

          <p className="text-sm text-[#A7A7A7] max-w-lg mx-auto">
            Review your shortlisted heirloom creations. Easily enquire with our master jewellers via WhatsApp.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {wishlistCount > 0 ? (
          <div>
            {/* Top Bar Summary & Bulk Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-[#151515] border border-[#D4AF6E]/30 mb-8">
              <div>
                <span className="text-xs text-[#A7A7A7] uppercase tracking-wider block">
                  Shortlisted Items: {wishlistCount}
                </span>
                <span className="text-lg font-serif text-[#F5F1E8]">
                  Total Estimated Value: <span className="text-gold-gradient font-bold">{formatINR(totalWishlistValue)}</span>
                </span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <a
                  href={generateBulkWhatsAppEnquiry()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF6E] hover:bg-[#C5A05A] text-[#0B0B0B] font-semibold text-xs tracking-wider uppercase transition-all shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire All on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={clearWishlist}
                  className="p-2.5 rounded-xl bg-[#202020] hover:bg-rose-950/40 text-[#A7A7A7] hover:text-rose-400 border border-white/5 transition-colors"
                  title="Clear All Wishlist"
                  aria-label="Clear All Items from Wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Wishlist Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlist.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto text-center py-20 px-4">
            <div className="w-20 h-20 rounded-full bg-[#151515] border border-[#D4AF6E]/30 flex items-center justify-center text-[#D4AF6E] mx-auto mb-6 shadow-xl">
              <Heart className="w-10 h-10" />
            </div>

            <h2 className="font-serif text-3xl text-[#F5F1E8] mb-3">Your Vault is Empty</h2>
            <p className="text-sm text-[#A7A7A7] leading-relaxed mb-8">
              You haven't added any jewellery designs to your wishlist yet. Explore our Royal Gold and Fine Silver collections to curate your dream ensemble.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/gold"
                className="px-6 py-3 rounded-xl bg-[#D4AF6E] text-[#0B0B0B] font-semibold text-xs tracking-widest uppercase hover:bg-[#C5A05A] transition-all"
              >
                Explore Gold
              </Link>
              <Link
                to="/silver"
                className="px-6 py-3 rounded-xl bg-[#151515] text-[#F5F1E8] border border-white/20 font-semibold text-xs tracking-widest uppercase hover:border-[#D4AF6E] transition-all"
              >
                Explore Silver
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
