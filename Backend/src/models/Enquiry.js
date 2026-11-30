const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['contact', 'custom_design', 'product_inquiry'],
      default: 'contact',
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      default: '',
    },
    categoryInterest: {
      type: String,
      default: 'Gold Jewellery',
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    customDetails: {
      metalPreference: { type: String, default: '22K Gold' },
      approxWeightGrams: { type: Number, default: null },
      budgetRange: { type: String, default: '' },
      designRefUrl: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Discussion', 'Order Placed', 'Closed'],
      default: 'New',
    },
    adminNotes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enquiry', enquirySchema);
