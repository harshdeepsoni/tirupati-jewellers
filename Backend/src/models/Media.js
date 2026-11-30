const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
      trim: true,
    },
    originalName: {
      type: String,
      default: '',
    },
    url: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      default: 'image/jpeg',
    },
    size: {
      type: Number,
      default: 0, // in bytes
    },
    folder: {
      type: String,
      enum: [
        'general',
        'hero',
        'models',
        'gold_banners',
        'silver_banners',
        'products',
        'categories',
        'bridal',
        'custom_design',
        'instagram',
        'about'
      ],
      default: 'general',
    },
    title: {
      type: String,
      default: '',
    },
    altText: {
      type: String,
      default: '',
    },
    width: {
      type: Number,
      default: 0,
    },
    height: {
      type: Number,
      default: 0,
    },
    usedIn: [
      {
        targetType: { type: String, default: 'homepage' }, // 'product' | 'category' | 'homepage' | 'theme'
        targetId: { type: String, default: '' },
        label: { type: String, default: '' },
      },
    ],
    uploadedBy: {
      type: String,
      default: 'Admin',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Media', mediaSchema);
