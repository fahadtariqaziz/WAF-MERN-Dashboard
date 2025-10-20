const express = require('express');
const router = express.Router();
const Attack = require('../models/Attack');
const { auth, authorize } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');

// @route   GET /api/attacks
// @desc    Get attack logs
// @access  Private (Admin, Moderator)
router.get('/', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const { limit = 50, attackType, severity } = req.query;
    let query = {};

    if (attackType) query.attackType = attackType;
    if (severity) query.severity = severity;

    const attacks = await Attack.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, attacks });
  } catch (error) {
    console.error('Get attacks error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch attacks' });
  }
});

// @route   GET /api/attacks/stats
// @desc    Get attack statistics
// @access  Private (Admin, Moderator)
router.get('/stats', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const total = await Attack.countDocuments();
    const blocked = await Attack.countDocuments({ blocked: true });

    // Attacks by type
    const xss = await Attack.countDocuments({ attackType: 'XSS' });
    const sqli = await Attack.countDocuments({ attackType: 'SQLi' });
    const rce = await Attack.countDocuments({ attackType: 'RCE' });
    const lfi = await Attack.countDocuments({ attackType: 'LFI' });
    const rfi = await Attack.countDocuments({ attackType: 'RFI' });
    const other = await Attack.countDocuments({ attackType: 'Other' });

    // Attacks by severity
    const critical = await Attack.countDocuments({ severity: 'CRITICAL' });
    const high = await Attack.countDocuments({ severity: 'HIGH' });
    const medium = await Attack.countDocuments({ severity: 'MEDIUM' });
    const low = await Attack.countDocuments({ severity: 'LOW' });

    // Recent attacks (last 24 hours)
    const last24h = await Attack.countDocuments({
      timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });

    // Top attacked endpoints
    const topEndpoints = await Attack.aggregate([
      { $group: { _id: '$targetEndpoint', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Top attacker IPs
    const topIPs = await Attack.aggregate([
      { $group: { _id: '$sourceIP', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      stats: {
        total,
        blocked,
        last24h,
        byType: { xss, sqli, rce, lfi, rfi, other },
        bySeverity: { critical, high, medium, low },
        topEndpoints,
        topIPs
      }
    });
  } catch (error) {
    console.error('Get attack stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch attack statistics' });
  }
});

// @route   POST /api/attacks
// @desc    Log new attack
// @access  Public (Called by WAF)
router.post('/', async (req, res) => {
  try {
    const {
      attackType,
      severity,
      sourceIP,
      targetEndpoint,
      payload,
      ruleId,
      blocked,
      userAgent
    } = req.body;

    const attack = new Attack({
      attackType,
      severity,
      sourceIP,
      targetEndpoint,
      payload,
      ruleId,
      blocked,
      userAgent
    });

    await attack.save();

    res.status(201).json({ success: true, message: 'Attack logged successfully' });
  } catch (error) {
    console.error('Log attack error:', error);
    res.status(500).json({ success: false, message: 'Failed to log attack' });
  }
});

// @route   GET /api/attacks/parse-logs
// @desc    Parse ModSecurity audit logs and import to database
// @access  Private (Admin only)
router.get('/parse-logs', auth, authorize('admin'), async (req, res) => {
  try {
    const logPath = '/var/log/apache2/modsec_audit.log';

    if (!fs.existsSync(logPath)) {
      return res.status(404).json({
        success: false,
        message: 'ModSecurity audit log file not found'
      });
    }

    const logContent = fs.readFileSync(logPath, 'utf-8');
    const entries = logContent.split('--').filter(e => e.trim());

    let imported = 0;

    for (const entry of entries) {
      // Simple parsing - extract key information
      const ipMatch = entry.match(/client ([0-9.]+)/);
      const uriMatch = entry.match(/uri "([^"]+)"/);
      const ruleMatch = entry.match(/id "([0-9]+)"/);
      const msgMatch = entry.match(/msg "([^"]+)"/);

      if (ipMatch && uriMatch) {
        const sourceIP = ipMatch[1];
        const targetEndpoint = uriMatch[1];
        const ruleId = ruleMatch ? ruleMatch[1] : 'unknown';
        const msg = msgMatch ? msgMatch[1] : 'Unknown attack';

        let attackType = 'Other';
        let severity = 'MEDIUM';

        if (msg.toLowerCase().includes('xss')) {
          attackType = 'XSS';
          severity = 'HIGH';
        } else if (msg.toLowerCase().includes('sql')) {
          attackType = 'SQLi';
          severity = 'CRITICAL';
        } else if (msg.toLowerCase().includes('rce') || msg.toLowerCase().includes('command')) {
          attackType = 'RCE';
          severity = 'CRITICAL';
        } else if (msg.toLowerCase().includes('lfi') || msg.toLowerCase().includes('file inclusion')) {
          attackType = 'LFI';
          severity = 'HIGH';
        }

        // Check if already exists
        const exists = await Attack.findOne({ sourceIP, targetEndpoint, ruleId });

        if (!exists) {
          await Attack.create({
            attackType,
            severity,
            sourceIP,
            targetEndpoint,
            payload: msg,
            ruleId,
            blocked: true
          });
          imported++;
        }
      }
    }

    res.json({
      success: true,
      message: `Imported ${imported} new attack logs from ModSecurity`,
      imported
    });
  } catch (error) {
    console.error('Parse logs error:', error);
    res.status(500).json({ success: false, message: 'Failed to parse logs' });
  }
});

module.exports = router;
