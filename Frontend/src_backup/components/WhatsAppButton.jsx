import React from 'react';
import { MessageCircle } from 'lucide-react';
import { STORE_CONTACT } from '../utils/priceCalculator';

const WhatsAppButton = () => {
  const defaultText = encodeURIComponent(
    "Hello Tirupati Jewellers, I am visiting your website and would like to enquire about your exquisite gold and silver collections."
  );

  return (
    <aside aria-label="Quick WhatsApp assistance" className="fixed bottom-6 right-6 z-50 group">
      <a
        href={`https://wa.me/${STORE_CONTACT.phoneRaw}?text=${defaultText}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Tirupati Jewellers on WhatsApp"
        className="flex items-center gap-3 bg-[#25D366] hover:bg-[#20ba5a] text-white p-3.5 md:px-5 md:py-3.5 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_25px_rgba(37,211,102,0.4)]"
      >
        <MessageCircle className="w-6 h-6 animate-pulse" />
        <span className="hidden md:inline font-medium text-sm tracking-wide text-white">
          Enquire on WhatsApp
        </span>
      </a>
      {/* Tooltip for mobile */}
      <span className="md:hidden absolute right-14 top-1/2 -translate-y-1/2 bg-[#151515] text-[#D4AF6E] text-xs font-serif px-3 py-1.5 rounded-md border border-[#D4AF6E]/30 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        Chat with us
      </span>
    </aside>
  );
};

export default WhatsAppButton;
