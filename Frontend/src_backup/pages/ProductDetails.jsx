import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Heart, 
  MessageCircle, 
  ShieldCheck, 
  Gem, 
  Scale, 
  Award, 
  Truck, 
  RefreshCcw, 
  ArrowLeft, 
  Sparkles, 
  Check, 
  Share2,
  Clock
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getProductById, PRODUCTS } from '../data/products';
import { useWishlist } from '../context/WishlistContext';
import { formatINR, generateProductWhatsAppUrl } from '../utils/priceCalculator';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const product = getProductById(id);
  const [selectedImage, setSelectedImage] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Scroll to top on id change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedImage(0);
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#0B0B0B] text-[#F5F1E8] px-4">
        <h2 className="font-serif text-3xl mb-4">Jewellery Piece Not Found</h2>
        <p className="text-sm text-[#A7A7A7] mb-6">The jewellery design you are looking for may have been archived.</p>
        <Link
          to="/gold"
          className="px-6 py-3 rounded-xl bg-[#D4AF6E] text-[#0B0B0B] font-semibold text-xs tracking-wider uppercase"
        >
          Explore All Jewellery
        </Link>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const whatsappUrl = generateProductWhatsAppUrl(product, window.location.href);

  // Similar products from same category or metal
  const similarProducts = PRODUCTS.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.metal === product.metal)
  ).slice(0, 4);

  const handleCopyLink = () => {
    try {
      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(window.location.href);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (err) {
      console.warn('Clipboard access failed', err);
    }
  };

  return (
    <div className="bg-[#080808] text-[#F5F0E6] min-h-screen pb-24">
      {/* Breadcrumb Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 border-b border-white/5 flex items-center justify-between text-xs text-[#A7A7A7]">
        <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-[#D4AF6E] transition-colors">Home</Link>
          <span>/</span>
          <Link
            to={product.metal === 'Gold' ? '/gold' : '/silver'}
            className="hover:text-[#D4AF6E] transition-colors"
          >
            {product.metal} Jewellery
          </Link>
          <span>/</span>
          <span className="text-[#F5F1E8] truncate max-w-xs">{product.name}</span>
        </div>

        <button
          onClick={() => navigate(-1)}
          className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#D4AF6E] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collection</span>
        </button>
      </div>

      {/* Main Split-Screen Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Image Gallery (5 cols) */}
          <div className="lg:col-span-6 space-y-4">
            {/* Primary Large Image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#151515] border border-[#D4AF6E]/30 shadow-2xl group">
              <img
                src={product.images[selectedImage] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Ambient bottom gradient */}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B0B0B]/80 to-transparent pointer-events-none" />

              {/* ID Badge */}
              <div className="absolute top-4 left-4 z-10">
                <span className="bg-[#0B0B0B]/85 backdrop-blur-md text-[#D4AF6E] text-xs font-mono font-medium px-3 py-1 rounded-md border border-[#D4AF6E]/40">
                  {product.id}
                </span>
              </div>

              {/* Stock Status Badge */}
              <div className="absolute top-4 right-4 z-10">
                <span className="bg-emerald-950/80 backdrop-blur-md text-emerald-400 text-xs font-semibold px-3 py-1 rounded-md border border-emerald-500/30 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Available in Showroom
                </span>
              </div>
            </div>

            {/* Thumbnail Selectors */}
            {product.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 bg-[#151515] ${
                      selectedImage === idx
                        ? 'border-[#D4AF6E] shadow-[0_0_15px_rgba(212,175,110,0.4)] scale-102'
                        : 'border-white/10 hover:border-white/30 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Quality & Assurance Badges */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/5 text-center">
              <div className="bg-[#151515] p-3 rounded-xl border border-white/5">
                <ShieldCheck className="w-5 h-5 text-[#D4AF6E] mx-auto mb-1" />
                <div className="text-[11px] font-semibold text-[#F5F1E8]">100% BIS Hallmarked</div>
                <div className="text-[9px] text-[#A7A7A7]">Certified Authenticity</div>
              </div>

              <div className="bg-[#151515] p-3 rounded-xl border border-white/5">
                <Truck className="w-5 h-5 text-[#D4AF6E] mx-auto mb-1" />
                <div className="text-[11px] font-semibold text-[#F5F1E8]">Insured Delivery</div>
                <div className="text-[9px] text-[#A7A7A7]">Tamper-Proof Box</div>
              </div>

              <div className="bg-[#151515] p-3 rounded-xl border border-white/5">
                <Award className="w-5 h-5 text-[#D4AF6E] mx-auto mb-1" />
                <div className="text-[11px] font-semibold text-[#F5F1E8]">Lifetime Karigari</div>
                <div className="text-[9px] text-[#A7A7A7]">Cleaning & Polish</div>
              </div>
            </div>
          </div>

          {/* Right Column: Product Details & Purchase Actions (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] bg-[#1C180E] px-2.5 py-0.5 rounded border border-[#D4AF6E]/30">
                  {product.category}
                </span>
                <span className="text-xs text-[#A7A7A7]">•</span>
                <span className="text-xs text-[#A7A7A7]">{product.occasion} Wear</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F1E8] font-medium leading-snug mb-3">
                {product.name}
              </h1>

              {/* Price Banner */}
              <div className="p-5 rounded-2xl bg-[#151515] border border-[#D4AF6E]/30 mb-6">
                <div className="flex items-baseline justify-between mb-1">
                  <span className="text-xs text-[#A7A7A7] uppercase tracking-wider">Estimated Price</span>
                  <span className="text-xs text-[#D4AF6E] font-medium">Making: {product.makingCharges}</span>
                </div>
                <div className="font-serif text-3xl sm:text-4xl font-bold text-gold-gradient">
                  {formatINR(product.price)}
                </div>
                <p className="text-[11px] text-[#A7A7A7] mt-2 italic">
                  *Estimated based on current daily demo rates. Final price will be confirmed upon showroom consultation.
                </p>
              </div>

              {/* Action Buttons: WhatsApp Enquiry + Add to Wishlist */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-6">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sm:col-span-8 flex items-center justify-center gap-2.5 py-4 px-6 rounded-xl bg-[#D4AF6E] hover:bg-[#C5A05A] text-[#0B0B0B] font-bold text-sm tracking-wider uppercase shadow-xl transition-all hover:shadow-[0_0_25px_rgba(212,175,110,0.5)]"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Enquire on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`sm:col-span-4 flex items-center justify-center gap-2 py-4 px-4 rounded-xl border font-semibold text-xs tracking-wider uppercase transition-all ${
                    wishlisted
                      ? 'bg-[#1C180E] border-[#D4AF6E] text-[#D4AF6E]'
                      : 'bg-[#151515] border-white/10 hover:border-[#D4AF6E]/50 text-[#F5F1E8]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current text-[#D4AF6E]' : ''}`} />
                  <span>{wishlisted ? 'Saved' : 'Wishlist'}</span>
                </button>
              </div>

              {/* Share Button */}
              <div className="flex items-center gap-3 pb-6 border-b border-white/10 text-xs text-[#A7A7A7]">
                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 hover:text-[#D4AF6E] transition-colors"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                  <span>{copiedLink ? 'Link Copied to Clipboard!' : 'Share Design'}</span>
                </button>
              </div>
            </div>

            {/* Product Specifications Matrix */}
            <div>
              <h3 className="font-serif text-xl text-[#F5F1E8] mb-4 font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4AF6E]" />
                <span>Jewellery Specifications</span>
              </h3>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-[#151515] p-3.5 rounded-xl border border-white/5">
                  <span className="text-[#A7A7A7] block mb-1">Precious Metal</span>
                  <span className="text-sm font-medium text-[#F5F1E8]">{product.metal}</span>
                </div>

                <div className="bg-[#151515] p-3.5 rounded-xl border border-white/5">
                  <span className="text-[#A7A7A7] block mb-1">Hallmark Purity</span>
                  <span className="text-sm font-medium text-[#D4AF6E]">{product.purity} ({product.purityDescription})</span>
                </div>

                <div className="bg-[#151515] p-3.5 rounded-xl border border-white/5">
                  <span className="text-[#A7A7A7] block mb-1">Approximate Gross Weight</span>
                  <span className="text-sm font-medium text-[#F5F1E8] font-mono">{product.weight} grams</span>
                </div>

                <div className="bg-[#151515] p-3.5 rounded-xl border border-white/5">
                  <span className="text-[#A7A7A7] block mb-1">Making Charges</span>
                  <span className="text-sm font-medium text-[#F5F1E8]">{product.makingCharges}</span>
                </div>
              </div>

              {/* Stone Details */}
              {product.stoneDetails && (
                <div className="mt-3 bg-[#151515] p-3.5 rounded-xl border border-white/5 text-xs">
                  <span className="text-[#A7A7A7] block mb-1 flex items-center gap-1">
                    <Gem className="w-3.5 h-3.5 text-[#D4AF6E]" />
                    <span>Stone & Embellishment Details</span>
                  </span>
                  <span className="text-sm text-[#F5F1E8] font-medium leading-relaxed">
                    {product.stoneDetails}
                  </span>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="font-serif text-xl text-[#F5F1E8] mb-2 font-medium">
                Artisan Story & Craftsmanship
              </h3>
              <p className="text-sm text-[#A7A7A7] leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Link to Price Calculator */}
            <div className="p-4 rounded-xl bg-[#1C180E] border border-[#D4AF6E]/30 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-[#D4AF6E]">Want to customize weight or metal?</div>
                <div className="text-[11px] text-[#A7A7A7]">Try our interactive metal price estimator</div>
              </div>
              <Link
                to="/calculator"
                className="px-4 py-2 rounded-lg bg-[#D4AF6E] text-[#0B0B0B] text-xs font-bold hover:bg-[#C5A05A] transition-colors"
              >
                Calculator
              </Link>
            </div>
          </div>
        </div>

        {/* Similar Products Carousel/Grid */}
        {similarProducts.length > 0 && (
          <div className="mt-24 pt-12 border-t border-white/10">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="text-xs text-[#D4AF6E] uppercase tracking-wider font-semibold mb-1">
                  Curated For You
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#F5F1E8]">
                  Similar <span className="text-gold-gradient font-semibold">Masterpieces</span>
                </h2>
              </div>
              <Link
                to={product.metal === 'Gold' ? '/gold' : '/silver'}
                className="text-xs text-[#D4AF6E] hover:underline"
              >
                View Full Collection &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
