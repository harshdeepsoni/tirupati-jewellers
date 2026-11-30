const mongoose = require('mongoose');

const backupRecordSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['full', 'settings', 'products', 'theme'],
      default: 'full',
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    sizeBytes: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: String,
      default: 'Super Admin',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BackupRecord', backupRecordSchema);
