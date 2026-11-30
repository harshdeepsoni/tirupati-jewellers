import React from 'react';
import { Award, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { getBestSellers } from '../data/products';

const BestSellers = () => {
  const bestProducts = getBestSellers();

  return (
    <div className="bg-[#FAF7F2] text-[#2A2420] min-h-screen pb-24">
      {/* Header Banner in Warm Sand */}
      <div className="py-16 sm:py-20 bg-[#F5ECE0] border-b border-[#E8DEC8] text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-[#B39768] text-xs font-semibold tracking-widest uppercase mb-3 px-3.5 py-1 rounded-full bg-white/70 border border-[#DDD4C0]">
            <Award className="w-3.5 h-3.5 text-[#B8860B]" />
            <span>Most Coveted Masterpieces</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl text-[#1E1A16] font-normal mb-4">
            Best <span className="italic font-light">Sellers</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#6E6558] font-light leading-relaxed">
            The most beloved and cherished designs by our patrons across India, featuring royal polki bridal chokers, timeless 22K gold kadas, and celestial silver payals.
          </p>
        </div>
      </div>

      {/* Products Grid in Warm Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {bestProducts.map((product) => (
            <ProductCard key={product.id} product={product} variant="light" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default BestSellers;
