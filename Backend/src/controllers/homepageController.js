const HomepageConfig = require('../models/HomepageConfig');
const { logActivity } = require('../utils/activityLogger');

const DEFAULT_HOMEPAGE_CONFIG = {
  announcementBar: {
    enabled: true,
    text: 'Insured All-India Delivery · 100% BIS Hallmarked Gold · 15-Day Exchange',
    link: '/gold',
  },
  heroCarousel: {
    enabled: true,
    autoplaySpeed: 5000,
    slides: [
      {
        id: 'slide-1',
        title: 'Imperial Bridal Trousseau',
        subtitle: 'Handcrafted 22K Hallmarked Gold, Uncut Polki & Kundan masterpieces created by master karigars.',
        image: '/src/assets/hero-slide-1.jpg',
        tag: 'ROYAL RAJWADA WEDDING',
        buttonText: 'Explore Bridal Collection',
        buttonLink: '/gold?category=bridal',
        active: true,
        order: 1,
      },
      {
        id: 'slide-2',
        title: 'Sacred Temple Gold Art',
        subtitle: 'Devotional jewellery inspired by South Indian temples, featuring hand-carved deities in solid 22K gold.',
        image: '/src/assets/hero-slide-2.jpg',
        tag: 'HERITAGE TEMPLE WORK',
        buttonText: 'View Temple Ornaments',
        buttonLink: '/gold?category=necklaces',
        active: true,
        order: 2,
      },
      {
        id: 'slide-3',
        title: 'Nawabi Raani Haar & Chokers',
        subtitle: 'Opulent multi-layered ceremonial necklaces adorned with natural Colombian emeralds and South Sea pearls.',
        image: '/src/assets/hero-slide-3.jpg',
        tag: 'CEREMONIAL GRAND MASTERPIECES',
        buttonText: 'Discover Royal Haars',
        buttonLink: '/gold?category=necklaces',
        active: true,
        order: 3,
      },
      {
        id: 'slide-4',
        title: 'Royal Rajputana Kadas & Bangles',
        subtitle: 'Solid gold broad kadas with intricate embossed relief work and timeless meenakari engraving.',
        image: '/src/assets/hero-slide-4.jpg',
        tag: 'ROYAL KADAS & BANGLES',
        buttonText: 'Explore Bangles',
        buttonLink: '/gold?category=bangles',
        active: true,
        order: 4,
      },
      {
        id: 'slide-5',
        title: 'Diamond-Cut Solitaire Bands & Rings',
        subtitle: 'Signature cocktail statement rings and daily wear rings in hallmark 22K and 18K yellow gold.',
        image: '/src/assets/hero-slide-5.jpg',
        tag: 'FINE COCKTAIL RINGS',
        buttonText: 'Shop Rings',
        buttonLink: '/gold?category=rings',
        active: true,
        order: 5,
      },
      {
        id: 'slide-6',
        title: 'Pure 925 Sterling Silver Artistry',
        subtitle: 'Pure 999 devotional idols, traditional bridal payal, antique silver haslis, and everyday silver ornaments.',
        image: '/src/assets/hero-slide-6.jpg',
        tag: 'SACRED 925 & 999 SILVER',
        buttonText: 'Explore Silver Gallery',
        buttonLink: '/silver',
        active: true,
        order: 6,
      },
    ],
  },
  sections: [
    { id: 'announcement', title: 'Announcement Bar', enabled: true, order: 0 },
    { id: 'hero', title: 'Hero Carousel', enabled: true, order: 1 },
    { id: 'rateStrip', title: 'Live Bhav Bar', enabled: true, order: 2 },
    { id: 'categories', title: 'Shop by Category', enabled: true, order: 3 },
    { id: 'goldSection', title: 'Gold Collection Showcase', enabled: true, order: 4 },
    { id: 'silverSection', title: 'Silver Artistry Showcase', enabled: true, order: 5 },
    { id: 'bestsellers', title: 'Curated Bestsellers', enabled: true, order: 6 },
    { id: 'newArrivals', title: 'New Royal Arrivals', enabled: true, order: 7 },
    { id: 'bridal', title: 'Imperial Bridal Jewellery', enabled: true, order: 8 },
    { id: 'customDesign', title: 'Custom Karigar Studio', enabled: true, order: 9 },
    { id: 'benefits', title: 'Why Choose Tirupati', enabled: true, order: 10 },
    { id: 'testimonials', title: 'Customer Blessings', enabled: true, order: 11 },
    { id: 'instagram', title: 'Instagram Showcase', enabled: true, order: 12 },
    { id: 'footer', title: 'Showroom Footer', enabled: true, order: 13 },
  ],
  customDesign: {
    enabled: true,
    badge: 'Custom Karigar Studio',
    heading: 'Apna Design, Hamare Karigar',
    description:
      'Have an ancestral heirloom or a bespoke jewellery dream? Bring your sketches, photos, or concepts directly to our master karigars in Behror for made-to-order handcrafted perfection.',
    image: '/src/assets/custom-design-box.jpg',
    buttonText: 'Inquire on WhatsApp',
    whatsappText: 'Hello Tirupati Jewellers, I have a custom jewellery design enquiry.',
  },
  bridalBanner: {
    enabled: true,
    heading: 'Imperial Bridal Trousseau',
    subheading: '22K Kundan Polki & Antique Temple Gold',
    image: 'https://images.unsplash.com/photo-1748798856811-6a9a2941f685?q=80&w=1000&auto=format&fit=crop',
    link: '/gold?category=bridal',
  },
};

// @desc    Get homepage configuration (Public for frontend)
// @route   GET /api/homepage
// @access  Public
const getHomepageConfig = async (req, res) => {
  try {
    let config = await HomepageConfig.findOne().sort({ createdAt: -1 });
    if (!config) {
      config = await HomepageConfig.create(DEFAULT_HOMEPAGE_CONFIG);
    }
    res.json({
      success: true,
      config,
    });
  } catch (error) {
    res.json({
      success: true,
      config: DEFAULT_HOMEPAGE_CONFIG,
      isFallback: true,
    });
  }
};

// @desc    Update homepage configuration (Admin CMS)
// @route   PUT /api/homepage
// @access  Protected (Admin)
const updateHomepageConfig = async (req, res) => {
  try {
    let config = await HomepageConfig.findOne().sort({ createdAt: -1 });
    if (!config) {
      config = new HomepageConfig(DEFAULT_HOMEPAGE_CONFIG);
    }

    const {
      announcementBar,
      heroCarousel,
      sections,
      customDesign,
      bridalBanner,
      trustPoints,
    } = req.body;

    if (announcementBar) config.announcementBar = announcementBar;
    if (heroCarousel) config.heroCarousel = heroCarousel;
    if (sections) config.sections = sections;
    if (customDesign) config.customDesign = customDesign;
    if (bridalBanner) config.bridalBanner = bridalBanner;
    if (trustPoints) config.trustPoints = trustPoints;

    config.updatedBy = req.admin?.name || 'Admin';
    config.lastPublishedAt = new Date();

    await config.save();

    await logActivity(req, 'HOMEPAGE_UPDATE', 'Homepage Content & Carousel', {
      slidesCount: config.heroCarousel?.slides?.length,
      sectionsCount: config.sections?.length,
    });

    res.json({
      success: true,
      message: 'Homepage content & visual layout successfully published to live website!',
      config,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getHomepageConfig,
  updateHomepageConfig,
  DEFAULT_HOMEPAGE_CONFIG,
};
