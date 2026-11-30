import React from 'react';
import { Link } from 'react-router-dom';

const StoryCategoryRow = () => {
  const circles = [
    {
      name: "Rings",
      path: "/gold?category=Gold%20Rings",
      image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=400&auto=format&fit=crop",
      badge: "Solitaire"
    },
    {
      name: "Necklaces",
      path: "/gold?category=Gold%20Necklaces",
      image: "https://images.unsplash.com/photo-1753996157689-dc7d133eee64?q=80&w=400&auto=format&fit=crop",
      badge: "22K Gold"
    },
    {
      name: "Earrings",
      path: "/gold?category=Gold%20Earrings",
      image: "https://images.unsplash.com/photo-1748799026161-258b0d19f017?q=80&w=400&auto=format&fit=crop",
      badge: "Jhumkas"
    },
    {
      name: "Bangles",
      path: "/gold?category=Gold%20Bangles",
      image: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=400&auto=format&fit=crop",
      badge: "Patla"
    },
    {
      name: "Bridal",
      path: "/gold?category=Bridal%20Jewellery",
      image: "https://images.unsplash.com/photo-1781077128119-f9977d4327b1?q=80&w=400&auto=format&fit=crop",
      badge: "Polki"
    },
    {
      name: "Kadas",
      path: "/gold?category=Gold%20Kada",
      image: "https://images.unsplash.com/photo-1755931450169-513db8303ccf?q=80&w=400&auto=format&fit=crop",
      badge: "Men & Women"
    },
    {
      name: "Pendants",
      path: "/gold?category=Gold%20Pendants",
      image: "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?q=80&w=400&auto=format&fit=crop",
      badge: "Divine"
    },
    {
      name: "Silver Payal",
      path: "/silver?category=Silver%20Payal",
      image: "https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?q=80&w=400&auto=format&fit=crop",
      badge: "925 Silver"
    },
    {
      name: "Silver Idols",
      path: "/silver?category=Silver%20Idols",
      image: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?q=80&w=400&auto=format&fit=crop",
      badge: "99.9% Pure"
    }
  ];

  return (
    <div className="py-6 sm:py-8 bg-[#0C0C0C] border-b border-white/[0.06] overflow-x-auto no-scrollbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 sm:gap-6 min-w-max pb-1">
          {circles.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="flex flex-col items-center group text-center"
            >
              {/* Outer Golden Ring (Inspired by LUMIÈRE Circles in reference design) */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-[2px] bg-gradient-to-tr from-[#D4AF6E] via-[#C5A05A] to-[#8F7542] group-hover:scale-108 transition-transform duration-300 shadow-md">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#080808] border border-black/40">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover object-center group-hover:scale-115 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
              </div>

              {/* Title & Badge */}
              <span className="font-serif text-xs sm:text-sm font-medium text-[#F5F0E6] group-hover:text-[#D4AF6E] transition-colors mt-2">
                {item.name}
              </span>
              <span className="text-[9px] text-[#D4AF6E] font-sans tracking-wide">
                {item.badge}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StoryCategoryRow;
