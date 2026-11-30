import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, Clock } from 'lucide-react';
import { STORE_CONTACT } from '../utils/priceCalculator';

const WhatsAppIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.888 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const Footer = () => {
  return (
    <footer className="bg-[#2C1E19] text-[#E8DFC8] pt-14 pb-12">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14">

        {/* Exactly 4 Clean Symmetrical Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-left">

          {/* Column 1: Brand & Showroom Address */}
          <div className="space-y-3">
            <Link to="/" className="inline-block group mb-1">
              <img
                src="/tirupati-gold-logo.png"
                alt="Tirupati Jewellers"
                className="h-11 w-auto object-contain"
              />
            </Link>
            <div className="text-[12px] text-[#D0C4BA] space-y-1.5 font-light leading-relaxed">
              <p>{STORE_CONTACT.address}</p>
              <p>{STORE_CONTACT.phoneDisplay} · WhatsApp Consultation Available</p>
              <p className="text-[#C49338] text-[11px] font-normal flex items-center gap-1.5 pt-0.5">
                <Clock className="w-3.5 h-3.5 text-[#C49338] shrink-0" />
                <span>Showroom Hours: 09:00 AM – 07:00 PM (Daily)</span>
              </p>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div className="space-y-3">
            <h4 className="font-serif text-[15px] text-[#FAF7F0] tracking-wide font-normal">
              Shop
            </h4>
            <ul className="text-[12px] text-[#D0C4BA] space-y-2 font-light">
              <li>
                <Link to="/gold?category=rings" className="hover:text-white transition-colors">
                  Rings
                </Link>
              </li>
              <li>
                <Link to="/gold?category=necklaces" className="hover:text-white transition-colors">
                  Necklaces
                </Link>
              </li>
              <li>
                <Link to="/gold?category=earrings" className="hover:text-white transition-colors">
                  Earrings
                </Link>
              </li>
              <li>
                <Link to="/gold?category=bangles" className="hover:text-white transition-colors">
                  Bangles
                </Link>
              </li>
              <li>
                <Link to="/silver" className="hover:text-white transition-colors">
                  Silver Collection
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Help */}
          <div className="space-y-3">
            <h4 className="font-serif text-[15px] text-[#FAF7F0] tracking-wide font-normal">
              Help
            </h4>
            <ul className="text-[12px] text-[#D0C4BA] space-y-2 font-light">
              <li>
                <a href="/#trust-strip" className="hover:text-white transition-colors">
                  Shipping Policy
                </a>
              </li>
              <li>
                <a href="/#trust-strip" className="hover:text-white transition-colors">
                  Returns & Exchange
                </a>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact & Enquiry
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Follow / Connect With Us */}
          <div className="space-y-3">
            <h4 className="font-serif text-[15px] text-[#FAF7F0] tracking-wide font-normal">
              Follow Us
            </h4>
            <ul className="text-[12px] text-[#D0C4BA] space-y-2.5 font-light">
              <li>
                <a
                  href={STORE_CONTACT.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-2 group"
                >
                  <Instagram className="w-4 h-4 text-[#E8DFC8] group-hover:scale-110 transition-transform" />
                  <span>Instagram</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${STORE_CONTACT.phoneRaw}?text=${encodeURIComponent('Hello TIRUPATI JEWELLERS, I would like to inquire about your jewellery collection.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-2 group"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#25D366] group-hover:scale-110 transition-transform" />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${STORE_CONTACT.email}`}
                  className="hover:text-white transition-colors inline-flex items-center gap-2 group"
                >
                  <Mail className="w-4 h-4 text-[#E8DFC8] group-hover:scale-110 transition-transform" />
                  <span>{STORE_CONTACT.email}</span>
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom subtle copyright notice */}
        <div className="mt-12 pt-6 border-t border-[#3E2D26] text-center text-[11px] text-[#A6978C] font-light">
          <span>© {new Date().getFullYear()} TIRUPATI JEWELLERS. All rights reserved.</span>
        </div>

      </div>
    </footer>
  );
};

export default Footer;