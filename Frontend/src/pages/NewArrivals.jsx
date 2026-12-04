import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getNewArrivals } from '../data/products';
import { API_BASE } from '../config/api';

const NewArrivals = () => {
  const staticProducts = getNewArrivals();
  const [products, setProducts] = useState(staticProducts);

  useEffect(() => {
    fetch(`${API_BASE}/products?isNewArrival=true`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data && data.products && data.products.length > 0) {
          const mapped = data.products.map((p) => ({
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
            occasion: p.occasion || 'New Season',
            isNewArrival: true,
            isBestSeller: !!p.isBestSeller,
            isFeatured: !!p.isFeatured,
            inStock: p.inStock,
            images: p.images && p.images.length > 0 ? p.images : p.thumbnailImage ? [p.thumbnailImage] : [],
            description: p.description,
          }));

          // Merge DB products with static ones (deduping by ID)
          const seen = new Set();
          const merged = [];
          for (const item of [...mapped, ...staticProducts]) {
            if (!seen.has(item.id)) {
              seen.add(item.id);
              merged.push(item);
            }
          }
          setProducts(merged);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-[#FAF7F2] text-[#2A2420] min-h-screen pb-24">
      {/* Header Banner in Warm Sand */}
      <div className="py-16 sm:py-20 bg-[#F5ECE0] border-b border-[#E8DEC8] text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-[#B39768] text-xs font-semibold tracking-widest uppercase mb-3 px-3.5 py-1 rounded-full bg-white/70 border border-[#DDD4C0]">
            <Sparkles className="w-3.5 h-3.5 text-[#B8860B]" />
            <span>Fresh From Ateliers</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl text-[#1E1A16] font-normal mb-4">
            New <span className="italic font-light">Arrivals</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#6E6558] font-light leading-relaxed">
            Discover our newest handcrafted 22K hallmarked gold suites, polki chokers, and fine silver creations just released this season.
          </p>
        </div>
      </div>

      {/* Products Grid in Warm Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} variant="light" />
          ))}
        </div>
      </div>
    </div>
  );
};

export default NewArrivals;
