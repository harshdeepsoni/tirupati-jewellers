const Product = require('../models/Product');
const { logActivity } = require('../utils/activityLogger');

// @desc    Get inventory items with stock filters
// @route   GET /api/inventory
// @access  Protected (Admin)
const getInventory = async (req, res) => {
  try {
    const { status, search, metal, page = 1, limit = 50 } = req.query;

    const query = {};

    if (status === 'low_stock') {
      query.$expr = { $lte: ['$stockQuantity', '$minStockAlert'] };
      query.stockQuantity = { $gt: 0 };
    } else if (status === 'out_of_stock') {
      query.$or = [{ stockQuantity: { $lte: 0 } }, { inStock: false }];
    } else if (status === 'in_stock') {
      query.stockQuantity = { $gt: 0 };
      query.inStock = true;
    }

    if (metal) query.metal = metal;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const totalCount = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort({ stockQuantity: 1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('sku name metal purity category weight stockQuantity minStockAlert inStock thumbnailImage images');

    // Summary counters
    const totalItems = await Product.countDocuments();
    const lowStockCount = await Product.countDocuments({
      $expr: { $lte: ['$stockQuantity', '$minStockAlert'] },
      stockQuantity: { $gt: 0 },
    });
    const outOfStockCount = await Product.countDocuments({
      $or: [{ stockQuantity: { $lte: 0 } }, { inStock: false }],
    });

    res.json({
      success: true,
      summary: {
        totalItems,
        lowStockCount,
        outOfStockCount,
        healthyCount: totalItems - lowStockCount - outOfStockCount,
      },
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      inventory: products,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Quick update stock quantity or availability toggle
// @route   PUT /api/inventory/:id
// @access  Protected (Admin)
const updateStock = async (req, res) => {
  try {
    const { stockQuantity, inStock, minStockAlert } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const oldStock = product.stockQuantity;

    if (stockQuantity !== undefined) {
      product.stockQuantity = Math.max(0, parseInt(stockQuantity));
      product.inStock = product.stockQuantity > 0;
    }
    if (inStock !== undefined) product.inStock = Boolean(inStock);
    if (minStockAlert !== undefined) product.minStockAlert = parseInt(minStockAlert);

    await product.save();

    await logActivity(req, 'STOCK_UPDATE', `${product.sku} - ${product.name}`, {
      oldStock,
      newStock: product.stockQuantity,
      inStock: product.inStock,
    });

    res.json({
      success: true,
      message: `Stock for ${product.sku} updated to ${product.stockQuantity} units.`,
      product,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getInventory,
  updateStock,
};
