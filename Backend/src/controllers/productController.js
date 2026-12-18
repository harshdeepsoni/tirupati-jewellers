const Product = require('../models/Product');
const Rate = require('../models/Rate');
const { calculateProductPrice } = require('../utils/priceHelper');
const { DEFAULT_RATES } = require('./rateController');
const { logActivity } = require('../utils/activityLogger');
const { notifySubscribersNewProduct } = require('../utils/notificationService');

const normalizeProductCategory = (rawCat = '', name = '') => {
  const c = String(rawCat || '').toLowerCase().trim();
  if (c === 'nosepin' || c === 'nose pin' || c === 'nosepins') return 'nose-pins';
  if (c === 'bracelet') return 'bracelets';
  if (c === 'kadas' || c === 'kadas for mens' || c === 'kadas for men') return 'kada';
  if (c) return c;

  const n = String(name || '').toLowerCase();
  if (n.includes('earring')) return 'earrings';
  if (n.includes('ring')) return 'rings';
  if (n.includes('necklace') || n.includes('choker') || n.includes('chokar')) return 'necklaces';
  if (n.includes('mangalsutra')) return 'mangalsutra';
  if (n.includes('kada')) return 'kada';
  if (n.includes('bangle')) return 'bangles';
  return 'rings';
};

// Helper to attach dynamic price
const attachLivePrice = (product, rates) => {
  const prodObj = product.toObject ? product.toObject() : { ...product };
  const pricing = calculateProductPrice(prodObj, rates);
  return {
    ...prodObj,
    calculatedPrice: pricing.totalPrice,
    priceBreakdown: pricing,
  };
};

