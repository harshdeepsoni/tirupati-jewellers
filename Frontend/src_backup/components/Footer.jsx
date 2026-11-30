import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, Clock, Instagram, MessageCircle } from 'lucide-react';
import { STORE_CONTACT } from '../utils/priceCalculator';

/**
 * Footer — Exact Aurelia reference design:
 * Dark espresso background (#1A1510)
 * Brand name top-left, 4 columns: Shop / Help / Follow + contact
 */
const Footer = () => {
  return (
    <footer className="bg-[#1A1510] text-[#9A8E82] pt-14 sm:pt-18 pb-8 border-t border-[#2A2018]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

        {/* ── 4-Column Grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#2A2018] text-left">

          {/* Col 1: Brand */}
          <div className="space-y-4">
            <Link to="/">
              <span className="block font-serif text-[22px] tracking-[0.25em] text-[#E8DFC8] uppercase font-light">
                TIRUPATI
              </span>
              <span className="block text-[8px] tracking-[0.4em] text-[#B8870B] uppercase font-sans -mt-1 font-semibold">
                JEWELLERS
              </span>
            </Link>
            <div className="pt-1 text-[11px] space-y-2 font-light leading-relaxed">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#B8870B] mt-0.5 flex-shrink-0" />
                <span>Jewellers Market, Heritage Road, City — 302001</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#B8870B] flex-shrink-0" />
                <a href={`tel:${STORE_CONTACT.phoneRaw}`} className="hover:text-[#E8DFC8] transition-colors">
                  {STORE_CONTACT.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366] flex-shrink-0" />
                <a
                  href={`https://wa.me/${STORE_CONTACT.phoneRaw}`}
                  target="_blank" rel="noopener noreferrer"
                  className="hover:text-[#E8DFC8] transition-colors"
                >
                  WhatsApp Concierge
                </a>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="w-3.5 h-3.5 text-[#B8870B] mt-0.5 flex-shrink-0" />
                <span>Mon–Sun: 10:30 AM – 8:30 PM</span>
              </p>
            </div>
          </div>

          {/* Col 2: Shop */}
          <div className="space-y-3">
            <h4 className="font-serif text-[15px] text-[#E8DFC8] font-normal tracking-wide">Shop</h4>
            <ul className="space-y-2 text-[11px] font-light">
              {[
                { label: 'All Jewellery',       path: '/gold' },
                { label: 'Necklaces',            path: '/gold?category=Gold%20Necklaces' },
                { label: 'Rings',                path: '/gold?category=Gold%20Rings' },
                { label: 'Earrings',             path: '/gold?category=Gold%20Earrings' },
                { label: 'Bangles',              path: '/gold?category=Gold%20Bangles' },
                { label: 'Bridal Collection',    path: '/gold?category=Bridal%20Jewellery' },
                { label: 'Silver Jewellery',     path: '/silver' },
                { label: 'New Arrivals',         path: '/new-arrivals' },
                { label: 'Best Sellers',         path: '/best-sellers' },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.path} className="hover:text-[#E8DFC8] transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Help */}
          <div className="space-y-3">
            <h4 className="font-serif text-[15px] text-[#E8DFC8] font-normal tracking-wide">Help</h4>
            <ul className="space-y-2 text-[11px] font-light">
              {[
                { label: 'Price Calculator',          path: '/calculator' },
                { label: 'Shipping & Delivery',       path: '/privacy-policy' },
                { label: 'Returns & Exchange',        path: '/return-policy' },
                { label: 'Size Guide — Jewellery',    path: '/about' },
                { label: 'Jewellery Care',            path: '/about' },
                { label: 'Privacy Policy',            path: '/privacy-policy' },
                { label: 'Terms & Conditions',        path: '/terms-and-conditions' },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.path} className="hover:text-[#E8DFC8] transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Follow */}
          <div className="space-y-3">
            <h4 className="font-serif text-[15px] text-[#E8DFC8] font-normal tracking-wide">Follow</h4>
            <ul className="space-y-2 text-[11px] font-light">
              <li>
                <a
                  href={STORE_CONTACT.instagram}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-[#E8DFC8] transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="hover:text-[#E8DFC8] transition-colors"
                >
                  Facebook
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${STORE_CONTACT.phoneRaw}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-[#E8DFC8] transition-colors text-[#5BCB84]"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </li>
            </ul>

            {/* BIS certification mark */}
            <div className="pt-4">
              <p className="text-[9px] tracking-[0.25em] uppercase text-[#B8870B] font-semibold font-sans mb-1">BIS CERTIFIED 916</p>
              <p className="text-[10px] text-[#6E6558] font-light leading-relaxed">
                Laser hallmarked with verified HUID on every gold jewel. Purity guaranteed.
              </p>
            </div>
          </div>

        </div>

        {/* ── Bottom copyright bar ── */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] font-light text-[#6E6558]">
          <p>© {new Date().getFullYear()} Tirupati Jewellers. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/privacy-policy"       className="hover:text-[#E8DFC8] transition-colors">Privacy Policy</Link>
            <Link to="/terms-and-conditions" className="hover:text-[#E8DFC8] transition-colors">Terms of Service</Link>
            <Link to="/return-policy"        className="hover:text-[#E8DFC8] transition-colors">Return Policy</Link>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
