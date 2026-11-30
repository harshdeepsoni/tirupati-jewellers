import React from 'react';
import { Link } from 'react-router-dom';

/**
 * CategoryCard — Exact Aurelia reference design:
 * - Square warm sand (#E8E2CC) image block
 * - Clean serif category name centered below (no overlay, no badge)
 */
const CategoryCard = ({ category }) => {
  const targetUrl =
    category.metal === 'Gold'
      ? `/gold?category=${encodeURIComponent(category.name)}`
      : `/silver?category=${encodeURIComponent(category.name)}`;

  // Strip "Gold " / "Silver " prefix for clean display (matches Aurelia: "Rings", "Necklaces")
  const displayName =
    category.displayName ||
    category.name.replace(/^Gold\s+/i, '').replace(/^Silver\s+/i, '');

  return (
    <Link to={targetUrl} className="group block text-center">

      {/* Square image block — warm sand background, Aurelia-exact */}
      <div className="relative aspect-square w-full bg-[#E8E2CC] border border-[#DDD6C0] overflow-hidden transition-all duration-500 group-hover:border-[#C9B88A] group-hover:shadow-card">
        <img
          src={category.image}
          alt={category.name}
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          loading="lazy"
        />
        {/* Very subtle dark overlay on hover to lift gold border contrast */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
      </div>

      {/* Category name — serif, below the card, Aurelia style */}
      <h3 className="font-serif text-[16px] sm:text-[18px] text-[#1E1A16] group-hover:text-[#B8870B] transition-colors duration-300 font-normal mt-3 tracking-wide">
        {displayName}
      </h3>
    </Link>
  );
};

export default CategoryCard;
