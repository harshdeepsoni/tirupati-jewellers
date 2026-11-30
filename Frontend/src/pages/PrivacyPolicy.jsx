import React from 'react';
import { ShieldCheck } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-[#F0E7D6] p-8 sm:p-12 border border-[#EEE2C9] space-y-6 text-left">
        <div className="flex items-center gap-2 text-[#C49338] text-xs font-semibold uppercase tracking-widest">
          <ShieldCheck className="w-4 h-4" />
          <span>Tirupati Jewellers • Transparency & Privacy</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl text-[#2D211C] font-normal">Privacy Policy</h1>
        <p className="text-xs text-[#74685F]">Last updated: November 2026</p>

        <div className="space-y-4 text-sm text-[#74685F] leading-relaxed pt-4 border-t border-[#EEE2C9] font-light">
          <p>
            Tirupati Jewellers is committed to safeguarding the privacy and confidentiality of our esteemed patrons. This Privacy Policy outlines how information is gathered and protected when visiting our digital storefront.
          </p>

          <h3 className="font-serif text-lg text-[#2D211C] font-normal pt-2">1. Information Collection</h3>
          <p>
            When submitting an enquiry or booking a showroom consultation, we may collect your name, contact phone number, email address, and jewellery preferences to facilitate communication.
          </p>

          <h3 className="font-serif text-lg text-[#2D211C] font-normal pt-2">2. Use of Information</h3>
          <p>
            Contact details are utilized exclusively to provide price estimates, order status updates, and customized jewellery viewing appointments. We never sell or distribute your private contact details to third-party advertisers.
          </p>

          <h3 className="font-serif text-lg text-[#2D211C] font-normal pt-2">3. Wishlist Storage</h3>
          <p>
            Your shortlisted wishlist products are preserved locally on your device browser using LocalStorage for your convenience. No sensitive financial information is stored.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
