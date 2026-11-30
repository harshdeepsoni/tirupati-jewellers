const mongoose = require('mongoose');

const subscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    notifyDailyRates: {
      type: Boolean,
      default: true,
    },
    notifyNewArrivals: {
      type: Boolean,
      default: true,
    },
    source: {
      type: String,
      default: 'homepage_newsletter',
    },
    subscribedAt: {
      type: Date,
      default: Date.now,
    },
    lastRateNotificationAt: {
      type: Date,
    },
    lastProductNotificationAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Subscriber', subscriberSchema);
