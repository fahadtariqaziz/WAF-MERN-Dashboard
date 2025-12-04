const mongoose = require('mongoose');

const globalRateLimitSettingsSchema = new mongoose.Schema({
  enabled: {
    type: Boolean,
    default: true
  },
  windowMs: {
    type: Number,
    default: 60000, // 1 minute in milliseconds
    min: 1000,
    max: 3600000 // max 1 hour
  },
  maxRequests: {
    type: Number,
    default: 100,
    min: 1,
    max: 10000
  },
  banDuration: {
    type: String,
    enum: ['30min', '2hours', '1day', 'permanent'],
    default: '2hours'
  },
  message: {
    type: String,
    default: 'Too many requests, please try again later.'
  },
  whitelist: [{
    type: String // IP addresses to whitelist
  }],
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
globalRateLimitSettingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('GlobalRateLimitSettings', globalRateLimitSettingsSchema);
