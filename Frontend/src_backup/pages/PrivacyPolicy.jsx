import React from 'react';
import { ShieldCheck } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="bg-[#0B0B0B] text-[#F5F1E8] min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-[#151515] p-8 sm:p-12 rounded-2xl border border-[#D4AF6E]/20 shadow-xl space-y-6">
        <div className="flex items-center gap-2 text-[#D4AF6E] text-xs font-semibold uppercase tracking-widest">
          <ShieldCheck className="w-4 h-4" />
          <span>Tirupati Jewellers • Transparency & Privacy</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F1E8]">Privacy Policy</h1>
        <p className="text-xs text-[#A7A7A7]">Last updated: November 2026</p>

        <div className="space-y-4 text-sm text-[#A7A7A7] leading-relaxed pt-4 border-t border-white/10">
          <p>
            Tirupati Jewellers is committed to safeguarding the privacy and confidentiality of our esteemed patrons. This Privacy Policy outlines how information is gathered and protected when visiting our digital storefront.
          </p>

          <h3 className="font-serif text-lg text-[#F5F1E8] font-medium pt-2">1. Information Collection</h3>
          <p>
            When submitting an enquiry or booking a showroom consultation, we may collect your name, contact phone number, email address, and jewellery preferences to facilitate communication.
          </p>

          <h3 className="font-serif text-lg text-[#F5F1E8] font-medium pt-2">2. Use of Information</h3>
          <p>
            Contact details are utilized exclusively to provide price estimates, order status updates, and customized jewellery viewing appointments. We never sell or distribute your private contact details to third-party advertisers.
          </p>

          <h3 className="font-serif text-lg text-[#F5F1E8] font-medium pt-2">3. Wishlist Storage</h3>
          <p>
            Your shortlisted wishlist products are preserved locally on your device browser using LocalStorage for your convenience. No sensitive financial information is stored.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
