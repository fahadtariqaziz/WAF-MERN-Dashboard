const mongoose = require('mongoose');

const rateLimitConfigSchema = new mongoose.Schema({
  ip: {
    type: String,
    required: true,
    unique: true
  },
  violationCount: {
    type: Number,
    default: 0
  },
  lastViolation: {
    type: Date,
    default: Date.now
  },
  currentBanDuration: {
    type: String,
    enum: ['30min', '2hours', '1day', 'permanent'],
    default: '30min'
  },
  banExpiresAt: {
    type: Date
  },
  isCurrentlyBanned: {
    type: Boolean,
    default: false
  },
  totalRequests: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
rateLimitConfigSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('RateLimitConfig', rateLimitConfigSchema);
