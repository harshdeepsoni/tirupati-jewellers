import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import CategoryCard from '../components/CategoryCard';
import { RingIcon } from '../components/JewelleryIllustrations';
import { STORE_CONTACT, resolveImageUrl } from '../utils/priceCalculator';
import { useShopCMS } from '../context/ShopCMSContext';
import { API_BASE } from '../config/api';
import heroSlide1 from '../assets/hero-slide-1.jpg';
import heroSlide2 from '../assets/hero-slide-2.jpg';
import heroSlide3 from '../assets/hero-slide-3.jpg';
import heroSlide4 from '../assets/hero-slide-4.jpg';
import heroSlide5 from '../assets/hero-slide-5.jpg';
import heroSlide6 from '../assets/hero-slide-6.jpg';

// Pure jewelry product category photos (Gold & Silver)
import goldRingsImg from '../assets/categories/gold-rings.jpg';
import goldNecklacesImg from '../assets/categories/gold-necklaces.jpg';
import goldEarringsImg from '../assets/categories/gold-earrings.jpg';
import goldBanglesImg from '../assets/categories/gold-bangles.jpg';

import silverPayalsImg from '../assets/categories/silver-payals.jpg';
import silverIdolsImg from '../assets/categories/silver-idols.jpg';
import silverPoojaImg from '../assets/categories/silver-pooja.jpg';
import silverNecklacesImg from '../assets/categories/silver-necklaces.jpg';
import silverRingsImg from '../assets/categories/silver-rings.jpg';
import silverEarringsImg from '../assets/categories/silver-earrings.jpg';
import silverBanglesImg from '../assets/categories/silver-bangles.jpg';
import customDesignBoxImg from '../assets/custom-design-box.jpg';

