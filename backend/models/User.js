const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    emergencyNumber: {
      type: String,
      default: '',
      trim: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    pushToken: {
      type: String,
      default: '',
      trim: true
    },
    emergencyContacts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TrustedContact'
      }
    ],
    emergencyTriggers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EmergencyTrigger'
      }
    ],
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

module.exports = mongoose.model('User', userSchema);

