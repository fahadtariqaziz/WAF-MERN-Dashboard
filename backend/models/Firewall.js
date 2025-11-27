const mongoose = require('mongoose');

const firewallSchema = new mongoose.Schema({
  ruleType: {
    type: String,
    enum: ['PORT_BLOCK', 'IP_BLOCK', 'IP_ALLOW', 'WEBSITE_BLOCK'],
    required: true
  },
  target: {
    type: String,
    required: true,
    // For PORT_BLOCK: port number (e.g., "80", "8080")
    // For IP_BLOCK/IP_ALLOW: IP address (e.g., "192.168.1.100")
    // For WEBSITE_BLOCK: domain name (e.g., "facebook.com", "twitter.com")
  },
  protocol: {
    type: String,
    enum: ['tcp', 'udp', 'both'],
    default: 'tcp'
  },
  action: {
    type: String,
    enum: ['DROP', 'REJECT', 'ACCEPT'],
    default: 'DROP'
  },
  description: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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
firewallSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Firewall', firewallSchema);
