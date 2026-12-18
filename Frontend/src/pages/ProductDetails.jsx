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
  ArrowRight,
  Sparkles, 
  Check, 
  Share2,
  Clock
} from 'lucide-react';
import ProductCard, { getProductIllustration } from '../components/ProductCard';
import { getProductById, PRODUCTS } from '../data/products';
import { useWishlist } from '../context/WishlistContext';
import { useShopCMS } from '../context/ShopCMSContext';
import { formatINR, generateProductWhatsAppUrl, resolveImageUrl } from '../utils/priceCalculator';
import { API_BASE } from '../config/api';

const getCachedProduct = (identifier) => {
  try {
    const direct = sessionStorage.getItem(`tj_product_${identifier}`);
    if (direct) return JSON.parse(direct);
    for (const key of ['tj_cache_Gold_v2', 'tj_cache_Silver_v2']) {
      const listRaw = sessionStorage.getItem(key);
      if (listRaw) {
        const list = JSON.parse(listRaw);
        const match = list.find((p) => p.id === identifier || p._id === identifier || p.sku === identifier);
        if (match) return match;
      }
    }
  } catch {}
  return null;
};

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { trackProductView } = useShopCMS();

  const staticProduct = getProductById(id);
  const initialProduct = getCachedProduct(id) || staticProduct || null;
  const [product, setProduct] = useState(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [similarDb, setSimilarDb] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [selectedImage, product?.id]);

  // Fetch product from backend DB (with instant cache + skeleton while loading)
  useEffect(() => {
    let cancelled = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedImage(0);

    const cached = getCachedProduct(id) || getProductById(id) || null;
    setProduct(cached);
    setLoading(!cached);

    const loadProduct = async (attempt = 0) => {
      try {
        const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`);
        if (!res.ok) {
          if (res.status >= 500 && attempt < 1) {
            await new Promise((r) => setTimeout(r, 1500));
            return loadProduct(attempt + 1);
          }
          throw new Error('Not found');
        }
        const data = await res.json();
        if (cancelled) return;

        if (data && data.product) {
          const p = data.product;
          const mapped = {
            id: p.sku || p._id,
            name: p.name,
            category: p.category,
            categorySlug: p.subcategory || p.category,
            metal: p.metal,
            purity: p.purity,
            purityDescription: p.purityDescription || `${p.purity} Hallmarked ${p.metal}`,
            weight: p.weight,
            price: p.fixedPrice || p.estimatedPrice || p.calculatedPrice || 0,
            makingCharges: `${p.makingChargePercent || 12}%`,
            stoneDetails: p.stoneCharges ? `Stone charges included (₹${p.stoneCharges})` : (staticProduct?.stoneDetails || 'Natural gemstones & pure gold'),
            occasion: p.occasion || 'Traditional & Festive',
            isNewArrival: !!p.isNewArrival,
            isBestSeller: !!p.isBestSeller,
            isFeatured: !!p.isFeatured,
            inStock: p.inStock,
            stockQuantity: p.stockQuantity,
            images: p.images && p.images.length > 0 ? p.images : (p.thumbnailImage ? [p.thumbnailImage] : (staticProduct?.images || [])),
            description: p.description || staticProduct?.description || '',
          };
          setProduct(mapped);
          try { sessionStorage.setItem(`tj_product_${id}`, JSON.stringify(mapped)); } catch {}

          if (trackProductView) {
            trackProductView(p.sku || p._id, p.name);
          }

          // Load live similar items in background
          fetch(`${API_BASE}/products?metal=${encodeURIComponent(p.metal || 'Gold')}&limit=8`)
            .then((r) => (r.ok ? r.json() : null))
            .then((simData) => {
              if (!cancelled && simData?.products) {
                setSimilarDb(
                  simData.products
                    .filter((sp) => (sp.sku || sp._id) !== mapped.id)
                    .slice(0, 4)
                    .map((sp) => ({
                      id: sp.sku || sp._id,
                      name: sp.name,
                      category: sp.category,
                      categorySlug: sp.subcategory || sp.category,
                      metal: sp.metal,
                      purity: sp.purity,
                      weight: sp.weight,
                      price: sp.fixedPrice || sp.estimatedPrice || sp.calculatedPrice || 0,
                      images: sp.images?.length ? sp.images : sp.thumbnailImage ? [sp.thumbnailImage] : [],
                    }))
                );
              }
            })
            .catch(() => {});
        } else if (staticProduct) {
          setProduct(staticProduct);
          if (trackProductView) trackProductView(staticProduct.id, staticProduct.name);
        } else {
          setProduct(null);
        }
      } catch {
        if (!cancelled && attempt < 1 && !cached) {
          await new Promise((r) => setTimeout(r, 1500));
          return loadProduct(attempt + 1);
        }
        if (!cancelled && !cached) {
          setProduct(staticProduct || null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProduct();
    return () => { cancelled = true; };
  }, [id]);

  if (loading && !product) {
    return (
      <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 border-b border-[#EEE2C9]">
          <div className="h-4 w-48 bg-[#E8DEC8] rounded animate-pulse" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 space-y-4">
              <div className="aspect-square w-full bg-[#F0E7D6] border border-[#EEE2C9] animate-pulse flex items-center justify-center">
                <div className="text-center space-y-2">
                  <Sparkles className="w-8 h-8 text-[#C49338] mx-auto animate-spin" />
                  <p className="text-xs text-[#74685F] font-sans">Loading jewellery details...</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6 space-y-5">
              <div className="h-5 w-32 bg-[#E8DEC8] rounded animate-pulse" />
              <div className="h-10 w-3/4 bg-[#E8DEC8] rounded animate-pulse" />
              <div className="h-12 w-56 bg-[#F0E7D6] border border-[#DDD4C0] rounded-xl animate-pulse" />
              <div className="h-12 w-full bg-[#193C32]/20 rounded animate-pulse" />
              <div className="grid grid-cols-2 gap-3 pt-4">
                <div className="h-20 bg-[#F0E7D6] rounded animate-pulse" />
                <div className="h-20 bg-[#F0E7D6] rounded animate-pulse" />
                <div className="h-20 bg-[#F0E7D6] rounded animate-pulse" />
                <div className="h-20 bg-[#F0E7D6] rounded animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#FAF7F0] text-[#2D211C] px-4 text-center">
        <h2 className="font-serif text-3xl mb-4">Jewellery Piece Not Found</h2>
        <p className="text-sm text-[#74685F] mb-6">The jewellery design you are looking for may have been archived.</p>
        <Link
          to="/gold"
          className="px-6 py-3 bg-[#193C32] text-white font-medium text-xs tracking-wider uppercase"
        >
          Explore All Jewellery
        </Link>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const whatsappUrl = generateProductWhatsAppUrl(product, window.location.href);

  // Similar products from live DB first, fallback to static
  const similarProducts = similarDb.length > 0
    ? similarDb
    : PRODUCTS.filter(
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
    <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen pb-24">
      {/* Breadcrumb Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 border-b border-[#EEE2C9] flex items-center justify-between text-xs text-[#74685F]">
        <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-[#C49338] transition-colors">Home</Link>
          <span>/</span>
          <Link
            to={product.metal === 'Gold' ? '/gold' : '/silver'}
            className="hover:text-[#C49338] transition-colors"
          >
            {product.metal} Jewellery
          </Link>
          <span>/</span>
          <span className="text-[#2D211C] truncate max-w-xs">{product.name}</span>
        </div>

        <button
          onClick={() => navigate(-1)}
          className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#C49338] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collection</span>
        </button>
      </div>

      {/* Main Split-Screen Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Image Gallery (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            {/* Primary Large Image */}
            <div className="relative aspect-square overflow-hidden bg-[#F0E7D6] border border-[#EEE2C9] flex items-center justify-center">
              {product.images && product.images.length > 0 && product.images[selectedImage || 0] && !imgError ? (
                <img
                  src={resolveImageUrl(product.images[selectedImage || 0])}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8">
                  {getProductIllustration(product)}
                </div>
              )}

              {/* ID Badge */}
              <div className="absolute top-4 left-4 z-10">
                <span className="bg-white/90 text-[#2D211C] text-xs font-mono font-medium px-3 py-1 border border-[#EEE2C9]">
                  {product.id}
                </span>
              </div>

              {/* Stock Status Badge */}
              <div className="absolute top-4 right-4 z-10">
                <span className="bg-emerald-900/10 text-emerald-800 text-xs font-semibold px-3 py-1 border border-emerald-600/30 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  Available in Showroom
                </span>
              </div>
            </div>

            {/* Thumbnail Row if Multiple Images */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`w-16 h-16 flex-shrink-0 border overflow-hidden transition-all ${
                      selectedImage === idx
                        ? 'border-[#C49338] ring-2 ring-[#C49338]/30'
                        : 'border-[#EEE2C9] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Quality & Assurance Badges */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#EEE2C9] text-center">
              <div className="bg-[#F0E7D6] p-3 border border-[#EEE2C9]">
                <ShieldCheck className="w-5 h-5 text-[#C49338] mx-auto mb-1" />
                <div className="text-[11px] font-semibold text-[#2D211C]">100% BIS Hallmarked</div>
                <div className="text-[9px] text-[#74685F]">Certified Authenticity</div>
              </div>

              <div className="bg-[#F0E7D6] p-3 border border-[#EEE2C9]">
                <Truck className="w-5 h-5 text-[#C49338] mx-auto mb-1" />
                <div className="text-[11px] font-semibold text-[#2D211C]">Insured Delivery</div>
                <div className="text-[9px] text-[#74685F]">Tamper-Proof Box</div>
              </div>

              <div className="bg-[#F0E7D6] p-3 border border-[#EEE2C9]">
                <Award className="w-5 h-5 text-[#C49338] mx-auto mb-1" />
                <div className="text-[11px] font-semibold text-[#2D211C]">Lifetime Karigari</div>
                <div className="text-[9px] text-[#74685F]">Cleaning & Polish</div>
              </div>
            </div>
          </div>

          {/* Right Column: Product Details & Purchase Actions (6 cols) */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#C49338] bg-[#F0E7D6] px-2.5 py-0.5 border border-[#EEE2C9]">
                  {product.category}
                </span>
                <span className="text-xs text-[#74685F]">•</span>
                <span className="text-xs text-[#74685F]">{product.occasion} Wear</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl text-[#2D211C] font-normal leading-snug mb-3">
                {product.name}
              </h1>

              {product.price > 0 && (
                <div className="inline-flex items-baseline gap-2.5 bg-[#F0E7D6] border border-[#DDD4C0] px-4 py-2 rounded-xl mb-4">
                  <span className="font-serif text-2xl font-semibold text-[#193C32]">
                    {formatINR(product.price)}
                  </span>
                  <span className="text-[11px] text-[#74685F] font-sans">
                    Showroom Rate ({product.purity} {product.metal})
                  </span>
                </div>
              )}

              {/* Action Buttons: WhatsApp Enquiry + Add to Wishlist */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-6 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (trackProductView) {
                      // Also record WhatsApp enquiry click
                      fetch(`${API_BASE}/analytics/track`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          type: 'whatsapp_click',
                          productName: product.name,
                          visitorId: localStorage.getItem('tj_visitor_id') || 'direct',
                          deviceType: window.innerWidth < 768 ? 'mobile' : 'desktop',
                        }),
                      }).catch(() => {});
                    }
                  }}
                  className="sm:col-span-8 flex items-center justify-center gap-2.5 py-3.5 px-6 bg-[#193C32] hover:bg-[#142F27] text-white font-medium text-xs tracking-wider uppercase transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`sm:col-span-4 flex items-center justify-center gap-2 py-3.5 px-4 border font-medium text-xs tracking-wider uppercase transition-colors cursor-pointer ${
                    wishlisted
                      ? 'bg-[#C49338] text-white border-[#C49338]'
                      : 'bg-[#F0E7D6] border-[#EEE2C9] text-[#2D211C] hover:border-[#C49338]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current text-white' : ''}`} />
                  <span>{wishlisted ? 'Saved' : 'Wishlist'}</span>
                </button>
              </div>

              {/* Share Button */}
              <div className="flex items-center gap-3 pb-6 border-b border-[#EEE2C9] text-xs text-[#74685F]">
                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 hover:text-[#2D211C] transition-colors cursor-pointer"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
                  <span>{copiedLink ? 'Link Copied to Clipboard!' : 'Share Design'}</span>
                </button>
              </div>
            </div>

            {/* Product Specifications Matrix */}
            <div>
              <h3 className="font-serif text-xl text-[#2D211C] mb-4 font-normal flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C49338]" />
                <span>Jewellery Specifications</span>
              </h3>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-[#F0E7D6] p-3.5 border border-[#EEE2C9]">
                  <span className="text-[#74685F] block mb-1">Precious Metal</span>
                  <span className="text-sm font-medium text-[#2D211C]">{product.metal}</span>
                </div>

                <div className="bg-[#F0E7D6] p-3.5 border border-[#EEE2C9]">
                  <span className="text-[#74685F] block mb-1">Hallmark Purity</span>
                  <span className="text-sm font-medium text-[#C49338]">{product.purity} ({product.purityDescription})</span>
                </div>

                <div className="bg-[#F0E7D6] p-3.5 border border-[#EEE2C9]">
                  <span className="text-[#74685F] block mb-1">Approximate Gross Weight</span>
                  <span className="text-sm font-medium text-[#2D211C] font-mono">{product.weight} grams</span>
                </div>

                <div className="bg-[#F0E7D6] p-3.5 border border-[#EEE2C9]">
                  <span className="text-[#74685F] block mb-1">Occasion</span>
                  <span className="text-sm font-medium text-[#2D211C]">{product.occasion}</span>
                </div>
              </div>

              {/* Stone Details */}
              {product.stoneDetails && (
                <div className="mt-3 bg-[#F0E7D6] p-3.5 border border-[#EEE2C9] text-xs">
                  <span className="text-[#74685F] block mb-1 flex items-center gap-1">
                    <Gem className="w-3.5 h-3.5 text-[#C49338]" />
                    <span>Stone & Embellishment Details</span>
                  </span>
                  <span className="text-sm text-[#2D211C] font-normal leading-relaxed">
                    {product.stoneDetails}
                  </span>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="font-serif text-xl text-[#2D211C] mb-2 font-normal">
                Artisan Story & Craftsmanship
              </h3>
              <p className="text-sm text-[#74685F] leading-relaxed font-light">
                {product.description}
              </p>
            </div>
          </div>
        </div>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <div className="mt-20 pt-10 border-t border-[#EEE2C9]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#2D211C] font-normal">
                  Similar Creations
                </h2>
              </div>
              <Link
                to={product.metal === 'Gold' ? '/gold' : '/silver'}
                className="text-xs text-[#C49338] hover:text-[#2D211C] flex items-center gap-1"
              >
                <span>View Full Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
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
