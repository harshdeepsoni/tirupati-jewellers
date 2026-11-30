const mongoose = require('mongoose');

const themeConfigSchema = new mongoose.Schema(
  {
    presetName: {
      type: String,
      enum: ['Cream & Dark Green', 'Royal Black & Gold', 'Ivory & Champagne', 'Custom'],
      default: 'Cream & Dark Green',
    },
    colors: {
      mainBg: { type: String, default: '#FAF7F0' },
      secondaryBg: { type: String, default: '#F0E7D6' },
      headerBg: { type: String, default: '#FAF7F0' },
      footerBg: { type: String, default: '#2C1E19' },
      announcementBg: { type: String, default: '#1A3025' },
      announcementText: { type: String, default: '#E8DFC8' },
      accentGold: { type: String, default: '#C49338' },
      textPrimary: { type: String, default: '#2D211C' },
      textSecondary: { type: String, default: '#74685F' },
      cardBg: { type: String, default: '#FFFFFF' },
      borderColor: { type: String, default: '#DDD4C0' },
      buttonBg: { type: String, default: '#1A3025' },
      buttonText: { type: String, default: '#E8DFC8' },
      buttonHoverBg: { type: String, default: '#132419' },
    },
    typography: {
      headingFont: { type: String, default: 'Playfair Display, serif' },
      bodyFont: { type: String, default: 'Montserrat, sans-serif' },
      headingWeight: { type: String, default: '400' },
      bodyWeight: { type: String, default: '300' },
    },
    layout: {
      containerWidth: { type: String, default: '1440px' },
      borderRadius: { type: String, default: '16px' },
      sectionSpacing: { type: String, default: '64px' },
    },
    branding: {
      brandName: { type: String, default: 'TIRUPATI JEWELLERS' },
      tagline: { type: String, default: 'Imperial Hallmarked Gold & Fine Silver Artistry' },
      logoUrl: { type: String, default: '/tirupati-gold-logo.png' },
      faviconUrl: { type: String, default: '/favicon.ico' },
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    version: {
      type: Number,
      default: 1,
    },
    updatedBy: {
      type: String,
      default: 'Admin',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ThemeConfig', themeConfigSchema);
