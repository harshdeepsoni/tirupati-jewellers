const mongoose = require('mongoose');

const slideSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  image: { type: String, required: true },
  tag: { type: String, default: '' },
  buttonText: { type: String, default: 'Explore Collection' },
  buttonLink: { type: String, default: '/gold' },
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
});

const sectionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  heading: { type: String, default: '' },
  subheading: { type: String, default: '' },
  enabled: { type: Boolean, default: true },
  order: { type: Number, required: true },
});

const homepageConfigSchema = new mongoose.Schema(
  {
    announcementBar: {
      enabled: { type: Boolean, default: true },
      text: { type: String, default: 'Insured All-India Delivery · 100% BIS Hallmarked Gold · 15-Day Exchange' },
      link: { type: String, default: '/gold' },
    },
    heroCarousel: {
      enabled: { type: Boolean, default: true },
      autoplaySpeed: { type: Number, default: 5000 },
      slides: [slideSchema],
    },
    sections: [sectionSchema],
    customDesign: {
      enabled: { type: Boolean, default: true },
      badge: { type: String, default: 'Custom Karigar Studio' },
      heading: { type: String, default: 'Apna Design, Hamare Karigar' },
      description: {
        type: String,
        default: 'Have an ancestral heirloom or a bespoke jewellery dream? Bring your sketches, photos, or concepts directly to our master karigars in Behror for made-to-order handcrafted perfection.',
      },
      image: { type: String, default: '/src/assets/custom-design-box.jpg' },
      buttonText: { type: String, default: 'Inquire on WhatsApp' },
      whatsappText: { type: String, default: 'Hello Tirupati Jewellers, I have a custom jewellery design enquiry.' },
    },
    bridalBanner: {
      enabled: { type: Boolean, default: true },
      heading: { type: String, default: 'Imperial Bridal Trousseau' },
      subheading: { type: String, default: '22K Kundan Polki & Antique Temple Gold' },
      image: { type: String, default: 'https://images.unsplash.com/photo-1748798856811-6a9a2941f685?q=80&w=1000&auto=format&fit=crop' },
      link: { type: String, default: '/gold?category=bridal' },
    },
    trustPoints: [
      {
        icon: { type: String, default: 'ShieldCheck' },
        title: { type: String, default: '100% BIS Hallmarked' },
        description: { type: String, default: 'Government-certified 916 & 750 purity laser stamped on every piece.' },
      },
      {
        icon: { type: String, default: 'Sparkles' },
        title: { type: String, default: 'Transparent Making Charges' },
        description: { type: String, default: 'Direct karigar pricing with zero hidden fees on net weight.' },
      },
      {
        icon: { type: String, default: 'Truck' },
        title: { type: String, default: '100% Insured Transit' },
        description: { type: String, default: 'Tamper-evident luxury packaging delivered safely across India.' },
      },
      {
        icon: { type: String, default: 'HeartHandshake' },
        title: { type: String, default: 'Showroom Guarantee' },
        description: { type: String, default: 'Trusted family jeweler in Behror Sarafa Bazar for generations.' },
      },
    ],
    updatedBy: { type: String, default: 'Admin' },
    lastPublishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HomepageConfig', homepageConfigSchema);
