const mongoose = require('mongoose');

const rateHistorySchema = new mongoose.Schema({
  metal: { type: String, required: true },
  purity: { type: String, required: true },
  ratePerGram: { type: Number, required: true },
  changedBy: { type: String, default: 'Admin' },
  source: { type: String, default: 'Manual' },
  timestamp: { type: Date, default: Date.now }
});

const rateSchema = new mongoose.Schema(
  {
    gold: {
      '24K': {
        purity: { type: String, default: '99.9% Pure Gold' },
        ratePerGram: { type: Number, required: true, default: 7850 },
        change: { type: String, default: '+0.45%' },
        isPositive: { type: Boolean, default: true },
        description: { type: String, default: 'Standard bullion rate for fine gold' }
      },
      '22K': {
        purity: { type: String, default: '91.6% Hallmark Gold' },
        ratePerGram: { type: Number, required: true, default: 7210 },
        change: { type: String, default: '+0.38%' },
        isPositive: { type: Boolean, default: true },
        description: { type: String, default: 'Standard jewellery making gold (916 BIS Hallmark)' }
      },
      '18K': {
        purity: { type: String, default: '75.0% Diamond Jewellery Gold' },
        ratePerGram: { type: Number, required: true, default: 5910 },
        change: { type: String, default: '+0.32%' },
        isPositive: { type: Boolean, default: true },
        description: { type: String, default: 'Popular for contemporary & studded jewellery' }
      },
      '14K': {
        purity: { type: String, default: '58.5% Everyday Jewellery Gold' },
        ratePerGram: { type: Number, required: true, default: 4610 },
        change: { type: String, default: '+0.25%' },
        isPositive: { type: Boolean, default: true },
        description: { type: String, default: 'Durable modern lightweight gold' }
      }
    },
    silver: {
      '999': {
        purity: { type: String, default: '99.9% Fine Silver' },
        ratePerGram: { type: Number, required: true, default: 94.50 },
        ratePerKg: { type: Number, default: 94500 },
        change: { type: String, default: '-0.20%' },
        isPositive: { type: Boolean, default: false },
        description: { type: String, default: 'Pure silver coins, bars, and sacred idols' }
      },
      '925': {
        purity: { type: String, default: '92.5% Sterling Silver' },
        ratePerGram: { type: Number, required: true, default: 87.50 },
        ratePerKg: { type: Number, default: 87500 },
        change: { type: String, default: '+0.15%' },
        isPositive: { type: Boolean, default: true },
        description: { type: String, default: 'Hallmarked sterling silver ornaments & modern accessories' }
      }
    },
    makingCharges: {
      gold: { type: Number, default: 12 },
      silver: { type: Number, default: 15 }
    },
    autoUpdateEnabled: {
      type: Boolean,
      default: false
    },
    rateSource: {
      type: String,
      default: 'Manual Showroom Setting - Sarafa Bazar, Behror'
    },
    lastUpdatedText: {
      type: String,
      default: 'Today, 10:30 AM IST'
    },
    updatedBy: {
      type: String,
      default: 'Admin'
    },
    disclaimer: {
      type: String,
      default: 'Official Showroom Bhav - Tirupati Jewellers, Behror.'
    },
    history: [rateHistorySchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Rate', rateSchema);
