const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      lowercase: true,
      trim: true,
    },
    metal: {
      type: String,
      required: true,
      enum: ['Gold', 'Silver'],
      default: 'Gold',
    },
    purity: {
      type: String,
      required: true,
      enum: ['24K', '22K', '18K', '14K', '999', '925', '92.5 Sterling', 'Custom'],
      default: '22K',
    },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      default: 'rings',
    },
    subcategory: {
      type: String,
      trim: true,
      default: '',
    },
    weight: {
      type: Number,
      required: true, // in grams
      min: 0,
    },
    size: {
      type: String,
      default: '',
    },
    makingChargePercent: {
      type: Number,
      default: 12,
      min: 0,
    },
    stoneCharges: {
      type: Number,
      default: 0,
      min: 0,
    },
    additionalCharges: {
      type: Number,
      default: 0,
      min: 0,
    },
    fixedPrice: {
      type: Number,
      default: null, // If set, overrides dynamic calculation
    },
    images: {
      type: [String],
      default: [],
    },
    thumbnailImage: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    hallmarkCertified: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['published', 'draft', 'archived'],
      default: 'published',
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    stockQuantity: {
      type: Number,
      default: 5,
      min: 0,
    },
    minStockAlert: {
      type: Number,
      default: 2,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
    },
    seoTitle: {
      type: String,
      default: '',
    },
    seoDescription: {
      type: String,
      default: '',
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Auto-generate slug & thumbnail before saving
productSchema.pre('save', function (next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
  if (!this.thumbnailImage && this.images && this.images.length > 0) {
    this.thumbnailImage = this.images[0];
  }
  if (this.stockQuantity <= 0) {
    this.inStock = false;
  }
  next();
});

productSchema.index({ status: 1, metal: 1, createdAt: -1 });
productSchema.index({ slug: 1 });

module.exports = mongoose.model('Product', productSchema);
