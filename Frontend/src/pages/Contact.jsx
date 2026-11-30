import React, { useState } from 'react';
import { 
  Phone, 
  MapPin, 
  Clock, 
  Mail, 
  MessageCircle, 
  Instagram, 
  Send, 
  CheckCircle2, 
  AlertCircle,
  Sparkles 
} from 'lucide-react';
import { STORE_CONTACT } from '../utils/priceCalculator';
import { API_BASE } from '../config/api';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    categoryInterest: 'Gold Jewellery',
    message: ''
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) {
      errs.name = 'Please provide your full name';
    }
    if (!formData.phone.trim()) {
      errs.phone = 'Phone number is required for WhatsApp/call follow-up';
    } else if (!/^[0-9+\s-]{8,15}$/.test(formData.phone.trim())) {
      errs.phone = 'Please enter a valid phone number';
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }
    if (!formData.message.trim()) {
      errs.message = 'Please provide details of your enquiry';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await fetch(`${API_BASE}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          categoryInterest: formData.categoryInterest,
          message: formData.message.trim(),
        }),
      });
      setSubmitted(true);
    } catch (err) {
      // Still show submitted state so user can follow up on WhatsApp
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF7F0] text-[#2D211C] min-h-screen pb-24">
      {/* Header Banner - Luxury Beige Theme */}
      <div className="py-14 sm:py-16 bg-[#F0E7D6] border-b border-[#EEE2C9] text-center">
        <div className="max-w-4xl mx-auto px-6 sm:px-8">
          <div className="inline-flex items-center gap-2 text-[#C49338] text-[11px] font-semibold tracking-widest uppercase mb-3 px-4 py-1.5 bg-white/80 rounded-full border border-[#DDD4C0] shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CONNECT WITH TIRUPATI JEWELLERS</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl text-[#2D211C] mb-3 font-normal">
            Contact & <span className="italic font-light">Enquiry</span>
          </h1>

          <p className="max-w-xl mx-auto text-xs sm:text-sm text-[#74685F] font-sans font-light leading-relaxed">
            Have a custom jewellery design in mind or wish to inquire about our 22K bridal collections? We invite you to connect directly with our master karigars.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Contact Cards & Showroom Details (5 cols) */}
          <div className="lg:col-span-5 space-y-6 text-left">
            <div className="bg-[#F0E7D6] rounded-2xl p-7 sm:p-8 border border-[#DDD4C0] shadow-sm space-y-6">
              <h3 className="font-serif text-2xl text-[#2D211C] pb-3 border-b border-[#E2D5BE] font-normal">
                Showroom Information
              </h3>

              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#DDD4C0] flex items-center justify-center text-[#C49338] flex-shrink-0 mt-0.5 shadow-xs">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-[11px] uppercase tracking-wider text-[#C49338] font-semibold mb-1">
                    Store Address
                  </h4>
                  <p className="text-xs sm:text-sm text-[#2D211C] leading-relaxed">
                    {STORE_CONTACT.address}
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#DDD4C0] flex items-center justify-center text-[#C49338] flex-shrink-0 mt-0.5 shadow-xs">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-[11px] uppercase tracking-wider text-[#C49338] font-semibold mb-1">
                    Phone Consultation
                  </h4>
                  <p className="text-sm text-[#2D211C] font-mono font-medium">
                    {STORE_CONTACT.phoneDisplay}
                  </p>
                  <span className="text-[11px] text-[#74685F]">Available during showroom hours</span>
                </div>
              </div>

              {/* Timings */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#DDD4C0] flex items-center justify-center text-[#C49338] flex-shrink-0 mt-0.5 shadow-xs">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-[11px] uppercase tracking-wider text-[#C49338] font-semibold mb-1">
                    Business Hours
                  </h4>
                  <p className="text-sm text-[#2D211C]">
                    {STORE_CONTACT.timings}
                  </p>
                  <span className="text-[11px] text-emerald-800 font-medium">Open all 7 days for bridal appointments</span>
                </div>
              </div>

              {/* Instant WhatsApp CTA */}
              <div className="pt-4 border-t border-[#E2D5BE]">
                <a
                  href={`https://wa.me/${STORE_CONTACT.phoneRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-[#193C32] hover:bg-[#142F26] text-white font-medium text-xs uppercase tracking-wider rounded-xl transition-all shadow-md group"
                >
                  <MessageCircle className="w-4 h-4 text-[#C49338] group-hover:scale-110 transition-transform" />
                  <span>Chat on Official WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Contact & Appointment Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#F0E7D6] rounded-2xl p-7 sm:p-9 border border-[#DDD4C0] shadow-sm text-left">
            <h3 className="font-serif text-2xl text-[#2D211C] mb-1 font-normal">
              Send an Enquiry
            </h3>
            <p className="text-xs text-[#74685F] mb-6 font-sans">
              Fill out your details below and our jewellery specialist will connect with you promptly.
            </p>

            {submitted ? (
              <div className="p-8 sm:p-10 bg-white rounded-xl border border-[#DDD4C0] text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-serif text-2xl text-[#2D211C]">Enquiry Received with Gratitude</h4>
                <p className="text-xs sm:text-sm text-[#74685F] max-w-md mx-auto leading-relaxed">
                  Thank you, <span className="text-[#2D211C] font-semibold">{formData.name}</span>. Our jewellery consultants will reach out to you shortly at {formData.phone}.
                </p>

                <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href={`https://wa.me/${STORE_CONTACT.phoneRaw}?text=${encodeURIComponent(
                      `Hello Tirupati Jewellers, I just submitted an enquiry for ${formData.categoryInterest} under the name ${formData.name}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-[#193C32] hover:bg-[#142F26] text-white text-xs font-medium uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4 text-[#C49338]" />
                    <span>Follow Up on WhatsApp</span>
                  </a>

                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        phone: '',
                        email: '',
                        categoryInterest: 'Gold Jewellery',
                        message: ''
                      });
                    }}
                    className="px-6 py-3 bg-white text-[#2D211C] border border-[#DDD4C0] text-xs font-medium uppercase tracking-wider rounded-xl hover:bg-[#FAF7F0] cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Full Name */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#C49338] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Radhika Singhania"
                    className={`w-full bg-white text-sm text-[#2D211C] px-4 py-3 rounded-xl border ${
                      errors.name ? 'border-rose-500' : 'border-[#DDD4C0] focus:border-[#C49338]'
                    } focus:outline-none transition-colors`}
                  />
                  {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
                </div>

                {/* Phone & Email Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#C49338] mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 00000"
                      className={`w-full bg-white text-sm text-[#2D211C] px-4 py-3 rounded-xl border ${
                        errors.phone ? 'border-rose-500' : 'border-[#DDD4C0] focus:border-[#C49338]'
                      } focus:outline-none transition-colors`}
                    />
                    {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#C49338] mb-1.5">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="client@domain.com"
                      className={`w-full bg-white text-sm text-[#2D211C] px-4 py-3 rounded-xl border ${
                        errors.email ? 'border-rose-500' : 'border-[#DDD4C0] focus:border-[#C49338]'
                      } focus:outline-none transition-colors`}
                    />
                    {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
                  </div>
                </div>

                {/* Category of Interest */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#C49338] mb-1.5">
                    Jewellery of Interest
                  </label>
                  <select
                    value={formData.categoryInterest}
                    onChange={(e) => setFormData({ ...formData, categoryInterest: e.target.value })}
                    className="w-full bg-white text-sm text-[#2D211C] px-4 py-3 rounded-xl border border-[#DDD4C0] focus:border-[#C49338] focus:outline-none cursor-pointer"
                  >
                    <option value="Gold Jewellery">22K Gold Jewellery (Necklaces, Bangles, Kadas)</option>
                    <option value="Bridal Jewellery">Bridal Jewellery & Trousseau Sets</option>
                    <option value="Diamond Rings">Solitaires & Diamond Cocktail Rings</option>
                    <option value="Silver Collections">925 Silver Payal, Hasli & Articles</option>
                    <option value="Silver Idols & Pooja Items">Silver Idols & Pooja Articles</option>
                    <option value="Custom Bespoke Order">Custom Bespoke Design Consultation</option>
                  </select>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#C49338] mb-1.5">
                    Enquiry Details / Requirements *
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Specify the design requirements, gold purity, approximate weight or occasion date..."
                    className={`w-full bg-white text-sm text-[#2D211C] px-4 py-3 rounded-xl border ${
                      errors.message ? 'border-rose-500' : 'border-[#DDD4C0] focus:border-[#C49338]'
                    } focus:outline-none resize-none transition-colors`}
                  />
                  {errors.message && <p className="text-xs text-rose-500 mt-1">{errors.message}</p>}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full py-4 px-6 bg-[#193C32] hover:bg-[#142F26] text-white font-sans text-xs tracking-widest uppercase font-medium rounded-xl transition-all shadow-md flex items-center justify-center gap-2.5 cursor-pointer group"
                >
                  <Send className="w-3.5 h-3.5 text-[#C49338] group-hover:translate-x-1 transition-transform" />
                  <span>Submit Jewellery Enquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
