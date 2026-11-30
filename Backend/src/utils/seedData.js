require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Rate = require('../models/Rate');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { DEFAULT_RATES } = require('../controllers/rateController');
const { DEFAULT_CATEGORIES } = require('../controllers/categoryController');

const SAMPLE_PRODUCTS = [
  {
    sku: 'TJ-GLD-101',
    name: 'Royal Rajwada Kundan Polki Choker Set',
    metal: 'Gold',
    purity: '22K',
    category: 'necklaces',
    weight: 64.8,
    makingChargePercent: 14,
    description: 'An imperial heirloom choker set modeled in full bridal grandeur. Crafted with opulent Kundan setting and intricate reverse meenakari work, embellished with natural seed pearls and dangling ruby drops.',
    images: [
      'https://images.unsplash.com/photo-1748798856811-6a9a2941f685?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1753996157689-dc7d133eee64?q=80&w=1000&auto=format&fit=crop',
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    inStock: true,
    tags: ['Bridal', 'Kundan', 'Choker', 'Meenakari', '22K'],
  },
  {
    sku: 'TJ-GLD-102',
    name: 'Nawabi Heritage 22K Gold Raani Haar',
    metal: 'Gold',
    purity: '22K',
    category: 'necklaces',
    weight: 52.3,
    makingChargePercent: 12,
    description: 'A breathtaking long ceremonial necklace modeled on an Indian royal portrait. Elaborate hand-carved floral motifs, graduating gold spheres, and bezel-set emerald pendants radiating timeless majesty.',
    images: [
      'https://images.unsplash.com/photo-1753996157689-dc7d133eee64?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1748798856811-6a9a2941f685?q=80&w=1000&auto=format&fit=crop',
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    inStock: true,
    tags: ['Raani Haar', 'Royal', 'Bridal', 'Emeralds'],
  },
  {
    sku: 'TJ-GLD-201',
    name: 'Maharani Floral Cluster 22K Gold Ring',
    metal: 'Gold',
    purity: '22K',
    category: 'rings',
    weight: 11.4,
    makingChargePercent: 12,
    description: 'A magnificent cocktail statement ring crafted with layered petals and fine filigree wirework, finished with a central brilliant diamond cut accent.',
    images: [
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=1000&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1000&auto=format&fit=crop',
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    inStock: true,
    tags: ['Floral', 'Cocktail Ring', '22K', 'Statement'],
  },
  {
    sku: 'TJ-GLD-202',
    name: 'Royal Rajputi Solitaire Band Ring',
    metal: 'Gold',
    purity: '22K',
    category: 'rings',
    weight: 8.6,
    makingChargePercent: 10,
    description: 'Handcrafted signet and band ring embodying noble simplicity. Carved border detailing with high-mirror polish.',
    images: [
      'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?q=80&w=1000&auto=format&fit=crop',
    ],
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: true,
    inStock: true,
    tags: ['Band', 'Solitaire', 'Daily Wear'],
  },
  {
    sku: 'TJ-GLD-301',
    name: 'Devangana Antique Mayur Jhumka',
    metal: 'Gold',
    purity: '22K',
    category: 'earrings',
    weight: 28.5,
    makingChargePercent: 13,
    description: 'Traditional multi-tier bell jhumkas crowned with dancing peacock motifs, intricate pearl fringes, and micro-granulation work.',
    images: [
      'https://images.unsplash.com/photo-1630019852942-f89202989a59?q=80&w=1000&auto=format&fit=crop',
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    inStock: true,
    tags: ['Jhumka', 'Temple', 'Peacock', 'Bridal'],
  },
  {
    sku: 'TJ-GLD-401',
    name: 'Rajputana Royal Broad Kada (Pair)',
    metal: 'Gold',
    purity: '22K',
    category: 'bangles',
    weight: 56.2,
    makingChargePercent: 12,
    description: 'Exquisite pair of traditional solid gold broad kadas with screw lock mechanism, adorned with royal floral repoussé engraving.',
    images: [
      'https://images.unsplash.com/photo-1611591475878-8f3b0c51b3f5?q=80&w=1000&auto=format&fit=crop',
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    inStock: true,
    tags: ['Kada', 'Bangles', 'Pair', 'Royal'],
  },
  {
    sku: 'TJ-SLV-501',
    name: 'Imperial 925 Sterling Silver Royal Hasli',
    metal: 'Silver',
    purity: '925',
    category: 'silver-collection',
    weight: 62.0,
    makingChargePercent: 15,
    description: 'Handcrafted antique tribal silver choker necklace adorned with intricate wire filigree and dangling bell drops.',
    images: [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=1000&auto=format&fit=crop',
    ],
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    inStock: true,
    tags: ['Silver', '925', 'Hasli', 'Tribal'],
  },
  {
    sku: 'TJ-SLV-502',
    name: 'Sacred 999 Pure Silver Laxmi Ganesh Idol (Pair)',
    metal: 'Silver',
    purity: '999',
    category: 'silver-collection',
    weight: 105.0,
    makingChargePercent: 10,
    description: 'Divine handcrafted pair of Lord Ganesha and Goddess Lakshmi in 99.9% fine silver for Diwali puja, housewarming, and auspicious gifting.',
    images: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=1000&auto=format&fit=crop',
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    inStock: true,
    tags: ['999 Silver', 'Idols', 'Puja', 'Ganesh', 'Laxmi'],
  },
];

const seedDatabase = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tirupati_jewellers';

  try {
    console.log(`[Seeder] Connecting to MongoDB: ${uri}...`);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`[Seeder] Connected successfully.`);

    // 1. Seed / Update Admin User
    const adminUsername = (process.env.ADMIN_USERNAME || 'admin').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin@tirupati2026';

    let admin = await Admin.findOne({ username: adminUsername });
    if (!admin) {
      admin = await Admin.create({
        username: adminUsername,
        password: adminPassword,
        name: 'Tirupati Jewellers Superadmin',
        role: 'superadmin',
      });
      console.log(`✓ Admin created -> Username: ${adminUsername} | Password: ${adminPassword}`);
    } else {
      console.log(`✓ Admin user "${adminUsername}" already exists.`);
    }

    // 2. Seed Rates
    const ratesCount = await Rate.countDocuments();
    if (ratesCount === 0) {
      await Rate.create(DEFAULT_RATES);
      console.log(`✓ Official Gold & Silver Rates seeded.`);
    } else {
      console.log(`✓ Rates collection already populated (${ratesCount} records).`);
    }

    // 3. Seed Categories
    for (const cat of DEFAULT_CATEGORIES) {
      await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
    }
    console.log(`✓ Jewellery categories seeded.`);

    // 4. Products: Left blank as requested so real store items can be added via /admin
    console.log(`✓ Products catalogue kept blank for real store inventory.`);

    console.log(`\n🎉 [Database Seeding Finished Successfully!]`);
    process.exit(0);
  } catch (error) {
    console.warn(`[Seeder Notice] Unable to connect to MongoDB: ${error.message}`);
    console.warn(`If MongoDB is not running locally, configure MONGODB_URI in Backend/.env`);
    process.exit(0);
  }
};

seedDatabase();
