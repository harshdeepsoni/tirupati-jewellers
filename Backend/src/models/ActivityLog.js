const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    adminName: {
      type: String,
      default: 'Super Admin',
    },
    action: {
      type: String,
      required: true, // e.g. 'RATE_UPDATE', 'PRODUCT_CREATE', 'THEME_UPDATE', 'HOMEPAGE_UPDATE', 'ORDER_STATUS', 'MEDIA_UPLOAD'
      index: true,
    },
    target: {
      type: String,
      default: '', // e.g. 'Gold 22K Rate', 'TJ-GLD-101', 'Homepage Hero'
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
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

module.exports = mongoose.model('ActivityLog', activityLogSchema);