const Home = () => {
  const { homepageConfig, trackWhatsAppClick } = useShopCMS();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState('');
  const [subscribeError, setSubscribeError] = useState('');
  const [showAllGold, setShowAllGold] = useState(false);
  const [showAllSilver, setShowAllSilver] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  // 6 4K Ultra-Quality Hero Slides in exact requested order:
  // 1. Gold Model (Original) -> 2. Bangles -> 3. Silver Model -> 4. Gold (Temple) -> 5. Silver -> 6. Gold (Bridal)
  const heroSlides = [
    {
      id: 1,
      image: heroSlide1,
      badge: 'NEW WEDDING COLLECTION',
      title: 'Jewellery that tells your story',
      description: 'Handcrafted gold and diamond pieces, made for the moments you remember forever.',
      categoryLink: '/gold?category=necklaces',
      alt: 'Indian Model wearing Tirupati Jewellers 22K Gold Statement Choker',
    },
    {
      id: 2,
      image: heroSlide2,
      badge: 'ROYAL KADAS & BANGLES',
      title: 'Heritage bangles forged in 22K gold',
      description: 'Handcrafted solid gold kadas, nakshi bangles, and bridal wristwear with intricate filigree.',
      categoryLink: '/gold?category=bangles',
      alt: 'Close-up of royal 22K gold bangles and kadas on Indian bride wrists',
    },
    {
      id: 3,
      image: heroSlide3,
      badge: '925 STERLING SILVER LUXURY',
      title: 'Timeless silver for modern royalty',
      description: 'Handcrafted 925 hallmarked silver chokers and chandelier jhumkas in pure artisan finish.',
      categoryLink: '/silver',
      alt: 'Indian Model wearing luxury 925 Sterling Silver Choker and Jhumkas',
    },
    {
      id: 4,
      image: heroSlide4,
      badge: 'ANTIQUE TEMPLE GOLD HERITAGE',
      title: 'Sacred carvings in 22K pure gold',
      description: 'Heirloom nakshi temple choker necklaces and jhumkas celebrating divine Indian craftsmanship.',
      categoryLink: '/gold',
      alt: 'Indian Model in Maroon Saree wearing 22K Antique Temple Gold Necklace',
    },
    {
      id: 5,
      image: heroSlide5,
      badge: 'FINE SILVER & HASLI COUTURE',
      title: 'Artisanal silver statement pieces',
      description: 'Authentic 925 royal silver hasli necklaces and earrings handcrafted by master karigars.',
      categoryLink: '/silver',
      alt: 'Indian Model wearing antique 925 Fine Silver Hasli and statement earrings',
    },
    {
      id: 6,
      image: heroSlide6,
      badge: 'IMPERIAL BRIDAL RAANI HAAR',
      title: 'Grandeur fit for the royal bride',
      description: 'Grand multi-layered 22K gold haars and chokers celebrating Indian bridal magnificence.',
      categoryLink: '/gold?category=bridal',
      alt: 'Indian Model in Blush Pink Lehenga wearing Layered 22K Gold Raani Haar',
    },
  ];

  // Authentic Indian customer reviews with requested cities: Behror, Alwar, Jaipur
  const reviews = [
    {
      id: 1,
      name: 'Sunita Yadav',
      city: 'Behror',
      purchase: 'Bridal Gold Jewellery Suite',
      rating: 5,
      text: 'Humne meri beti ki shaadi ke liye bridal jewellery set customize karwaya tha. Finishing itni shaandaar aayi ki sabhi rishtedaaro ne bohot taareef ki. 100% BIS Hallmarked gold aur transparent billing — Behror mein Tirupati Jewellers par humara saalon se vishwas hai.',
    },
    {
      id: 2,
      name: 'Rajesh Choudhary',
      city: 'Alwar',
      purchase: '22K Gold Bangles & Kadas',
      rating: 5,
      text: 'Pichhle 12 saalon se humari family ki jewellery yahin se banti hai. Recently 22K gold kadas liye the, antique polish aur karigari lajawab hai. Honest making charges aur pure 916 gold ki wajah se Alwar se hum hamesha yahin aate hain.',
    },
    {
      id: 3,
      name: 'Pooja Sharma',
      city: 'Jaipur',
      purchase: 'Custom Diamond Ring & Silver Hasli',
      rating: 5,
      text: 'Jaipur mein rehne ke baad bhi I ordered my custom diamond ring and traditional silver set from Tirupati Jewellers. Unka design precision aur customer service waqai superb hai. Packaging bhi bilkul royal aayi!',
    },
  ];

  const [dbReviews, setDbReviews] = useState([]);
  useEffect(() => {
    fetch(`${API_BASE}/reviews`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (data && data.reviews && data.reviews.length > 0) {
          setDbReviews(
            data.reviews.map((r, idx) => ({
              id: r._id || idx + 1,
              name: r.name || r.author,
              city: r.city || 'Rajasthan',
              purchase: r.productPurchased || 'Jewellery Suite',
              rating: r.rating || 5,
              text: r.comment || r.text,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const displayReviews = dbReviews.length > 0 ? dbReviews : reviews;

  // Full Gold categories (primary 4: Necklaces, Bangles, Earrings, Rings)
  const goldCategories = [
    { id: 'necklaces', displayName: 'Necklaces & Chokers', image: goldNecklacesImg },
    { id: 'bangles', displayName: 'Bangles & Kadas', image: goldBanglesImg },
    { id: 'earrings', displayName: 'Earrings & Jhumkas', image: goldEarringsImg },
    { id: 'rings', displayName: 'Rings & Solitaires', image: goldRingsImg },
    { id: 'bridal', displayName: 'Bridal Jewellery' },
    { id: 'mangalsutra', displayName: 'Mangalsutra' },
    { id: 'chains', displayName: 'Gold Chains' },
    { id: 'coins', displayName: 'Gold Coins' },
  ];

  // Full Silver categories (primary 4: Payals, Idols, Pooja Articles, Necklaces/Hasli)
  const silverCategories = [
    { id: 'payal', displayName: 'Silver Payals & Anklets', image: silverPayalsImg },
    { id: 'idols', displayName: 'Pure Silver Idols', image: silverIdolsImg },
    { id: 'pooja', displayName: 'Pooja Articles & Thalis', image: silverPoojaImg },
    { id: 'necklaces', displayName: 'Silver Necklaces & Hasli', image: silverNecklacesImg },
    { id: 'rings', displayName: 'Silver Rings', image: silverRingsImg },
    { id: 'earrings', displayName: 'Silver Earrings', image: silverEarringsImg },
    { id: 'bangles', displayName: 'Silver Bangles & Kadas', image: silverBanglesImg },
    { id: 'coins', displayName: 'Silver Coins' },
  ];

  // Dynamically resolve hero slides from CMS Homepage Config if present
  const activeHeroSlides =
    homepageConfig?.heroCarousel?.slides && homepageConfig.heroCarousel.slides.length > 0
      ? homepageConfig.heroCarousel.slides.map((s, idx) => {
          const fallback = heroSlides[idx % heroSlides.length];
          const hasValidImage = s.image && !s.image.startsWith('/src/');
          return {
            id: s.id || idx + 1,
            image: hasValidImage ? s.image : fallback.image,
            badge: s.badge || s.tag || fallback.badge,
            title: s.title || fallback.title,
            description: s.description || s.subtitle || fallback.description,
            categoryLink: s.buttonLink || fallback.categoryLink,
            alt: s.title || 'Tirupati Jewellers Banner',
          };
        })
      : heroSlides;

  // Automatic slideshow advancing every 4.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % (activeHeroSlides.length || 1));
    }, 4500);
    return () => clearInterval(timer);
  }, [activeHeroSlides.length]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribing(true);
    setSubscribeError('');
    setSubscribeMessage('');

    try {
      const res = await fetch(`${API_BASE}/subscribers/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSubscribed(true);
        setSubscribeMessage(data.message || 'Thank you for subscribing! You will receive daily rates & new designs.');
        setEmail('');
      } else {
        setSubscribeError(data.message || 'Subscription failed. Please check your email.');
      }
    } catch (err) {
      setSubscribeError('Unable to connect to server. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  const customQuoteWhatsAppUrl = `https://wa.me/${STORE_CONTACT.phoneRaw}?text=${encodeURIComponent(
    'Hello TIRUPATI JEWELLERS, I would like to get a custom quote for a jewellery design.'
  )}`;

  return (
    <div className="bg-[#FAF7F0] text-[#2D211C]">

      {/* ─────────────────────────────────────────────────────────────
          1. SPLIT HERO CAROUSEL LAYOUT (Synchronized Side-by-Side on Desktop & Mobile)
          Left: Dynamic Editorial Text & CTAs
          Right: Smooth Model Image Carousel with Themed Controls
      ───────────────────────────────────────────────────────────── */}
      <section className="w-full border-b border-[#EEE2C9]">
        <div className="max-w-[1400px] mx-auto grid grid-cols-2 lg:grid-cols-2 items-center p-2.5 sm:p-6 lg:p-10 gap-2.5 sm:gap-6 lg:gap-10 min-h-[240px] sm:min-h-[460px] lg:min-h-[580px]">

          {/* Left Side: Editorial Text & CTAs (Scaled smoothly to fit side-by-side on mobile) */}
          <div className="flex flex-col justify-center px-1 sm:px-6 lg:px-12 py-2 sm:py-6 text-left">
            <span className="text-[7.5px] sm:text-[10px] lg:text-[11px] font-sans tracking-[0.1em] sm:tracking-[0.25em] text-[#C49338] uppercase font-semibold mb-1 sm:mb-3 transition-all duration-500 truncate">
              {activeHeroSlides[currentSlide]?.badge}
            </span>

            <h1 className="font-serif text-[15px] sm:text-[26px] md:text-[38px] lg:text-[52px] text-[#2D211C] font-normal leading-[1.12] mb-1 sm:mb-4 transition-all duration-500 line-clamp-3 sm:line-clamp-none">
              {activeHeroSlides[currentSlide]?.title}
            </h1>

            <p className="text-[9.5px] sm:text-[12px] lg:text-[14px] text-[#74685F] font-sans font-light leading-relaxed mb-2 sm:mb-6 transition-all duration-500 line-clamp-2 sm:line-clamp-3">
              {activeHeroSlides[currentSlide]?.description}
            </p>

            <div className="pt-1">
              <Link
                to={activeHeroSlides[currentSlide]?.categoryLink || '/gold'}
                className="inline-block px-3.5 py-1.5 sm:px-7 sm:py-3 bg-[#193C32] hover:bg-[#142F27] text-[#FAF7F0] font-sans text-[9px] sm:text-xs tracking-wider uppercase font-medium text-center transition-colors rounded-xs sm:rounded-none whitespace-nowrap shadow-xs"
              >
                Shop Collection
              </Link>
            </div>
          </div>

          {/* Right Side: Models Carousel with Inset Padding & Scaled Controls */}
          <div className="flex items-center justify-center p-1 sm:p-4 lg:p-8 select-none">
            <div className="relative w-full max-w-[520px] h-[190px] sm:h-[320px] md:h-[440px] lg:h-[510px] rounded-xl sm:rounded-2xl overflow-hidden border border-[#EEE2C9] shadow-sm bg-[#F0E7D6] group">
              {activeHeroSlides.map((slide, index) => (
                <div
                  key={slide.id || index}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
                    }`}
                >
                  <img
                    src={slide.image}
                    alt={slide.alt || 'Tirupati Jewellers'}
                    className="w-full h-full object-cover object-[center_35%]"
                    loading={index === 0 ? 'eager' : 'lazy'}
                  />
                </div>
              ))}

              {/* Themed Luxury Navigation Arrows */}
              <button
                type="button"
                onClick={() => setCurrentSlide((prev) => (prev - 1 + activeHeroSlides.length) % activeHeroSlides.length)}
                className="absolute left-1.5 sm:left-3.5 top-1/2 -translate-y-1/2 z-20 w-6 h-6 sm:w-10 sm:h-10 rounded-full bg-[#FAF7F0]/95 hover:bg-[#193C32] text-[#193C32] hover:text-[#FAF7F0] border border-[#EEE2C9] hover:border-[#193C32] shadow-sm sm:shadow-md flex items-center justify-center transition-all duration-300 cursor-pointer group/btn"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-3.5 h-3.5 sm:w-5 sm:h-5 transition-transform group-hover/btn:-translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentSlide((prev) => (prev + 1) % activeHeroSlides.length)}
                className="absolute right-1.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-20 w-6 h-6 sm:w-10 sm:h-10 rounded-full bg-[#FAF7F0]/95 hover:bg-[#193C32] text-[#193C32] hover:text-[#FAF7F0] border border-[#EEE2C9] hover:border-[#193C32] shadow-sm sm:shadow-md flex items-center justify-center transition-all duration-300 cursor-pointer group/btn"
                aria-label="Next slide"
              >
                <ChevronRight className="w-3.5 h-3.5 sm:w-5 sm:h-5 transition-transform group-hover/btn:translate-x-0.5" />
              </button>
            </div>
          </div>

        </div>
      </section>


      {/* ─────────────────────────────────────────────────────────────
          2. SHOP GOLD BY CATEGORY SECTION
          Heading with small "See all →" on right + 4 category cards
      ───────────────────────────────────────────────────────────── */}
      <section className="pt-10 sm:pt-14 pb-8 sm:pb-10 max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Section Header with "See all →" on the side */}
        <div className="flex items-baseline justify-between mb-6 sm:mb-8">
          <h2 className="font-serif text-[26px] sm:text-[32px] text-[#2D211C] font-normal tracking-tight">
            Shop Gold by Category
          </h2>
          <Link
            to="/gold"
            className="text-[12px] font-sans tracking-wide text-[#C49338] hover:text-[#2D211C] flex items-center gap-1 transition-colors group"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 4 Category Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {goldCategories.slice(0, 4).map((category) => (
            <CategoryCard key={`gold-${category.id}`} category={category} metal="gold" />
          ))}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. SHOP SILVER BY CATEGORY SECTION
          Heading with small "See all →" on right + 4 category cards
      ───────────────────────────────────────────────────────────── */}
      <section className="pt-2 pb-14 sm:pb-16 max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Section Header with "See all →" on the side */}
        <div className="flex items-baseline justify-between mb-6 sm:mb-8">
          <h2 className="font-serif text-[26px] sm:text-[32px] text-[#2D211C] font-normal tracking-tight">
            Shop Silver by Category
          </h2>
          <Link
            to="/silver"
            className="text-[12px] font-sans tracking-wide text-[#C49338] hover:text-[#2D211C] flex items-center gap-1 transition-colors group"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 4 Category Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {silverCategories.slice(0, 4).map((category) => (
            <CategoryCard key={`silver-${category.id}`} category={category} metal="silver" />
          ))}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. FULL-WIDTH DARK GREEN STRIP (#193C32)
          Exactly 4 columns:
          BIS Hallmarked | Insured Delivery | Easy Returns | Secure Payment
      ───────────────────────────────────────────────────────────── */}
      <section id="trust-strip" className="bg-[#193C32] text-white py-12 px-6 sm:px-10 lg:px-14">
        <div className="max-w-[1400px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center sm:text-left">

          {/* Column 1 */}
          <div className="space-y-1">
            <h4 className="font-serif text-[18px] sm:text-[20px] text-[#C49338] font-normal">
              BIS Hallmarked
            </h4>
            <p className="text-[12px] text-white/90 font-sans font-light">
              Every piece is purity certified
            </p>
          </div>

          {/* Column 2 */}
          <div className="space-y-1">
            <h4 className="font-serif text-[18px] sm:text-[20px] text-[#C49338] font-normal">
              Insured Delivery
            </h4>
            <p className="text-[12px] text-white/90 font-sans font-light">
              Safe shipping across India
            </p>
          </div>

          {/* Column 3 */}
          <div className="space-y-1">
            <h4 className="font-serif text-[18px] sm:text-[20px] text-[#C49338] font-normal">
              Easy Returns
            </h4>
            <p className="text-[12px] text-white/90 font-sans font-light">
              15-day return and exchange
            </p>
          </div>

          {/* Column 4 */}
          <div className="space-y-1">
            <h4 className="font-serif text-[18px] sm:text-[20px] text-[#C49338] font-normal">
              Secure Payment
            </h4>
            <p className="text-[12px] text-white/90 font-sans font-light">
              UPI, cards, EMI, COD
            </p>
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          5. CUSTOM DESIGN SPLIT SECTION ("Apna design, hamare karigar")
          Left: Royal Bridal Jewellery Box (Necklace, Bangles, Earrings, Ring & Tirupati Jewellers gold brand)
          Right: CUSTOM DESIGN, Heading, Description, "Get Custom Quote"
          Preserved side-by-side symmetry on both mobile and desktop
      ───────────────────────────────────────────────────────────── */}
      <section id="custom-design" className="max-w-[1340px] mx-auto py-8 sm:py-16 lg:py-24 px-3 sm:px-8 lg:px-14">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-8 lg:gap-14 items-center">

          {/* Left: Perfectly proportioned 3:2 landscape display for complete bridal suite */}
          <div className="col-span-1 lg:col-span-7 flex justify-center">
            <div className="relative w-full aspect-[3/2] rounded-xl sm:rounded-2xl overflow-hidden border border-[#DDD4C0] shadow-sm sm:shadow-lg bg-[#EEE2C9] group">
              <img
                src={
                  homepageConfig?.customDesign?.image &&
                  !homepageConfig.customDesign.image.startsWith('/src/')
                    ? resolveImageUrl(homepageConfig.customDesign.image)
                    : customDesignBoxImg
                }
                alt="Tirupati Jewellers Royal Bridal Jewellery Box Suite with Necklace, Bangles, Earrings, Ring and Gold Foil Branding"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="eager"
                onError={(e) => {
                  if (e.currentTarget.src !== customDesignBoxImg) {
                    e.currentTarget.src = customDesignBoxImg;
                  }
                }}
              />
            </div>
          </div>

          {/* Right: Narrative & Button (Scaled to remain perfectly side-by-side on mobile) */}
          <div className="col-span-1 lg:col-span-5 flex flex-col justify-center text-left space-y-1.5 sm:space-y-4 lg:space-y-5 lg:pl-3">
            <span className="text-[7.5px] sm:text-[10px] lg:text-[11px] font-sans tracking-[0.1em] sm:tracking-[0.25em] text-[#C49338] uppercase font-semibold">
              {homepageConfig?.customDesign?.badge || 'CUSTOM DESIGN'}
            </span>

            <h2 className="font-serif text-[15px] sm:text-[28px] md:text-[36px] lg:text-[44px] text-[#2D211C] font-normal leading-tight">
              {homepageConfig?.customDesign?.heading || 'Apna design, hamare karigar'}
            </h2>

            <p className="text-[9.5px] sm:text-[12px] lg:text-[13px] text-[#74685F] font-sans font-light leading-relaxed line-clamp-3 sm:line-clamp-none">
              {homepageConfig?.customDesign?.description || 'Tirupati Jewellers (Behror & Alwar) brings over 25+ years of master karigari and generational trust. Bring your bespoke vision, sketch, or heirloom concept, and our master goldsmiths will handcraft it in 100% BIS 916 hallmarked pure gold.'}
            </p>

            <div className="pt-0.5 sm:pt-2">
              <a
                href={customQuoteWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick && trackWhatsAppClick('Custom Design Quote')}
                className="inline-block px-2.5 py-1 sm:px-8 sm:py-3.5 bg-[#193C32] hover:bg-[#142F27] text-white font-sans text-[8.5px] sm:text-xs tracking-wider uppercase font-medium transition-colors shadow-xs sm:shadow-sm rounded-xs sm:rounded-none whitespace-nowrap"
              >
                {homepageConfig?.customDesign?.buttonText || 'Get Custom Quote'}
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          6. HAPPY CUSTOMERS SECTION
          Centered heading + exactly 3 review cards in beige (#F0E7D6)
      ───────────────────────────────────────────────────────────── */}
      <section className="pb-20 sm:pb-24 max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 text-center">
        <span className="text-[11px] font-sans tracking-[0.25em] text-[#C49338] uppercase font-semibold block mb-2">
          TESTIMONIALS
        </span>
        <h2 className="font-serif text-[32px] sm:text-[38px] text-[#2D211C] font-normal mb-12 tracking-tight">
          Happy Customers
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-left">
          {displayReviews.slice(0, 3).map((r) => (
            <div
              key={r.id}
              className="bg-[#F0E7D6] rounded-2xl p-7 sm:p-8 flex flex-col justify-between border border-[#E5DAC4] shadow-sm hover:shadow-md transition-shadow min-h-[220px]"
            >
              <div>
                {/* 5-Star Rating */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(r.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#C49338] text-[#C49338]" />
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-[13px] sm:text-[13.5px] text-[#2D211C] font-light leading-relaxed mb-6 italic">
                  "{r.text}"
                </p>
              </div>

              {/* Author & City Footer */}
              <div className="pt-4 border-t border-[#E2D5BE]/70 flex items-center justify-between">
                <div>
                  <h4 className="text-[14px] font-serif font-medium text-[#2D211C]">
                    {r.name}
                  </h4>
                  <p className="text-[11px] text-[#74685F] font-sans font-light">
                    {r.city} • <span className="text-[#193C32] font-medium">Verified Customer</span>
                  </p>
                </div>
                <span className="text-[10px] font-sans uppercase tracking-wider text-[#C49338] bg-[#FAF7F0] px-2.5 py-1 rounded-full border border-[#E5DAC4] font-medium">
                  {r.city}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          7. FULL-WIDTH LIGHT BEIGE NEWSLETTER AREA (#EEE2C9) - Compact & English
      ───────────────────────────────────────────────────────────── */}
      <section className="bg-[#EEE2C9] py-8 sm:py-10 px-6 sm:px-10 lg:px-14 text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="font-serif text-[24px] sm:text-[30px] text-[#2D211C] font-normal mb-1.5 tracking-tight">
            Subscribe for New Designs & Latest Collections
          </h2>

          <p className="text-[12px] sm:text-[13px] text-[#74685F] font-sans font-light mb-5">
            Be the first to get notified about our newest handcrafted pieces and exclusive arrivals.
          </p>

          {subscribed ? (
            <div className="p-3 bg-[#193C32] text-white text-xs font-sans inline-flex items-center gap-2 max-w-md mx-auto text-left shadow-sm">
              <Check className="w-4 h-4 text-[#C49338] shrink-0" />
              <span>{subscribeMessage || 'Thank you for subscribing! You will be the first to receive our daily rates & latest designs.'}</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row items-stretch justify-center max-w-sm mx-auto">
              <input
                type="email"
                required
                disabled={subscribing}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribeError) setSubscribeError('');
                }}
                className="flex-1 bg-white text-[13px] text-[#2D211C] px-3.5 py-2.5 border border-[#DDD4C0] focus:outline-none focus:border-[#193C32] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="px-6 py-2.5 bg-[#193C32] hover:bg-[#142F27] text-white font-sans text-xs tracking-wider uppercase font-medium transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
              >
                {subscribing ? (
                  <span>Subscribing...</span>
                ) : (
                  <span>Subscribe</span>
                )}
              </button>
            </form>
          )}

          {subscribeError && (
            <p className="mt-2 text-xs text-red-600 font-sans">{subscribeError}</p>
          )}
        </div>
      </section>

    </div>
  );
};

export default Home;
