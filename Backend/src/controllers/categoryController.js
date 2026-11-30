const Category = require('../models/Category');

const DEFAULT_CATEGORIES = [
  {
    slug: 'rings',
    name: 'Rings',
    metal: 'Gold',
    image: '/src/assets/categories/gold-rings.jpg',
    description: 'Solitaire, Bridal, Floral & Classic 22K/18K Gold Rings',
    order: 1,
  },
  {
    slug: 'necklaces',
    name: 'Necklaces',
    metal: 'Gold',
    image: '/src/assets/categories/gold-necklaces.jpg',
    description: 'Royal Kundan, Temple & Choker 22K Gold Necklaces',
    order: 2,
  },
  {
    slug: 'earrings',
    name: 'Earrings',
    metal: 'Gold',
    image: '/src/assets/categories/gold-earrings.jpg',
    description: 'Jhumkas, Chandbalis, Drops & Tops in Hallmarked Gold',
    order: 3,
  },
  {
    slug: 'bangles',
    name: 'Bangles',
    metal: 'Gold',
    image: '/src/assets/categories/gold-bangles.jpg',
    description: 'Kadas, Broad Patlas & Daily Wear 22K Gold Bangles',
    order: 4,
  },
  {
    slug: 'silver-collection',
    name: 'Silver Collection',
    metal: 'Silver',
    image: '/src/assets/categories/silver-necklaces.jpg',
    description: '925 Sterling Silver Jewellery, Payal & 999 Idols',
    order: 5,
  },
];

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const { metal } = req.query;
    const query = { isActive: true };

    if (metal) {
      query.$or = [{ metal: new RegExp(`^${metal}$`, 'i') }, { metal: 'Both' }];
    }

    let categories = await Category.find(query).sort({ order: 1 });

    if (!categories || categories.length === 0) {
      // Seed default categories
      await Category.insertMany(DEFAULT_CATEGORIES);
      categories = await Category.find(query).sort({ order: 1 });
    }

    res.json({
      success: true,
      categories,
    });
  } catch (error) {
    res.json({
      success: true,
      categories: DEFAULT_CATEGORIES,
      isFallback: true,
    });
  }
};

module.exports = {
  getCategories,
  DEFAULT_CATEGORIES,
};
