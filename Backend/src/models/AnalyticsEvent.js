const mongoose = require('mongoose');

const analyticsEventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['page_view', 'product_view', 'category_view', 'whatsapp_click', 'cart_add', 'search'],
      required: true,
      index: true,
    },
    path: {
      type: String,
      default: '/',
    },
    productId: {
      type: String,
      default: '',
      index: true,
    },
    productName: {
      type: String,
      default: '',
    },
    categorySlug: {
      type: String,
      default: '',
      index: true,
    },
    visitorId: {
      type: String,
      required: true,
      index: true,
    },
    deviceType: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet'],
      default: 'desktop',
    },
    browser: {
      type: String,
      default: 'Unknown',
    },
    referrer: {
      type: String,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AnalyticsEvent', analyticsEventSchema);
