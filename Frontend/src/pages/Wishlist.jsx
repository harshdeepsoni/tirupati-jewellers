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
    <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen pb-24">
      {/* Header Banner - Compact & Beige */}
      <div className="py-12 sm:py-14 bg-[#F0E7D6] border-b border-[#EEE2C9] text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-[#C49338] text-[11px] font-semibold tracking-widest uppercase mb-2 px-3.5 py-1 bg-white/70 border border-[#DDD4C0]">
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Your Personal Jewellery Vault</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl text-[#2D211C] mb-2 font-normal">
            Saved <span className="italic font-light">Wishlist</span>
          </h1>

          <p className="text-xs sm:text-sm text-[#74685F] max-w-lg mx-auto font-light leading-relaxed">
            Review your shortlisted heirloom creations. Easily enquire with our master jewellers via WhatsApp.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {wishlistCount > 0 ? (
          <div>
            {/* Top Bar Summary & Bulk Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-[#F0E7D6] border border-[#EEE2C9] mb-8">
              <div>
                <span className="text-xs text-[#74685F] uppercase tracking-wider block">
                  Shortlisted Items: {wishlistCount}
                </span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <a
                  href={generateBulkWhatsAppEnquiry()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-[#193C32] hover:bg-[#142F27] text-white font-medium text-xs tracking-wider uppercase transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire All on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={clearWishlist}
                  className="p-2.5 bg-white hover:bg-rose-50 text-[#74685F] hover:text-rose-600 border border-[#EEE2C9] transition-colors cursor-pointer"
                  title="Clear All Wishlist"
                  aria-label="Clear All Items from Wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Wishlist Products Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-7">
              {wishlist.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto text-center py-20 px-4">
            <div className="w-16 h-16 bg-[#F0E7D6] border border-[#EEE2C9] flex items-center justify-center text-[#C49338] mx-auto mb-5">
              <Heart className="w-8 h-8" />
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl text-[#2D211C] mb-2 font-normal">Your Vault is Empty</h2>
            <p className="text-xs sm:text-sm text-[#74685F] leading-relaxed mb-6 font-light">
              You haven't added any jewellery designs to your wishlist yet. Explore our Royal Gold and Fine Silver collections to curate your dream ensemble.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/gold"
                className="px-6 py-2.5 bg-[#193C32] text-white font-medium text-xs tracking-wider uppercase hover:bg-[#142F27] transition-colors"
              >
                Explore Gold
              </Link>
              <Link
                to="/silver"
                className="px-6 py-2.5 bg-[#F0E7D6] text-[#2D211C] border border-[#EEE2C9] font-medium text-xs tracking-wider uppercase hover:border-[#C49338] transition-colors"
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
