import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Check } from 'lucide-react';

import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import NecklaceIllustration from '../components/NecklaceIllustration';
import PriceCalculator from '../components/PriceCalculator';

import { getBestSellers } from '../data/products';
import { STORE_CONTACT, formatINR } from '../utils/priceCalculator';

const Home = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const bestsellers = getBestSellers().slice(0, 4);

  // 4 Category Cards matching the reference layout
  const mainCategories = [
    {
      id: 'rings',
      name: 'Gold Rings',
      displayName: 'Rings',
      metal: 'Gold',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=85&w=800&auto=format&fit=crop',
    },
    {
      id: 'necklaces',
      name: 'Gold Necklaces',
      displayName: 'Necklaces',
      metal: 'Gold',
      image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=85&w=800&auto=format&fit=crop',
    },
    {
      id: 'earrings',
      name: 'Gold Earrings',
      displayName: 'Earrings',
      metal: 'Gold',
      image: 'https://images.unsplash.com/photo-1748799026161-258b0d19f017?q=85&w=800&auto=format&fit=crop',
    },
    {
      id: 'bangles',
      name: 'Gold Bangles',
      displayName: 'Bangles',
      metal: 'Gold',
      image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=85&w=800&auto=format&fit=crop',
    },
  ];

  // 3 Customer Testimonials
  const reviews = [
    {
      id: 1,
      text: "The bridal polki necklace set had an unmistakable royal weight and finish. It became the centerpiece of my wedding day.",
      name: 'Radhika Singhania',
      city: 'Jaipur',
      stars: 5,
    },
    {
      id: 2,
      text: 'Transparent bullion benchmark rates, 100% BIS hallmarking and seamless WhatsApp customer service. Exceptional trust.',
      name: 'Vikramaditya Rathore',
      city: 'Udaipur',
      stars: 5,
    },
    {
      id: 3,
      text: 'Delivered in a secure armored vault box with GST invoice and hallmarking certificate. Unmatched artistry and finishing.',
      name: 'Meenakshi Sundaram',
      city: 'Bangalore',
      stars: 5,
    },
  ];

  const customWhatsAppUrl = `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${encodeURIComponent(
    'Hello Tirupati Jewellers, I have a custom jewellery design idea. I would like a consultation with your master karigar.'
  )}`;

  const videoCallWhatsAppUrl = `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${encodeURIComponent(
    'Hello Tirupati Jewellers, I would like to book a private live video call to view your latest wedding jewellery collection.'
  )}`;

  return (
    <div className="bg-[#FAF7F2] text-[#2A2420] min-h-screen">
      
      {/* ═════════════════════════════════════════════════════════════════════
          SECTION 1: HERO VIEWPORT (EXACT MATCH TO media_1794821808410_2e14c0c0.png)
          Left 50%: #FAF7F2 (light ivory) with headline & CTAs
          Right 50%: #EADEC7 (solid warm sand) with centered gold necklace pendant
          Full-viewport height: exactly what the user sees when opening!
          ═════════════════════════════════════════════════════════════════════ */}
      <section className="w-full min-h-[calc(100vh-112px)] flex items-stretch border-b border-[#E8DEC8]">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2">
          
          {/* ── LEFT HALF: Background #FAF7F2 ── */}
          <div className="bg-[#FAF7F2] flex flex-col justify-center px-6 sm:px-12 lg:px-20 xl:px-24 py-16 lg:py-24 text-left">
            <div className="max-w-xl">
              {/* Tag: NEW WEDDING COLLECTION */}
              <span className="block text-[11px] sm:text-xs font-sans tracking-[0.25em] text-[#B39768] uppercase font-semibold mb-4 sm:mb-6">
                NEW WEDDING COLLECTION
              </span>

              {/* Headline: Jewellery that tells / your story */}
              <h1 className="font-serif text-[42px] sm:text-[54px] lg:text-[64px] text-[#2A2420] font-normal leading-[1.08] tracking-tight mb-5 sm:mb-6">
                Jewellery that tells <br />
                <span className="italic font-light">your story</span>
              </h1>

              {/* Description */}
              <p className="text-[13px] sm:text-[15px] text-[#6E6558] font-sans font-light leading-[1.8] max-w-md mb-8 sm:mb-10">
                Handcrafted gold and diamond pieces, made for the <br className="hidden sm:inline" />
                moments you remember forever.
              </p>

              {/* Buttons: Shop Collection & Book Video Call */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  to="/gold"
                  className="px-8 py-3.5 bg-[#1E352B] hover:bg-[#15251E] text-[#FAF7F2] font-sans text-xs tracking-wider uppercase font-medium text-center transition-colors shadow-sm"
                >
                  Shop Collection
                </Link>

                <a
                  href={videoCallWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-8 py-3.5 bg-white hover:bg-[#FAF7F2] text-[#2A2420] font-sans text-xs tracking-wider uppercase font-medium text-center border border-[#2A2420] transition-colors"
                >
                  Book Video Call
                </a>
              </div>
            </div>
          </div>

          {/* ── RIGHT HALF: Background #EADEC7 (Solid warm sand beige) ── */}
          <div className="bg-[#EADEC7] flex items-center justify-center p-8 sm:p-14 lg:p-20 min-h-[380px] lg:min-h-full">
            <NecklaceIllustration className="w-full max-w-[320px] sm:max-w-[380px] lg:max-w-[440px] h-auto drop-shadow-sm transition-transform duration-700 hover:scale-105" />
          </div>

        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════════════════
          SECTION 2: SHOP BY CATEGORY (Same Warm Theme)
          ═════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2] border-b border-[#E8DEC8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 text-center">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1E1A16] font-normal mb-12 tracking-tight">
            Shop by Category
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
            {mainCategories.map((category) => (
              <CategoryCard key={category.id} category={category} variant="minimal" />
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════════════════
          SECTION 3: BESTSELLERS
          ═════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2] border-b border-[#E8DEC8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between mb-10 pb-3 border-b border-[#E8DEC8]">
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1E1A16] font-normal tracking-tight">
              Bestsellers
            </h2>
            <Link
              to="/best-sellers"
              className="text-xs sm:text-sm font-sans tracking-wide text-[#1E1A16] hover:text-[#B8860B] flex items-center gap-1 transition-colors font-medium"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {bestsellers.map((product) => (
              <ProductCard key={product.id} product={product} variant="light" />
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════════════════
          SECTION 4: TRUST & FEATURE STRIP (Dark Green #1E352B)
          ═════════════════════════════════════════════════════════════════════ */}
      <section className="py-12 bg-[#1E352B] text-white border-b border-[#E8DEC8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center sm:text-left">
            <div className="space-y-1">
              <h4 className="font-serif text-lg sm:text-xl text-[#FAF7F2] font-normal">
                BIS Hallmarked
              </h4>
              <p className="text-xs text-[#A5BAAF] font-sans font-light">
                Every piece is purity certified
              </p>
            </div>

            <div className="space-y-1">
              <h4 className="font-serif text-lg sm:text-xl text-[#FAF7F2] font-normal">
                Insured Delivery
              </h4>
              <p className="text-xs text-[#A5BAAF] font-sans font-light">
                Safe shipping across India
              </p>
            </div>

            <div className="space-y-1">
              <h4 className="font-serif text-lg sm:text-xl text-[#FAF7F2] font-normal">
                Easy Returns
              </h4>
              <p className="text-xs text-[#A5BAAF] font-sans font-light">
                15-day return and exchange
              </p>
            </div>

            <div className="space-y-1">
              <h4 className="font-serif text-lg sm:text-xl text-[#FAF7F2] font-normal">
                Secure Payment
              </h4>
              <p className="text-xs text-[#A5BAAF] font-sans font-light">
                UPI, cards, NetBanking, COD
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════════════════
          SECTION 5: CUSTOM DESIGN (Apna design, hamare karigar)
          ═════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2] border-b border-[#E8DEC8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] bg-[#EADEC7] border border-[#DDD4C0] overflow-hidden group">
                <img
                  src="https://images.unsplash.com/photo-1531995811006-35cb42e1a022?q=85&w=1200&auto=format&fit=crop"
                  alt="Tirupati Jewellers Master Karigar Atelier"
                  className="w-full h-full object-cover object-center transform transition-transform duration-1000 ease-out group-hover:scale-105"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4 text-left">
              <span className="block text-xs font-sans tracking-[0.25em] text-[#B39768] uppercase font-semibold">
                CUSTOM DESIGN
              </span>

              <h2 className="font-serif text-3xl sm:text-5xl text-[#1E1A16] font-normal leading-tight">
                Apna design, <br />
                <span className="italic font-light">hamare karigar</span>
              </h2>

              <p className="text-xs sm:text-sm text-[#6E6558] font-sans font-light leading-relaxed">
                Have a unique bridal or family heirloom idea? Share your photo, sketch, or design inspiration with our third-generation master karigars. We will handcraft it with 100% BIS 916 pure gold, certified natural diamonds, and complete weight transparency.
              </p>

              <div className="pt-2">
                <a
                  href={customWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#1E352B] hover:bg-[#15251E] text-white font-sans text-xs tracking-wider uppercase transition-colors font-medium shadow-sm"
                >
                  <span>Get Custom Quote</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════════════════
          SECTION 6: HAPPY CUSTOMERS
          ═════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2] border-b border-[#E8DEC8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 text-center">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1E1A16] font-normal mb-12 tracking-tight">
            Happy Customers
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-left">
            {reviews.map((r) => (
              <div 
                key={r.id} 
                className="bg-[#EADEC7]/60 border border-[#DDD4C0] p-6 sm:p-8 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#B8860B] mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#B8860B]" />
                    ))}
                  </div>

                  <p className="font-serif text-base sm:text-lg text-[#2C2723] leading-relaxed italic mb-6">
                    "{r.text}"
                  </p>
                </div>

                <div className="pt-4 border-t border-[#DED4C5]">
                  <h4 className="font-serif text-sm font-semibold text-[#1E1A16]">{r.name}</h4>
                  <p className="text-[11px] text-[#7A726A] font-sans mt-0.5">
                    {r.city}, India
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════════════════
          SECTION 7: NEWSLETTER (Get 10% off your first order)
          ═════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-[#F5ECE0] border-b border-[#E8DEC8] text-center">
        <div className="max-w-xl mx-auto px-5 sm:px-8">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1E1A16] font-normal mb-2 tracking-tight">
            Get 10% off your first order
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6558] font-sans font-light mb-8">
            Join for new designs and festival offers.
          </p>

          {subscribed ? (
            <div className="p-4 bg-[#1E352B] text-white text-xs font-sans inline-flex items-center gap-2">
              <Check className="w-4 h-4 text-[#C5A05A]" />
              <span>Thank you! Your 10% discount code has been sent.</span>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); if (email.trim()) setSubscribed(true); }} className="flex flex-col sm:flex-row items-stretch justify-center gap-2 max-w-md mx-auto">
              <input
                type="email"
                required
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-white text-sm text-[#1E1A16] px-4 py-3 border border-[#DDD4C0] focus:outline-none focus:border-[#1E352B] rounded-none shadow-sm"
              />
              <button
                type="submit"
                className="px-8 py-3 bg-[#1E352B] hover:bg-[#15251E] text-white font-sans text-xs tracking-wider uppercase transition-colors font-medium rounded-none shadow-md"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ═════════════════════════════════════════════════════════════════════
          SECTION 8: LIVE BULLION CALCULATOR
          ═════════════════════════════════════════════════════════════════════ */}
      <section className="py-16 sm:py-20 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="block text-xs font-sans tracking-[0.25em] text-[#B39768] uppercase font-semibold mb-1">
              TRANSPARENT VALUATION
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#1E1A16] font-normal">
              Gold & Silver Live Rate Calculator
            </h3>
          </div>
          <PriceCalculator embedded={true} />
        </div>
      </section>

    </div>
  );
};

export default Home;
