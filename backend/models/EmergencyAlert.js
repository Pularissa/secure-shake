const mongoose = require('mongoose');

const emergencyAlertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['sending', 'sent', 'failed'],
      default: 'sending'
    },
    location: {
      lat: {
        type: Number,
        required: true
      },
      lng: {
        type: Number,
        required: true
      },
      address: {
        type: String,
        default: 'Location'
      }
    },
    audioUrl: {
      type: String
    },
    audioMetadata: {
      duration: Number,
      uploadedAt: Date
    },
    notifiedContacts: [
      {
        contactId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'TrustedContact'
        },
        name: String,
        phone: String,
        notificationType: {
          type: String,
          enum: ['sms', 'push'],
          default: 'sms'
        },
        deliveryStatus: {
          type: String,
          enum: ['pending', 'delivered', 'failed'],
          default: 'pending'
        },
        sentAt: Date
      }
    ],
    triggeredAt: {
      type: Date,
      default: Date.now
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmergencyAlert', emergencyAlertSchema);

