const mongoose = require('mongoose');

const modSecurityRuleSetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  version: {
    type: String,
    default: 'latest'
  },
  downloadUrl: {
    type: String,
    required: true
  },
  ruleType: {
    type: String,
    enum: ['modsecurity', 'snort', 'suricata', 'fail2ban', 'iplist', 'clamav', 'custom'],
    default: 'modsecurity'
  },
  category: {
    type: String,
    enum: ['core', 'additional', 'custom', 'threat-intel', 'ids', 'malware'],
    default: 'additional'
  },
  isDownloaded: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: false
  },
  downloadedAt: {
    type: Date
  },
  installedPath: {
    type: String
  },
  fileCount: {
    type: Number,
    default: 0
  },
  size: {
    type: String,
    default: 'Unknown'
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
modSecurityRuleSetSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('ModSecurityRuleSet', modSecurityRuleSetSchema);
