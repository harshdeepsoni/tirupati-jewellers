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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      setSubmitted(true);
      // Generate pre-filled WhatsApp link option
      const whatsappMsg = encodeURIComponent(
`Hello Tirupati Jewellers,

I submitted a website contact enquiry:
• Name: ${formData.name}
• Phone: ${formData.phone}
• Email: ${formData.email || 'N/A'}
• Interest: ${formData.categoryInterest}
• Message: ${formData.message}`
      );
      // Store in state or redirect option
    }
  };

  return (
    <div className="bg-[#0B0B0B] text-[#F5F1E8] min-h-screen pb-24">
      {/* Header Banner */}
      <div className="py-20 bg-gradient-to-b from-[#151515] to-[#0B0B0B] border-b border-[#D4AF6E]/20 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-[#D4AF6E] text-xs font-semibold tracking-widest uppercase mb-3 px-3.5 py-1 rounded-full bg-[#1C180E] border border-[#D4AF6E]/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Connect with Tirupati Jewellers</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl text-[#F5F1E8] mb-4">
            Contact & <span className="text-gold-gradient font-semibold">Showroom Visit</span>
          </h1>

          <p className="max-w-xl mx-auto text-sm sm:text-base text-[#A7A7A7] leading-relaxed">
            Have a custom jewellery enquiry or wish to schedule a private bridal viewing? We welcome you to reach out via WhatsApp, phone, or visit our showroom.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Contact Cards & Showroom Details (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#151515] p-6 sm:p-8 rounded-2xl border border-[#D4AF6E]/20 space-y-6 shadow-xl">
              <h3 className="font-serif text-2xl text-[#F5F1E8] pb-4 border-b border-white/10">
                Showroom Information
              </h3>

              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#1F1C15] border border-[#D4AF6E]/30 flex items-center justify-center text-[#D4AF6E] flex-shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-[#D4AF6E] font-semibold mb-1">
                    Store Address (Placeholder)
                  </h4>
                  <p className="text-sm text-[#F5F1E8] leading-relaxed">
                    {STORE_CONTACT.address}
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#1F1C15] border border-[#D4AF6E]/30 flex items-center justify-center text-[#D4AF6E] flex-shrink-0 mt-0.5">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-[#D4AF6E] font-semibold mb-1">
                    Phone Consultation (Placeholder)
                  </h4>
                  <p className="text-sm text-[#F5F1E8] font-mono">
                    {STORE_CONTACT.phoneDisplay}
                  </p>
                  <span className="text-[11px] text-[#A7A7A7]">Available during showroom hours</span>
                </div>
              </div>

              {/* Timings */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#1F1C15] border border-[#D4AF6E]/30 flex items-center justify-center text-[#D4AF6E] flex-shrink-0 mt-0.5">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-[#D4AF6E] font-semibold mb-1">
                    Business Hours
                  </h4>
                  <p className="text-sm text-[#F5F1E8]">
                    {STORE_CONTACT.timings}
                  </p>
                  <span className="text-[11px] text-emerald-400">Open all 7 days for bridal appointments</span>
                </div>
              </div>

              {/* Instant WhatsApp CTA */}
              <div className="pt-4 border-t border-white/10">
                <a
                  href={`https://wa.me/${STORE_CONTACT.phoneRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold text-xs uppercase tracking-wider shadow-lg transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on Official WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Google Maps Interactive Placeholder */}
            <div className="bg-[#151515] p-5 rounded-2xl border border-white/10">
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-semibold text-[#D4AF6E] uppercase tracking-wider">
                  Showroom Location Map
                </span>
                <span className="text-[#A7A7A7]">[Google Maps Placeholder]</span>
              </div>
              <div className="w-full h-48 rounded-xl bg-[#1C1C1C] border border-white/10 flex flex-col items-center justify-center p-4 text-center text-xs text-[#A7A7A7]">
                <MapPin className="w-8 h-8 text-[#D4AF6E] mb-2" />
                <p className="font-serif text-[#F5F1E8] text-base mb-1">Tirupati Jewellers Flagship Showroom</p>
                <p className="text-[11px] max-w-xs text-[#A7A7A7]">
                  Interactive Google Maps widget ready to be linked with verified showroom coordinates.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Contact & Appointment Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#151515] p-6 sm:p-10 rounded-2xl border border-[#D4AF6E]/30 shadow-2xl">
            <h3 className="font-serif text-2xl sm:text-3xl text-[#F5F1E8] mb-2">
              Send an <span className="text-gold-gradient font-semibold">Enquiry</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#A7A7A7] mb-8">
              Fill out your details below and our jewellery specialist will connect with you promptly.
            </p>

            {submitted ? (
              <div className="p-8 rounded-xl bg-[#1C180E] border border-[#D4AF6E]/50 text-center space-y-4 animate-fade-in">
                <CheckCircle2 className="w-12 h-12 text-[#D4AF6E] mx-auto" />
                <h4 className="font-serif text-2xl text-[#F5F1E8]">Enquiry Received with Gratitude</h4>
                <p className="text-sm text-[#A7A7A7] max-w-md mx-auto">
                  Thank you, <span className="text-[#F5F1E8] font-medium">{formData.name}</span>. Our jewellery consultants will reach out to you shortly at {formData.phone}.
                </p>

                <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href={`https://wa.me/${STORE_CONTACT.phoneRaw}?text=${encodeURIComponent(
                      `Hello Tirupati Jewellers, I just submitted an enquiry for ${formData.categoryInterest} under the name ${formData.name}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-xl bg-[#25D366] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Follow Up Immediately on WhatsApp</span>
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
                    className="px-6 py-3 rounded-xl bg-[#252525] text-[#F5F1E8] text-xs font-medium uppercase tracking-wider hover:bg-[#303030]"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Radhika Singhania"
                    className={`w-full bg-[#1F1F1F] text-sm text-[#F5F1E8] px-4 py-3 rounded-xl border ${
                      errors.name ? 'border-rose-500' : 'border-white/10 focus:border-[#D4AF6E]'
                    } focus:outline-none`}
                  />
                  {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
                </div>

                {/* Phone & Email Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 00000"
                      className={`w-full bg-[#1F1F1F] text-sm text-[#F5F1E8] px-4 py-3 rounded-xl border ${
                        errors.phone ? 'border-rose-500' : 'border-white/10 focus:border-[#D4AF6E]'
                      } focus:outline-none`}
                    />
                    {errors.phone && <p className="text-xs text-rose-400 mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] mb-2">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="client@domain.com"
                      className={`w-full bg-[#1F1F1F] text-sm text-[#F5F1E8] px-4 py-3 rounded-xl border ${
                        errors.email ? 'border-rose-500' : 'border-white/10 focus:border-[#D4AF6E]'
                      } focus:outline-none`}
                    />
                    {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
                  </div>
                </div>

                {/* Category of Interest */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] mb-2">
                    Jewellery of Interest
                  </label>
                  <select
                    value={formData.categoryInterest}
                    onChange={(e) => setFormData({ ...formData, categoryInterest: e.target.value })}
                    className="w-full bg-[#1F1F1F] text-sm text-[#F5F1E8] px-4 py-3 rounded-xl border border-white/10 focus:border-[#D4AF6E] focus:outline-none cursor-pointer"
                  >
                    <option value="Gold Jewellery">Gold Jewellery (Necklaces, Bangles, Kadas)</option>
                    <option value="Bridal Jewellery">Bridal Jewellery & Trousseau Sets</option>
                    <option value="Silver Payal & Anklets">Silver Payal & Anklets</option>
                    <option value="Silver Idols & Pooja Items">Silver Idols & Pooja Articles</option>
                    <option value="Custom Bespoke Order">Custom Bespoke Design Consultation</option>
                  </select>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4AF6E] mb-2">
                    Enquiry Details / Requirements *
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Specify the design code, desired gold weight, occasion date, or custom requirements..."
                    className={`w-full bg-[#1F1F1F] text-sm text-[#F5F1E8] px-4 py-3 rounded-xl border ${
                      errors.message ? 'border-rose-500' : 'border-white/10 focus:border-[#D4AF6E]'
                    } focus:outline-none resize-none`}
                  />
                  {errors.message && <p className="text-xs text-rose-400 mt-1">{errors.message}</p>}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full py-4 px-6 rounded-xl bg-[#D4AF6E] hover:bg-[#C5A05A] text-[#0B0B0B] font-bold text-xs uppercase tracking-widest shadow-xl transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,175,110,0.4)] flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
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
