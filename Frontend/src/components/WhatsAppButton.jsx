import React from 'react';
import { MessageCircle } from 'lucide-react';
import { STORE_CONTACT } from '../utils/priceCalculator';
import { useShopCMS } from '../context/ShopCMSContext';

const WhatsAppButton = () => {
  const { trackWhatsAppClick } = useShopCMS();

  const defaultText = encodeURIComponent(
    'Hello Tirupati Jewellers, I am visiting your website and would like to enquire about your gold and silver collections.'
  );

  const handleClick = () => {
    if (trackWhatsAppClick) {
      trackWhatsAppClick('Floating Enquiry Button');
    }
  };

  return (
    <aside aria-label="Quick WhatsApp assistance" className="fixed bottom-5 right-5 z-50">
      <a
        href={`https://wa.me/${STORE_CONTACT.phoneRaw}?text=${defaultText}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        aria-label="Enquire on WhatsApp"
        className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#193C32] hover:bg-[#142F26] text-[#FAF7F0] hover:text-white border border-[#C49338] shadow-lg hover:shadow-xl text-xs font-medium tracking-wide transition-all duration-300 transform hover:scale-105 cursor-pointer"
        title="Enquire on WhatsApp - Tirupati Jewellers"
      >
        <MessageCircle className="w-4 h-4 text-[#C49338]" />
        <span className="font-sans text-[12px] font-medium text-[#FAF7F0]">Enquiry</span>
      </a>
    </aside>
  );
};

export default WhatsAppButton;
