const mongoose = require('mongoose');

const searchLogSchema = new mongoose.Schema(
  {
    query: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    resultsCount: {
      type: Number,
      default: 0,
    },
    visitorId: {
      type: String,
      default: '',
    },
    clickedProductSku: {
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

module.exports = mongoose.model('SearchLog', searchLogSchema);
