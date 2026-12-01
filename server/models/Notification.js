const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['NEW_ORDER', 'LICENSE_ISSUED', 'LICENSE_RENEWED', 'LICENSE_REVOKED'],
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    orderCode: {
      type: String,
      trim: true,
      index: true
    },
    licenseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'License'
    },
    customerName: {
      type: String,
      trim: true
    },
    company: {
      type: String,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    machineId: {
      type: String,
      trim: true
    },
    packageType: {
      type: String,
      trim: true
    },
    amount: {
      type: Number,
      default: 0
    },
    licenseKey: {
      type: String,
      trim: true
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Notification', notificationSchema);