// @desc    Get all products with filtering, search, pagination
// @route   GET /api/products
// @access  Public (or Admin with adminView=true)
const getProducts = async (req, res) => {
  try {
    const {
      metal,
      category,
      subcategory,
      purity,
      status,
      search,
      isFeatured,
      isBestSeller,
      isNewArrival,
      inStock,
      sort,
      adminView,
      page = 1,
      limit = 50,
    } = req.query;

    const query = {};

    // For public website, only show published products unless adminView=true
    if (adminView !== 'true') {
      query.status = 'published';
    } else if (status && status !== 'all') {
      query.status = status;
    }

    if (metal) query.metal = new RegExp(`^${metal}$`, 'i');
    if (category && category !== 'all') query.category = new RegExp(`^${category}$`, 'i');
    if (subcategory) query.subcategory = new RegExp(`^${subcategory}$`, 'i');
    if (purity) query.purity = purity;
    if (isFeatured === 'true') query.isFeatured = true;
    if (isBestSeller === 'true') query.isBestSeller = true;
    if (isNewArrival === 'true') query.isNewArrival = true;
    if (inStock === 'true') query.inStock = true;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    // Sort options
    let sortOption = { createdAt: -1 };
    if (sort === 'weight_asc') sortOption = { weight: 1 };
    else if (sort === 'weight_desc') sortOption = { weight: -1 };
    else if (sort === 'name_asc') sortOption = { name: 1 };
    else if (sort === 'views_desc') sortOption = { viewsCount: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [totalCount, products, latestRate] = await Promise.all([
      Product.countDocuments(query),
      Product.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Rate.findOne().sort({ createdAt: -1 }).lean(),
    ]);

    const rates = latestRate || DEFAULT_RATES;
    const productsWithLivePrices = products.map((p) => attachLivePrice(p, rates));

    if (adminView !== 'true') {
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    }

    res.json({
      success: true,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      count: productsWithLivePrices.length,
      products: productsWithLivePrices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single product by ID, SKU, or Slug
// @route   GET /api/products/:identifier
// @access  Public
const getProductById = async (req, res) => {
  try {
    const { identifier } = req.params;
    const findProductPromise = identifier.match(/^[0-9a-fA-F]{24}$/)
      ? Product.findById(identifier).lean()
      : Product.findOne({
          $or: [{ sku: identifier.toUpperCase() }, { slug: identifier.toLowerCase() }],
        }).lean();

    const [product, latestRate] = await Promise.all([
      findProductPromise,
      Rate.findOne().sort({ createdAt: -1 }).lean(),
    ]);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Jewellery piece not found in catalogue.',
      });
    }

    const rates = latestRate || DEFAULT_RATES;

    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    res.json({
      success: true,
      product: attachLivePrice(product, rates),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create a new product (Admin)
// @route   POST /api/products
// @access  Protected (Admin)
const createProduct = async (req, res) => {
  try {
    const {
      sku,
      name,
      metal,
      purity,
      category,
      subcategory,
      weight,
      size,
      makingChargePercent,
      stoneCharges,
      additionalCharges,
      fixedPrice,
      images,
      thumbnailImage,
      description,
      status,
      inStock,
      stockQuantity,
      minStockAlert,
      isFeatured,
      isBestSeller,
      isNewArrival,
      tags,
      seoTitle,
      seoDescription,
    } = req.body;

    if (!name || weight === undefined || weight === null || weight === '') {
      return res.status(400).json({
        success: false,
        message: 'Jewellery Name and Weight in grams are required.',
      });
    }

    const cleanSku = (sku && sku.trim())
      ? sku.trim().toUpperCase()
      : `TJ-${(metal || 'Gold').toUpperCase() === 'SILVER' ? 'SLV' : 'GLD'}-${Date.now().toString().slice(-6)}`;

    const existing = await Product.findOne({ sku: cleanSku });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Product with SKU "${cleanSku}" already exists.`,
      });
    }

    const imgArray = Array.isArray(images) ? images : images ? [images] : [];
    const thumb = thumbnailImage || (imgArray.length > 0 ? imgArray[0] : '');

    const newProduct = await Product.create({
      sku: cleanSku,
      name: name.trim(),
      metal: metal || 'Gold',
      purity: purity || (metal === 'Silver' ? '925' : '22K'),
      category: normalizeProductCategory(category, name),
      subcategory: subcategory ? subcategory.trim() : '',
      weight: parseFloat(weight),
      size: size || '',
      makingChargePercent: makingChargePercent !== undefined ? parseFloat(makingChargePercent) : 12,
      stoneCharges: stoneCharges ? parseFloat(stoneCharges) : 0,
      additionalCharges: additionalCharges ? parseFloat(additionalCharges) : 0,
      fixedPrice: fixedPrice ? parseFloat(fixedPrice) : null,
      images: imgArray,
      thumbnailImage: thumb,
      description: description || '',
      status: status || 'published',
      inStock: inStock !== undefined ? inStock : true,
      stockQuantity: stockQuantity !== undefined ? parseInt(stockQuantity) : 5,
      minStockAlert: minStockAlert !== undefined ? parseInt(minStockAlert) : 2,
      isFeatured: !!isFeatured,
      isBestSeller: !!isBestSeller,
      isNewArrival: !!isNewArrival,
      tags: Array.isArray(tags) ? tags : [],
      seoTitle: seoTitle || '',
      seoDescription: seoDescription || '',
    });

    await logActivity(req, 'PRODUCT_CREATE', `${newProduct.sku} - ${newProduct.name}`, {
      category: newProduct.category,
      weight: newProduct.weight,
    });

    // Automatically broadcast new arrival notification to all subscribers
    notifySubscribersNewProduct(newProduct).catch((err) => {
      console.warn('[AutoProductNotify Error]:', err.message);
    });

    res.status(201).json({
      success: true,
      message: 'New jewellery piece added to catalogue.',
      product: newProduct,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update an existing product (Admin)
// @route   PUT /api/products/:id
// @access  Protected (Admin)
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const updated = await Product.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    await logActivity(req, 'PRODUCT_UPDATE', `${updated.sku} - ${updated.name}`, {
      updatedFields: Object.keys(req.body),
    });

    res.json({
      success: true,
      message: 'Product updated successfully.',
      product: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Duplicate an existing product (Admin)
// @route   POST /api/products/:id/duplicate
// @access  Protected (Admin)
const duplicateProduct = async (req, res) => {
  try {
    const source = await Product.findById(req.params.id);
    if (!source) {
      return res.status(404).json({ success: false, message: 'Source product not found.' });
    }

    const newSku = `${source.sku}-COPY-${Math.floor(100 + Math.random() * 900)}`;
    const clonedObj = source.toObject();
    delete clonedObj._id;
    delete clonedObj.createdAt;
    delete clonedObj.updatedAt;

    clonedObj.sku = newSku;
    clonedObj.name = `${source.name} (Copy)`;
    clonedObj.status = 'draft'; // Duplicates saved as draft for review
    clonedObj.viewsCount = 0;

    const duplicated = await Product.create(clonedObj);

    await logActivity(req, 'PRODUCT_DUPLICATE', `${source.sku} -> ${duplicated.sku}`);

    res.status(201).json({
      success: true,
      message: `Product duplicated as draft (${duplicated.sku}).`,
      product: duplicated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk action on products (publish, draft, delete, stock)
// @route   POST /api/products/bulk
// @access  Protected (Admin)
const bulkActionProducts = async (req, res) => {
  try {
    const { action, productIds, data } = req.body;

    if (!action || !productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Action and productIds array required' });
    }

    let resultMsg = '';

    switch (action) {
      case 'publish':
        await Product.updateMany({ _id: { $in: productIds } }, { status: 'published' });
        resultMsg = `${productIds.length} products published.`;
        break;
      case 'draft':
        await Product.updateMany({ _id: { $in: productIds } }, { status: 'draft' });
        resultMsg = `${productIds.length} products moved to draft.`;
        break;
      case 'delete':
        await Product.deleteMany({ _id: { $in: productIds } });
        resultMsg = `${productIds.length} products permanently deleted.`;
        break;
      case 'mark_featured':
        await Product.updateMany({ _id: { $in: productIds } }, { isFeatured: data?.value ?? true });
        resultMsg = `${productIds.length} products updated.`;
        break;
      default:
        return res.status(400).json({ success: false, message: `Unknown bulk action: ${action}` });
    }

    await logActivity(req, 'PRODUCT_BULK_ACTION', `${action.toUpperCase()} (${productIds.length} items)`);

    res.json({
      success: true,
      message: resultMsg,
      count: productIds.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a product (Admin)
// @route   DELETE /api/products/:id
// @access  Protected (Admin)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    await Product.findByIdAndDelete(id);

    await logActivity(req, 'PRODUCT_DELETE', `${product.sku} - ${product.name}`);

    res.json({
      success: true,
      message: `Product ${product.sku} - ${product.name} deleted.`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  duplicateProduct,
  bulkActionProducts,
  deleteProduct,
};
