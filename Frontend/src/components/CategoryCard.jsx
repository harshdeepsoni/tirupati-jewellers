import React from 'react';
import { Link } from 'react-router-dom';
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
 * CategoryCard matching reference screenshot exactly:
 * - Square beige card background (#F0E7D6)
 * - Centered golden line-art illustration
 * - Category name underneath in serif font
 */
const CategoryCard = ({ category, metal = 'gold' }) => {
  const renderIcon = () => {
    switch (category.id) {
      case 'rings':
        return <RingIcon className="w-1/2 h-1/2 max-w-[130px] max-h-[130px]" />;
      case 'necklaces':
      case 'chains':
      case 'mangalsutra':
        return <NecklaceIcon className="w-3/5 h-3/5 max-w-[150px] max-h-[150px]" />;
      case 'earrings':
        return <EarringsIcon className="w-1/2 h-1/2 max-w-[130px] max-h-[130px]" />;
      case 'bangles':
        return <BanglesIcon className="w-1/2 h-1/2 max-w-[130px] max-h-[130px]" />;
      case 'bridal':
        return <BridalIcon className="w-1/2 h-1/2 max-w-[130px] max-h-[130px]" />;
      case 'kada':
        return <KadaIcon className="w-1/2 h-1/2 max-w-[130px] max-h-[130px]" />;
      case 'payal':
        return <PayalIcon className="w-1/2 h-1/2 max-w-[130px] max-h-[130px]" />;
      case 'coins':
      case 'pooja':
      case 'idols':
        return <CoinIcon className="w-1/2 h-1/2 max-w-[130px] max-h-[130px]" />;
      default:
        return <RingIcon className="w-1/2 h-1/2 max-w-[130px] max-h-[130px]" />;
    }
  };

  return (
    <Link
      to={`/${metal}?category=${encodeURIComponent(category.displayName || category.name)}`}
      id={`category-${metal}-${category.id}`}
      className="flex flex-col items-center group cursor-pointer"
    >
      {/* 1. Square Beige Background Card (#F0E7D6) with Pure Jewelry Product Shot */}
      <div className="relative aspect-square w-full bg-[#F0E7D6] rounded-xl overflow-hidden border border-[#EEE2C9] transition-all duration-300 group-hover:border-[#C49338]/70 group-hover:shadow-md">
        {category.image ? (
          <img
            src={category.image}
            alt={`${category.displayName || category.name} - Tirupati Jewellers`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-6">
            {renderIcon()}
          </div>
        )}
      </div>

      {/* 2. Category Name Underneath */}
      <h3 className="font-serif text-[16px] sm:text-[18px] text-[#2D211C] group-hover:text-[#C49338] transition-colors mt-3 font-normal tracking-wide">
        {category.displayName || category.name}
      </h3>
    </Link>
  );
};

export default CategoryCard;
