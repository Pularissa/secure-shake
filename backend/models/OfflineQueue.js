const mongoose = require('mongoose');

const offlineQueueSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    alertData: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    synced: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('OfflineQueue', offlineQueueSchema);

