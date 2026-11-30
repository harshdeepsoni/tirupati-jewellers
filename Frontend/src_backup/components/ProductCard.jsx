import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { formatINR, generateProductWhatsAppUrl } from '../utils/priceCalculator';

/**
 * ProductCard — Exact Aurelia reference design:
 * - Warm sand (#E8E2CC) square image block
 * - Clean serif product name below
 * - Muted purity/metal subtitle
 * - Bold price in bark/dark brown
 * - Minimal wishlist & cart icon on hover
 */
const ProductCard = ({ product }) => {
  const { isInWishlist, toggleWishlist, addToCart } = useWishlist();
  const wishlisted = isInWishlist(product.id);

  return (
    <div className="group flex flex-col text-left">

      {/* ── IMAGE BLOCK — warm sand background, square (Aurelia style) ── */}
      <div className="relative aspect-square w-full bg-[#E8E2CC] border border-[#DDD6C0] overflow-hidden transition-all duration-500 group-hover:border-[#C9B88A] group-hover:shadow-card-hover">
        
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            loading="lazy"
          />
          {/* Secondary image on hover */}
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt={`${product.name} – alternate view`}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-700"
              loading="lazy"
            />
          )}
        </Link>

        {/* Badge: Bestseller */}
        {product.isBestSeller && (
          <span className="absolute top-2.5 left-2.5 bg-[#1A3025] text-[#E8DFC8] text-[9px] font-sans font-semibold tracking-[0.18em] uppercase px-2.5 py-[3px] z-10">
            BESTSELLER
          </span>
        )}
        {product.isNewArrival && !product.isBestSeller && (
          <span className="absolute top-2.5 left-2.5 bg-[#B8870B] text-white text-[9px] font-sans font-semibold tracking-[0.18em] uppercase px-2.5 py-[3px] z-10">
            NEW
          </span>
        )}

        {/* Action icons — appear on hover */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {/* Wishlist */}
          <button
            onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}
            aria-label={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm backdrop-blur-sm ${
              wishlisted
                ? 'bg-[#B8870B] text-white'
                : 'bg-white/85 text-[#2A2420] hover:text-[#B8870B]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
          {/* Add to Cart */}
          <button
            onClick={(e) => { e.preventDefault(); addToCart(product, 1); }}
            aria-label="Add to Cart"
            className="w-8 h-8 rounded-full bg-white/85 hover:bg-[#1A3025] text-[#2A2420] hover:text-white flex items-center justify-center transition-all shadow-sm backdrop-blur-sm"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick-view strip on hover — Aurelia style */}
        <Link
          to={`/product/${product.id}`}
          className="absolute inset-x-0 bottom-0 py-2 bg-[#1A3025] text-[#E8DFC8] text-[10px] font-sans tracking-[0.2em] uppercase text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-medium"
        >
          View Details
        </Link>
      </div>

      {/* ── TEXT INFO — below image, Aurelia wireframe layout ── */}
      <div className="pt-3 space-y-0.5">
        <Link to={`/product/${product.id}`}>
          <h4 className="font-serif text-[15px] sm:text-base text-[#1E1A16] group-hover:text-[#B8870B] transition-colors font-normal leading-snug line-clamp-1">
            {product.name}
          </h4>
        </Link>
        <p className="text-[11px] text-[#6E6558] font-sans font-light">
          {product.purity} {product.metal}{product.weight ? ` • ${product.weight} g` : ''}
        </p>
        <p className="text-[13px] font-sans font-semibold text-[#1E1A16] pt-0.5">
          {formatINR(product.price)}
        </p>
      </div>
    </div>
  );
};

export default ProductCard;
