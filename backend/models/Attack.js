const mongoose = require('mongoose');

const attackSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
  },
  attackType: {
    type: String,
    required: true,
    enum: ['XSS', 'SQLi', 'RCE', 'LFI', 'RFI', 'XXE', 'CSRF', 'Other'],
  },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM',
  },
  sourceIP: {
    type: String,
    required: true,
  },
  targetEndpoint: {
    type: String,
    required: true,
  },
  payload: {
    type: String,
    required: true,
  },
  ruleId: {
    type: String,
  },
  blocked: {
    type: Boolean,
    default: true,
  },
  userAgent: {
    type: String,
  },
});

module.exports = mongoose.model('Attack', attackSchema);
