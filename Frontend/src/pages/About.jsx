import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Gem, Award, Store, HeartHandshake, Sparkles, ArrowRight } from 'lucide-react';
import { STORE_CONTACT } from '../utils/priceCalculator';

const About = () => {
  return (
    <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen pb-24">
      {/* Hero Header */}
      <div className="relative py-14 sm:py-16 bg-[#F0E7D6] border-b border-[#EEE2C9] text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-[#C49338] text-[11px] font-semibold tracking-widest uppercase mb-3 px-3.5 py-1 bg-white/70 border border-[#DDD4C0]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TIRUPATI JEWELLERS</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl text-[#2D211C] mb-3 font-normal">
            Where Elegance <span className="italic font-light">Meets Tradition</span>
          </h1>

          <p className="text-sm sm:text-base text-[#74685F] leading-relaxed max-w-2xl mx-auto font-light">
            Honoring the magnificent heritage of Indian goldsmithing and fine silver artistry. Welcome to Tirupati Jewellers.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-12 max-w-3xl space-y-4 text-left">
            <span className="text-[11px] font-sans tracking-[0.25em] text-[#C49338] uppercase font-semibold">
              Our Brand Philosophy
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2D211C] font-normal">
              Jewellery Crafted with Reverence & Purity
            </h2>
            <p className="text-sm sm:text-base text-[#74685F] leading-relaxed font-light">
              At Tirupati Jewellers, we believe fine jewellery is an eternal thread connecting generations. From the sacred moment of a wedding day to cherished festival milestones, our pieces embody blessings, memories, and regal beauty.
            </p>
            <p className="text-sm sm:text-base text-[#74685F] leading-relaxed font-light">
              We specialize in royal Indian bridal jewellery, intricately crafted 22K hallmark gold necklaces, temple art, and a comprehensive collection of 925 sterling silver anklets, payal, pure 999 coins, and sacred devotional idols.
            </p>
          </div>
        </div>

        {/* Commitment to Quality & Purity */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-sans tracking-[0.25em] text-[#C49338] uppercase font-semibold block mb-1">
              Our Core Pillars
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2D211C] font-normal">
              Our Commitment to Quality & Clarity
            </h2>
            <p className="text-xs sm:text-sm text-[#74685F] mt-2 font-light">
              We adhere to strict standards of metal hallmarking and transparent customer communication.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="bg-[#F0E7D6] p-7 border border-[#EEE2C9]">
              <div className="w-12 h-12 bg-white flex items-center justify-center text-[#C49338] mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-[#2D211C] mb-2 font-normal">Certified Hallmarking</h3>
              <p className="text-xs text-[#74685F] leading-relaxed font-light">
                All gold ornaments are stamped with government-authorized BIS Hallmarking (916 for 22K and 750 for 18K), guaranteeing verified purity.
              </p>
            </div>

            <div className="bg-[#F0E7D6] p-7 border border-[#EEE2C9]">
              <div className="w-12 h-12 bg-white flex items-center justify-center text-[#C49338] mb-4">
                <Gem className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-[#2D211C] mb-2 font-normal">Authentic Sterling Silver</h3>
              <p className="text-xs text-[#74685F] leading-relaxed font-light">
                Our silver creations are authenticated in 92.5% sterling silver for fine ornaments, and 99.9% fine silver for devotional coins and sacred idols.
              </p>
            </div>

            <div className="bg-[#F0E7D6] p-7 border border-[#EEE2C9]">
              <div className="w-12 h-12 bg-white flex items-center justify-center text-[#C49338] mb-4">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-[#2D211C] mb-2 font-normal">Transparent Experience</h3>
              <p className="text-xs text-[#74685F] leading-relaxed font-light">
                Every purchase includes clear documentation of net weight, gross weight, metal rate, making charges, and applicable taxes.
              </p>
            </div>
          </div>
        </div>

        {/* Showroom Experience */}
        <div className="bg-[#F0E7D6] p-8 sm:p-10 border border-[#EEE2C9] text-left">
          <div className="max-w-2xl mb-6">
            <span className="text-[11px] font-sans tracking-[0.25em] text-[#C49338] uppercase font-semibold block mb-1">
              Visit Our Boutique
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#2D211C] mb-2 font-normal">
              The Showroom Experience
            </h2>
            <p className="text-sm text-[#74685F] leading-relaxed font-light">
              Step inside our serene showroom for a personalized consultation. Relax in our private bridal viewing lounge while our jewellery advisors assist you in choosing the perfect piece.
            </p>
          </div>

          <div className="pt-4 border-t border-[#EEE2C9] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-[#74685F]">
              Location: {STORE_CONTACT.address}
            </span>
            <Link
              to="/contact"
              className="px-6 py-2.5 bg-[#193C32] hover:bg-[#142F27] text-white font-medium text-xs uppercase tracking-wider transition-colors"
            >
              Get Directions & Contact
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
