import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { formatINR, resolveImageUrl } from '../utils/priceCalculator';
import { 
  NecklaceIcon, 
  RingIcon, 
  EarringsIcon, 
  BanglesIcon,
  BridalIcon,
  KadaIcon,
  PayalIcon,
  CoinIcon
} from './JewelleryIllustrations';

/**
 * ProductCard matching reference wireframe style:
 * - Square beige card background (#F0E7D6)
 * - Centered gold line-art jewellery illustration (no photos, no zoom)
 * - Product name underneath
 * - Metal & purity / weight underneath
 * - Price removed as requested
 */
export const getProductIllustration = (product, illustrationType) => {
  const type = (illustrationType || product?.type || product?.categorySlug || product?.category || '').toLowerCase();

  if (type.includes('ring')) {
    return <RingIcon className="w-1/2 h-1/2 max-w-[120px] max-h-[120px]" />;
  }
  if (type.includes('necklace') || type.includes('haar') || type.includes('chain') || type.includes('mangalsutra') || type.includes('pendant')) {
    return <NecklaceIcon className="w-3/5 h-3/5 max-w-[140px] max-h-[140px]" />;
  }
  if (type.includes('earring') || type.includes('jhumka') || type.includes('chandbali')) {
    return <EarringsIcon className="w-1/2 h-1/2 max-w-[120px] max-h-[120px]" />;
  }
  if (type.includes('bridal')) {
    return <BridalIcon className="w-1/2 h-1/2 max-w-[120px] max-h-[120px]" />;
  }
  if (type.includes('kada')) {
    return <KadaIcon className="w-1/2 h-1/2 max-w-[120px] max-h-[120px]" />;
  }
  if (type.includes('payal') || type.includes('anklet') || type.includes('bichhiya')) {
    return <PayalIcon className="w-1/2 h-1/2 max-w-[120px] max-h-[120px]" />;
  }
  if (type.includes('coin') || type.includes('pooja') || type.includes('idol') || type.includes('bullion')) {
    return <CoinIcon className="w-1/2 h-1/2 max-w-[120px] max-h-[120px]" />;
  }
  if (type.includes('bangle') || type.includes('bracelet')) {
    return <BanglesIcon className="w-1/2 h-1/2 max-w-[120px] max-h-[120px]" />;
  }
  return <RingIcon className="w-1/2 h-1/2 max-w-[120px] max-h-[120px]" />;
};

const ProductCard = ({ product, illustrationType }) => {
  const { isInWishlist, toggleWishlist, addToCart } = useWishlist();
  const wishlisted = isInWishlist(product.id);
  const primaryImage = product.images?.[0] || product.thumbnailImage || '';
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [primaryImage]);

  const renderIllustration = () => getProductIllustration(product, illustrationType);

  return (
    <div className="flex flex-col text-left group">
      {/* 1. Large Beige Background Card (#F0E7D6) */}
      <div className="relative aspect-square w-full bg-[#F0E7D6] flex items-center justify-center overflow-hidden transition-colors duration-200 group-hover:bg-[#ECE1CD]">
        <Link to={`/product/${product.id}`} className="w-full h-full block overflow-hidden">
          {primaryImage && !imgError ? (
            <img
              src={resolveImageUrl(primaryImage)}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6">
              {renderIllustration()}
            </div>
          )}
        </Link>

        {/* Action icons on hover */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product);
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors shadow-sm cursor-pointer ${
              wishlisted ? 'bg-[#C49338] text-white' : 'bg-white text-[#2D211C] hover:text-[#C49338]'
            }`}
            title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addToCart(product, 1);
            }}
            className="w-7 h-7 rounded-full bg-white hover:bg-[#193C32] text-[#2D211C] hover:text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
            title="Add to Cart"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Text Content Underneath (Name, Purity/Weight & Price) */}
      <div className="pt-3 space-y-0.5 text-left">
        <Link to={`/product/${product.id}`} className="hover:text-[#C49338] transition-colors">
          <h4 className="font-serif text-[14px] sm:text-[15px] text-[#2D211C] font-normal leading-snug line-clamp-1">
            {product.name}
          </h4>
        </Link>
        <p className="text-[11px] text-[#74685F] font-sans font-light">
          {product.purity || '22K'} {product.metal} {product.weight ? `• ${product.weight} g` : ''}
        </p>
        {product.price > 0 && (
          <p className="text-[13px] font-serif font-semibold text-[#193C32] pt-0.5">
            {formatINR(product.price)}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
