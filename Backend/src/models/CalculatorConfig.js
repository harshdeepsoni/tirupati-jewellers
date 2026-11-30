const mongoose = require('mongoose');

const calculatorConfigSchema = new mongoose.Schema(
  {
    defaultGoldMakingPercent: {
      type: Number,
      default: 12,
      min: 0,
    },
    defaultSilverMakingPercent: {
      type: Number,
      default: 15,
      min: 0,
    },
    gstPercent: {
      type: Number,
      default: 3,
      min: 0,
    },
    wastageChargePercent: {
      type: Number,
      default: 0,
      min: 0,
    },
    roundingRule: {
      type: String,
      enum: ['exact', 'nearest_10', 'nearest_50', 'nearest_100'],
      default: 'nearest_10',
    },
    showPriceBreakdownOnCards: {
      type: Boolean,
      default: false,
    },
    disclaimerText: {
      type: String,
      default: 'Estimated price based on daily metal rates and craft weight. Final bill price is verified and stamped upon showroom confirmation.',
    },
    updatedBy: {
      type: String,
      default: 'Admin',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CalculatorConfig', calculatorConfigSchema);
