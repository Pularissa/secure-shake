const mongoose = require('mongoose');

const emergencyTriggerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    triggerType: {
      type: String,
      enum: ['shake', 'tap'],
      required: true
    },
    tapCount: {
      type: Number,
      default: 3
    },
    sensitivity: {
      type: Number,
      min: 1,
      max: 10,
      default: 5
    },
    isActive: {
      type: Boolean,
      default: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmergencyTrigger', emergencyTriggerSchema);

