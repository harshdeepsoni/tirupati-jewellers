const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  metal: {
    type: String,
    required: true,
  },
  purity: {
    type: String,
    required: true,
  },
  weight: {
    type: Number,
    required: true, // in grams
  },
  quantity: {
    type: Number,
    required: true,
    default: 1,
  },
  ratePerGramAtOrder: {
    type: Number,
    required: true,
  },
  unitPrice: {
    type: Number,
    required: true,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  image: {
    type: String,
    default: '',
  },
});

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },
    customer: {
      fullName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      alternatePhone: { type: String, default: '', trim: true },
      email: { type: String, default: '', trim: true },
      address: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, default: 'Rajasthan', trim: true },
      pincode: { type: String, required: true, trim: true },
      notes: { type: String, default: '' },
    },
    items: [orderItemSchema],
    itemCount: {
      type: Number,
      default: 1,
    },
    subtotal: {
      type: Number,
      required: true,
    },
    gstPercent: {
      type: Number,
      default: 3,
    },
    gstAmount: {
      type: Number,
      required: true,
    },
    shippingFee: {
      type: Number,
      default: 0, // Free insured shipping
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'WHATSAPP_CONFIRMED', 'SHOWROOM_PICKUP'],
      default: 'COD',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Verified_Advance', 'Paid_On_Delivery', 'Failed'],
      default: 'Pending',
    },
    orderStatus: {
      type: String,
      enum: [
        'Pending Verification',
        'Order Confirmed',
        'In Crafting / Showroom Processing',
        'Insured Transit',
        'Delivered',
        'Cancelled',
      ],
      default: 'Pending Verification',
    },
    verifiedByAdmin: {
      type: Boolean,
      default: false,
    },
    adminNotes: {
      type: String,
      default: '',
    },
    history: [
      {
        status: String,
        note: String,
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
