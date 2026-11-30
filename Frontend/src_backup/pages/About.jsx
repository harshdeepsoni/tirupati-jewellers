import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Gem, Award, Store, HeartHandshake, Sparkles, ArrowRight } from 'lucide-react';
import { STORE_CONTACT } from '../utils/priceCalculator';

const About = () => {
  return (
    <div className="bg-[#0B0B0B] text-[#F5F1E8] min-h-screen pb-24">
      {/* Hero Header */}
      <div className="relative py-24 bg-gradient-to-b from-[#151515] to-[#0B0B0B] border-b border-[#D4AF6E]/20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-[#D4AF6E] text-xs font-semibold tracking-widest uppercase mb-4 px-4 py-1 rounded-full bg-[#1C180E] border border-[#D4AF6E]/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>TIRUPATI JEWELLERS</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl text-[#F5F1E8] mb-6">
            Where Elegance <br />
            <span className="text-gold-gradient font-semibold">Meets Tradition</span>
          </h1>

          <p className="text-base sm:text-lg text-[#A7A7A7] leading-relaxed max-w-2xl mx-auto">
            Honoring the magnificent heritage of Indian goldsmithing and fine silver artistry. Welcome to Tirupati Jewellers.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-24">
        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs text-[#D4AF6E] uppercase tracking-widest font-semibold">
              Our Brand Philosophy
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#F5F1E8]">
              Jewellery Crafted with <span className="text-gold-gradient font-medium">Reverence & Purity</span>
            </h2>
            <p className="text-sm sm:text-base text-[#A7A7A7] leading-relaxed">
              At Tirupati Jewellers, we believe fine jewellery is an eternal thread connecting generations. From the sacred moment of a wedding day to cherished festival milestones, our pieces embody blessings, memories, and regal beauty.
            </p>
            <p className="text-sm sm:text-base text-[#A7A7A7] leading-relaxed">
              We specialize in royal Indian bridal jewellery, intricately crafted 22K hallmark gold necklaces, temple art, and a comprehensive collection of 925 sterling silver anklets, payal, pure 999 coins, and sacred devotional idols.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-[#D4AF6E]/30 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1748798856811-6a9a2941f685?q=80&w=1200&auto=format&fit=crop"
                alt="Tirupati Jewellers Real Model Craftsmanship"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-xs font-mono text-[#D4AF6E] bg-black/70 p-2 rounded border border-white/10">
                [Actual Showroom Photo Placeholder]
              </div>
            </div>
          </div>
        </div>

        {/* Commitment to Quality & Purity */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="text-xs text-[#D4AF6E] uppercase tracking-widest font-semibold mb-2">
              Our Core Pillars
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#F5F1E8]">
              Our Commitment to <span className="text-gold-gradient font-semibold">Quality & Clarity</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#A7A7A7] mt-2">
              We adhere to strict standards of metal hallmarking and transparent customer communication.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#151515] p-8 rounded-2xl border border-[#D4AF6E]/20 text-center">
              <div className="w-14 h-14 rounded-full bg-[#1E1B13] border border-[#D4AF6E]/40 flex items-center justify-center text-[#D4AF6E] mx-auto mb-5">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-xl text-[#F5F1E8] mb-2">Certified Hallmarking</h3>
              <p className="text-xs text-[#A7A7A7] leading-relaxed">
                All gold ornaments are stamped with government-authorized BIS Hallmarking (916 for 22K and 750 for 18K), guaranteeing verified purity.
              </p>
            </div>

            <div className="bg-[#151515] p-8 rounded-2xl border border-[#D4AF6E]/20 text-center">
              <div className="w-14 h-14 rounded-full bg-[#1E1B13] border border-[#D4AF6E]/40 flex items-center justify-center text-[#D4AF6E] mx-auto mb-5">
                <Gem className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-xl text-[#F5F1E8] mb-2">Authentic Sterling Silver</h3>
              <p className="text-xs text-[#A7A7A7] leading-relaxed">
                Our silver creations are authenticated in 92.5% sterling silver for fine ornaments, and 99.9% fine silver for devotional coins and sacred idols.
              </p>
            </div>

            <div className="bg-[#151515] p-8 rounded-2xl border border-[#D4AF6E]/20 text-center">
              <div className="w-14 h-14 rounded-full bg-[#1E1B13] border border-[#D4AF6E]/40 flex items-center justify-center text-[#D4AF6E] mx-auto mb-5">
                <HeartHandshake className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-xl text-[#F5F1E8] mb-2">Transparent Experience</h3>
              <p className="text-xs text-[#A7A7A7] leading-relaxed">
                Every purchase includes clear documentation of net weight, gross weight, metal rate, making charges, and applicable taxes.
              </p>
            </div>
          </div>
        </div>

        {/* Showroom Experience Gallery Section */}
        <div className="bg-[#121212] p-8 sm:p-12 rounded-3xl border border-[#D4AF6E]/20">
          <div className="max-w-3xl mb-8">
            <div className="text-xs text-[#D4AF6E] uppercase tracking-widest font-semibold mb-1">
              Visit Our Boutique
            </div>
            <h2 className="font-serif text-3xl text-[#F5F1E8] mb-3">
              The Showroom Experience
            </h2>
            <p className="text-sm text-[#A7A7A7] leading-relaxed">
              Step inside our serene showroom for a personalized consultation. Relax in our private bridal viewing lounge while our jewellery advisors assist you in choosing the perfect piece.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#181818] border border-white/10 relative">
              <img
                src="https://images.unsplash.com/photo-1748799026161-258b0d19f017?q=80&w=800&auto=format&fit=crop"
                alt="Bridal suite consultation with bride model"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 text-[10px] font-mono text-[#D4AF6E] bg-black/80 px-2 py-0.5 rounded">
                Bridal Viewing Lounge Placeholder
              </span>
            </div>

            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#181818] border border-white/10 relative">
              <img
                src="https://images.unsplash.com/photo-1755931450085-0aad773b467c?q=80&w=800&auto=format&fit=crop"
                alt="Royal groom consultation view"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 text-[10px] font-mono text-[#D4AF6E] bg-black/80 px-2 py-0.5 rounded">
                Groom & Men's Lounge Placeholder
              </span>
            </div>

            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#181818] border border-white/10 relative">
              <img
                src="https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=800&auto=format&fit=crop"
                alt="Artisan trial and sizing"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-2 left-2 text-[10px] font-mono text-[#D4AF6E] bg-black/80 px-2 py-0.5 rounded">
                Custom Sizing Atelier Placeholder
              </span>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-[#A7A7A7]">
              Location: {STORE_CONTACT.address}
            </span>
            <Link
              to="/contact"
              className="px-6 py-2.5 rounded-xl bg-[#D4AF6E] text-[#0B0B0B] font-semibold text-xs uppercase tracking-wider hover:bg-[#C5A05A] transition-colors"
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
