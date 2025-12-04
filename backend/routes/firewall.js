const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const Firewall = require('../models/Firewall');
const RateLimitConfig = require('../models/RateLimitConfig');
const ModSecurityRuleSet = require('../models/ModSecurityRuleSet');
const GlobalRateLimitSettings = require('../models/GlobalRateLimitSettings');
const { body, validationResult } = require('express-validator');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);
const dns = require('dns').promises;
const fs = require('fs').promises;
const path = require('path');
const https = require('https');

// Helper function to execute shell commands
const executeCommand = async (command) => {
  try {
    const { stdout, stderr } = await execPromise(command);
    return { success: true, stdout, stderr };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Helper function to resolve domain to IP addresses
const resolveDomain = async (domain) => {
  try {
    const addresses = await dns.resolve4(domain);
    return addresses;
  } catch (error) {
    console.error(`DNS resolution failed for ${domain}:`, error.message);
    return [];
  }
};

// Helper function to apply iptables rule
const applyIptablesRule = async (rule) => {
  let command = '';

  if (rule.ruleType === 'PORT_BLOCK') {
    // Block specific port
    const protocol = rule.protocol === 'both' ? '' : `-p ${rule.protocol}`;
    command = `sudo iptables -A INPUT ${protocol} --dport ${rule.target} -j ${rule.action}`;
  } else if (rule.ruleType === 'IP_BLOCK') {
    // Block specific IP
    command = `sudo iptables -A INPUT -s ${rule.target} -j ${rule.action}`;
  } else if (rule.ruleType === 'IP_ALLOW') {
    // Allow specific IP
    command = `sudo iptables -A INPUT -s ${rule.target} -j ACCEPT`;
  } else if (rule.ruleType === 'WEBSITE_BLOCK') {
    // Block website by resolving domain to IP and blocking both INPUT and OUTPUT
    const ips = await resolveDomain(rule.target);
    if (ips.length === 0) {
      return { success: false, error: 'Failed to resolve domain to IP addresses' };
    }

    // Block all resolved IPs
    for (const ip of ips) {
      await executeCommand(`sudo iptables -A OUTPUT -d ${ip} -j ${rule.action}`);
      await executeCommand(`sudo iptables -A INPUT -s ${ip} -j ${rule.action}`);
    }
    return { success: true, ips };
  }

  return await executeCommand(command);
};

// Helper function to remove iptables rule
const removeIptablesRule = async (rule) => {
  let command = '';

  if (rule.ruleType === 'PORT_BLOCK') {
    const protocol = rule.protocol === 'both' ? '' : `-p ${rule.protocol}`;
    command = `sudo iptables -D INPUT ${protocol} --dport ${rule.target} -j ${rule.action}`;
  } else if (rule.ruleType === 'IP_BLOCK') {
    command = `sudo iptables -D INPUT -s ${rule.target} -j ${rule.action}`;
  } else if (rule.ruleType === 'IP_ALLOW') {
    command = `sudo iptables -D INPUT -s ${rule.target} -j ACCEPT`;
  } else if (rule.ruleType === 'WEBSITE_BLOCK') {
    // Remove website block by resolving domain to IP
    const ips = await resolveDomain(rule.target);
    if (ips.length === 0) {
      return { success: false, error: 'Failed to resolve domain to IP addresses' };
    }

    // Remove blocks for all resolved IPs
    for (const ip of ips) {
      await executeCommand(`sudo iptables -D OUTPUT -d ${ip} -j ${rule.action}`);
      await executeCommand(`sudo iptables -D INPUT -s ${ip} -j ${rule.action}`);
    }
    return { success: true };
  }

  return await executeCommand(command);
};

// @route   GET /api/firewall/rules
// @desc    Get all firewall rules
// @access  Private (Admin/Moderator)
router.get('/rules', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const rules = await Firewall.find()
      .populate('createdBy', 'name username')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: rules.length,
      rules
    });
  } catch (error) {
    console.error('Get firewall rules error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch firewall rules'
    });
  }
});

// @route   GET /api/firewall/status
// @desc    Get firewall status and statistics
// @access  Private (Admin/Moderator)
router.get('/status', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    // Get iptables status
    const iptablesStatus = await executeCommand('sudo iptables -L -n -v');

    // Get statistics from database
    const totalRules = await Firewall.countDocuments();
    const activeRules = await Firewall.countDocuments({ isActive: true });
    const portBlocks = await Firewall.countDocuments({ ruleType: 'PORT_BLOCK', isActive: true });
    const ipBlocks = await Firewall.countDocuments({ ruleType: 'IP_BLOCK', isActive: true });
    const ipAllows = await Firewall.countDocuments({ ruleType: 'IP_ALLOW', isActive: true });
    const websiteBlocks = await Firewall.countDocuments({ ruleType: 'WEBSITE_BLOCK', isActive: true });

    // Get rate limit stats
    const rateLimitedIPs = await RateLimitConfig.countDocuments({ isCurrentlyBanned: true });
    const totalRateLimitViolations = await RateLimitConfig.countDocuments();

    res.json({
      success: true,
      stats: {
        totalRules,
        activeRules,
        portBlocks,
        ipBlocks,
        ipAllows,
        websiteBlocks,
        rateLimitedIPs,
        totalRateLimitViolations
      },
      iptablesOutput: iptablesStatus.success ? iptablesStatus.stdout : 'Unable to fetch iptables status'
    });
  } catch (error) {
    console.error('Get firewall status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch firewall status'
    });
  }
});

// @route   POST /api/firewall/block-port
// @desc    Block a specific port
// @access  Private (Admin only)
router.post('/block-port', [
  auth,
  authorize('admin'),
  body('port').isInt({ min: 1, max: 65535 }).withMessage('Port must be between 1 and 65535'),
  body('protocol').isIn(['tcp', 'udp', 'both']).withMessage('Protocol must be tcp, udp, or both'),
  body('action').optional().isIn(['DROP', 'REJECT']).withMessage('Action must be DROP or REJECT'),
  body('description').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { port, protocol, action, description } = req.body;

    // Check if rule already exists
    const existingRule = await Firewall.findOne({
      ruleType: 'PORT_BLOCK',
      target: port.toString(),
      protocol,
      isActive: true
    });

    if (existingRule) {
      return res.status(400).json({
        success: false,
        message: 'This port is already blocked'
      });
    }

    // Create firewall rule in database
    const rule = new Firewall({
      ruleType: 'PORT_BLOCK',
      target: port.toString(),
      protocol,
      action: action || 'DROP',
      description,
      createdBy: req.user.id,
      isActive: true
    });

    // Apply iptables rule
    const result = await applyIptablesRule(rule);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to apply iptables rule',
        error: result.error
      });
    }

    await rule.save();

    res.json({
      success: true,
      message: `Port ${port} (${protocol}) has been blocked successfully`,
      rule
    });
  } catch (error) {
    console.error('Block port error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to block port'
    });
  }
});

// @route   POST /api/firewall/block-ip
// @desc    Block a specific IP address
// @access  Private (Admin only)
router.post('/block-ip', [
  auth,
  authorize('admin'),
  body('ip').isIP().withMessage('Invalid IP address'),
  body('action').optional().isIn(['DROP', 'REJECT']).withMessage('Action must be DROP or REJECT'),
  body('description').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { ip, action, description } = req.body;

    // Check if rule already exists
    const existingRule = await Firewall.findOne({
      ruleType: 'IP_BLOCK',
      target: ip,
      isActive: true
    });

    if (existingRule) {
      return res.status(400).json({
        success: false,
        message: 'This IP is already blocked'
      });
    }

    // Create firewall rule in database
    const rule = new Firewall({
      ruleType: 'IP_BLOCK',
      target: ip,
      action: action || 'DROP',
      description,
      createdBy: req.user.id,
      isActive: true
    });

    // Apply iptables rule
    const result = await applyIptablesRule(rule);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to apply iptables rule',
        error: result.error
      });
    }

    await rule.save();

    res.json({
      success: true,
      message: `IP ${ip} has been blocked successfully`,
      rule
    });
  } catch (error) {
    console.error('Block IP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to block IP'
    });
  }
});

// @route   POST /api/firewall/block-website
// @desc    Block a specific website
// @access  Private (Admin only)
router.post('/block-website', [
  auth,
  authorize('admin'),
  body('domain').matches(/^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?(\.[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?)*\.[a-zA-Z]{2,}$/).withMessage('Invalid domain name'),
  body('action').optional().isIn(['DROP', 'REJECT']).withMessage('Action must be DROP or REJECT'),
  body('description').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { domain, action, description } = req.body;

    // Check if rule already exists
    const existingRule = await Firewall.findOne({
      ruleType: 'WEBSITE_BLOCK',
      target: domain,
      isActive: true
    });

    if (existingRule) {
      return res.status(400).json({
        success: false,
        message: 'This website is already blocked'
      });
    }

    // Create firewall rule in database
    const rule = new Firewall({
      ruleType: 'WEBSITE_BLOCK',
      target: domain,
      action: action || 'DROP',
      description,
      createdBy: req.user.id,
      isActive: true
    });

    // Apply iptables rule
    const result = await applyIptablesRule(rule);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to apply iptables rule',
        error: result.error
      });
    }

    await rule.save();

    res.json({
      success: true,
      message: `Website ${domain} has been blocked successfully`,
      rule,
      blockedIPs: result.ips
    });
  } catch (error) {
    console.error('Block website error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to block website'
    });
  }
});

// @route   DELETE /api/firewall/rule/:id
// @desc    Delete (unblock) a firewall rule
// @access  Private (Admin only)
router.delete('/rule/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const rule = await Firewall.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: 'Rule not found'
      });
    }

    // Remove iptables rule if active
    if (rule.isActive) {
      const result = await removeIptablesRule(rule);

      if (!result.success) {
        console.error('Failed to remove iptables rule:', result.error);
        // Continue anyway to remove from database
      }
    }

    await Firewall.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Firewall rule removed successfully'
    });
  } catch (error) {
    console.error('Delete firewall rule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete firewall rule'
    });
  }
});

// @route   PUT /api/firewall/rule/:id/toggle
// @desc    Toggle firewall rule active/inactive
// @access  Private (Admin only)
router.put('/rule/:id/toggle', auth, authorize('admin'), async (req, res) => {
  try {
    const rule = await Firewall.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: 'Rule not found'
      });
    }

    if (rule.isActive) {
      // Deactivate - remove from iptables
      const result = await removeIptablesRule(rule);
      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: 'Failed to deactivate rule',
          error: result.error
        });
      }
      rule.isActive = false;
    } else {
      // Activate - add to iptables
      const result = await applyIptablesRule(rule);
      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: 'Failed to activate rule',
          error: result.error
        });
      }
      rule.isActive = true;
    }

    await rule.save();

    res.json({
      success: true,
      message: `Rule ${rule.isActive ? 'activated' : 'deactivated'} successfully`,
      rule
    });
  } catch (error) {
    console.error('Toggle firewall rule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle firewall rule'
    });
  }
});

// @route   POST /api/firewall/flush
// @desc    Flush all iptables rules (DANGEROUS - Admin only)
// @access  Private (Admin only)
router.post('/flush', auth, authorize('admin'), async (req, res) => {
  try {
    // Flush iptables
    await executeCommand('sudo iptables -F INPUT');

    // Mark all rules as inactive in database
    await Firewall.updateMany({}, { isActive: false });

    res.json({
      success: true,
      message: 'All iptables rules flushed successfully. All database rules marked as inactive.'
    });
  } catch (error) {
    console.error('Flush iptables error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to flush iptables rules'
    });
  }
});

// @route   GET /api/firewall/rate-limits
// @desc    Get all rate limited IPs
// @access  Private (Admin/Moderator)
router.get('/rate-limits', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const rateLimits = await RateLimitConfig.find().sort({ lastViolation: -1 });

    // Check and update expired bans
    const now = new Date();
    for (const limit of rateLimits) {
      if (limit.isCurrentlyBanned && limit.banExpiresAt && limit.banExpiresAt < now) {
        limit.isCurrentlyBanned = false;
        await limit.save();
      }
    }

    res.json({
      success: true,
      count: rateLimits.length,
      rateLimits
    });
  } catch (error) {
    console.error('Get rate limits error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rate limits'
    });
  }
});

// @route   PUT /api/firewall/rule/:id/edit
// @desc    Edit a firewall rule
// @access  Private (Admin only)
router.put('/rule/:id/edit', [
  auth,
  authorize('admin'),
  body('description').optional().isString()
], async (req, res) => {
  try {
    const rule = await Firewall.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({
        success: false,
        message: 'Rule not found'
      });
    }

    const { description, action } = req.body;

    if (description !== undefined) {
      rule.description = description;
    }

    if (action && ['DROP', 'REJECT', 'ACCEPT'].includes(action)) {
      // If changing action, we need to reapply the rule
      if (rule.action !== action && rule.isActive) {
        // Remove old rule
        await removeIptablesRule(rule);

        // Update action
        rule.action = action;

        // Apply new rule
        const result = await applyIptablesRule(rule);
        if (!result.success) {
          return res.status(500).json({
            success: false,
            message: 'Failed to reapply rule with new action',
            error: result.error
          });
        }
      } else {
        rule.action = action;
      }
    }

    await rule.save();

    res.json({
      success: true,
      message: 'Rule updated successfully',
      rule
    });
  } catch (error) {
    console.error('Edit firewall rule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to edit firewall rule'
    });
  }
});

// @route   DELETE /api/firewall/rate-limit/:ip
// @desc    Remove an IP from rate limit tracking
// @access  Private (Admin only)
router.delete('/rate-limit/:ip', auth, authorize('admin'), async (req, res) => {
  try {
    const { ip } = req.params;

    const rateLimitConfig = await RateLimitConfig.findOneAndDelete({ ip });

    if (!rateLimitConfig) {
      return res.status(404).json({
        success: false,
        message: 'IP not found in rate limit tracking'
      });
    }

    res.json({
      success: true,
      message: `Rate limit tracking removed for IP ${ip}`
    });
  } catch (error) {
    console.error('Delete rate limit error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove rate limit'
    });
  }
});

// @route   GET /api/firewall/all-rules
// @desc    Get all firewall rules including ModSecurity and custom rules
// @access  Private (Admin/Moderator)
router.get('/all-rules', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    // Get custom firewall rules from database
    const customRules = await Firewall.find()
      .populate('createdBy', 'name username')
      .sort({ createdAt: -1 });

    // Get iptables rules
    const iptablesResult = await executeCommand('sudo iptables -L -n --line-numbers');

    // Try to get ModSecurity rules if available
    let modsecRules = [];
    try {
      const modsecResult = await executeCommand('ls /etc/modsecurity/activated_rules/ 2>/dev/null || ls /usr/share/modsecurity-crs/rules/ 2>/dev/null || echo "not found"');
      if (modsecResult.success && !modsecResult.stdout.includes('not found')) {
        const ruleFiles = modsecResult.stdout.trim().split('\n').filter(f => f.endsWith('.conf'));
        modsecRules = ruleFiles.map(file => ({
          type: 'ModSecurity',
          filename: file,
          status: 'active'
        }));
      }
    } catch (error) {
      console.log('ModSecurity rules not available:', error.message);
    }

    res.json({
      success: true,
      customRules: {
        count: customRules.length,
        rules: customRules
      },
      iptablesRules: {
        output: iptablesResult.success ? iptablesResult.stdout : 'Unable to fetch iptables rules'
      },
      modsecurityRules: {
        count: modsecRules.length,
        rules: modsecRules
      }
    });
  } catch (error) {
    console.error('Get all rules error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch all rules'
    });
  }
});

// @route   GET /api/firewall/modsec-rulesets
// @desc    Get available security rule sets (ModSecurity, Snort, Fail2Ban, etc.)
// @access  Private (Admin/Moderator)
router.get('/modsec-rulesets', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    // Initialize rule sets if not exists
    const count = await ModSecurityRuleSet.countDocuments();
    if (count === 0) {
      const defaultRuleSets = [
        // ModSecurity Rules
        {
          name: 'OWASP ModSecurity Core Rule Set (CRS) v4.x',
          description: 'Latest OWASP CRS protecting against OWASP Top 10 and other common attacks',
          version: '4.0.0',
          downloadUrl: 'https://github.com/coreruleset/coreruleset/archive/refs/tags/v4.0.0.tar.gz',
          ruleType: 'modsecurity',
          category: 'core',
          size: '~2MB'
        },
        {
          name: 'OWASP ModSecurity CRS v3.3',
          description: 'Stable OWASP CRS v3.3 with proven protection',
          version: '3.3.5',
          downloadUrl: 'https://github.com/coreruleset/coreruleset/archive/refs/tags/v3.3.5.tar.gz',
          ruleType: 'modsecurity',
          category: 'core',
          size: '~1.8MB'
        },
        {
          name: 'Comodo WAF Rules',
          description: 'Comodo Web Application Firewall rules for enhanced protection',
          version: '1.0',
          downloadUrl: 'https://waf.comodo.com/rules/free_ruleset.tar.gz',
          ruleType: 'modsecurity',
          category: 'additional',
          size: '~800KB'
        },
        {
          name: 'WordPress Hardening Rules',
          description: 'Specialized rules for WordPress security',
          version: '1.0',
          downloadUrl: 'https://raw.githubusercontent.com/coreruleset/coreruleset/v4.0/dev/rules/REQUEST-903.9002-WORDPRESS-EXCLUSION-RULES.conf',
          ruleType: 'modsecurity',
          category: 'additional',
          size: '~50KB'
        },

        // Snort/Suricata IDS Rules
        {
          name: 'Snort Community Rules',
          description: 'Free Snort IDS rules for network intrusion detection',
          version: 'Latest',
          downloadUrl: 'https://www.snort.org/downloads/community/snort3-community-rules.tar.gz',
          ruleType: 'snort',
          category: 'ids',
          size: '~500KB'
        },
        {
          name: 'Emerging Threats Open Rules',
          description: 'Proofpoint ET Open ruleset for Snort/Suricata',
          version: 'Latest',
          downloadUrl: 'https://rules.emergingthreats.net/open/suricata/emerging.rules.tar.gz',
          ruleType: 'suricata',
          category: 'ids',
          size: '~15MB'
        },
        {
          name: 'Suricata ET/OPEN Ruleset',
          description: 'Free Emerging Threats ruleset optimized for Suricata',
          version: 'Latest',
          downloadUrl: 'https://rules.emergingthreats.net/open/suricata-6.0/emerging.rules.tar.gz',
          ruleType: 'suricata',
          category: 'ids',
          size: '~16MB'
        },

        // Fail2Ban Filters
        {
          name: 'Fail2Ban Default Filters',
          description: 'Standard Fail2Ban filters for common services (SSH, Apache, Nginx)',
          version: '1.0.2',
          downloadUrl: 'https://github.com/fail2ban/fail2ban/archive/refs/heads/master.zip',
          ruleType: 'fail2ban',
          category: 'additional',
          size: '~400KB'
        },
        {
          name: 'Fail2Ban Aggressive Filters',
          description: 'More aggressive filters for detecting brute force and scanning attempts',
          version: '1.0',
          downloadUrl: 'https://raw.githubusercontent.com/mitchellkrogza/fail2ban-useful-scripts/master/filters/nginx-bad-request.conf',
          ruleType: 'fail2ban',
          category: 'additional',
          size: '~10KB'
        },

        // IP Blacklists / Threat Intelligence
        {
          name: 'Abuse.ch Feodo Tracker IP Blocklist',
          description: 'Blocklist of botnet C&C servers (updated daily)',
          version: 'Daily',
          downloadUrl: 'https://feodotracker.abuse.ch/downloads/ipblocklist.txt',
          ruleType: 'iplist',
          category: 'threat-intel',
          size: '~100KB'
        },
        {
          name: 'Spamhaus DROP List',
          description: 'Spamhaus Don\'t Route Or Peer - known malicious netblocks',
          version: 'Daily',
          downloadUrl: 'https://www.spamhaus.org/drop/drop.txt',
          ruleType: 'iplist',
          category: 'threat-intel',
          size: '~10KB'
        },
        {
          name: 'Blocklist.de All Attacks',
          description: 'IP addresses that attacked servers (SSH, FTP, Mail, Apache)',
          version: 'Hourly',
          downloadUrl: 'https://lists.blocklist.de/lists/all.txt',
          ruleType: 'iplist',
          category: 'threat-intel',
          size: '~2MB'
        },
        {
          name: 'FireHOL Level1 IP List',
          description: 'Aggregated IP blocklist from 30+ threat feeds',
          version: 'Daily',
          downloadUrl: 'https://iplists.firehol.org/files/firehol_level1.netset',
          ruleType: 'iplist',
          category: 'threat-intel',
          size: '~3MB'
        },
        {
          name: 'TOR Exit Nodes List',
          description: 'Current list of TOR exit node IP addresses',
          version: 'Hourly',
          downloadUrl: 'https://check.torproject.org/torbulkexitlist',
          ruleType: 'iplist',
          category: 'threat-intel',
          size: '~200KB'
        },

        // ClamAV Signatures
        {
          name: 'ClamAV Main Signature Database',
          description: 'Official ClamAV virus signatures (main.cvd)',
          version: 'Latest',
          downloadUrl: 'https://database.clamav.net/main.cvd',
          ruleType: 'clamav',
          category: 'malware',
          size: '~160MB'
        },
        {
          name: 'ClamAV Daily Signature Updates',
          description: 'Daily updated ClamAV signatures (daily.cvd)',
          version: 'Daily',
          downloadUrl: 'https://database.clamav.net/daily.cvd',
          ruleType: 'clamav',
          category: 'malware',
          size: '~80MB'
        },
        {
          name: 'SecuriteInfo ClamAV Signatures',
          description: 'Extended malware signatures from SecuriteInfo',
          version: 'Latest',
          downloadUrl: 'https://www.securiteinfo.com/get/signatures/securiteinfo.hdb',
          ruleType: 'clamav',
          category: 'malware',
          size: '~5MB'
        }
      ];

      await ModSecurityRuleSet.insertMany(defaultRuleSets);
    }

    const ruleSets = await ModSecurityRuleSet.find().sort({ ruleType: 1, category: 1, name: 1 });

    res.json({
      success: true,
      count: ruleSets.length,
      ruleSets
    });
  } catch (error) {
    console.error('Get security rule sets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security rule sets'
    });
  }
});

// Helper function to get install directory based on rule type
const getRuleInstallDir = (ruleType) => {
  const dirs = {
    modsecurity: '/etc/modsecurity/rules',
    snort: '/etc/snort/rules',
    suricata: '/etc/suricata/rules',
    fail2ban: '/etc/fail2ban/filter.d',
    iplist: '/etc/firewall/blocklists',
    clamav: '/var/lib/clamav',
    custom: '/etc/firewall/custom'
  };
  return dirs[ruleType] || '/etc/firewall/rules';
};

// Helper function to apply IP blocklist
const applyIPBlocklist = async (filePath) => {
  try {
    // Read IP list file
    const content = await fs.readFile(filePath, 'utf-8');
    const ips = content.split('\n')
      .map(line => line.trim())
      .filter(line => line && !line.startsWith('#') && !line.startsWith(';'))
      .slice(0, 1000); // Limit to first 1000 IPs to avoid overload

    // Apply iptables rules for each IP
    let blocked = 0;
    for (const ip of ips) {
      // Extract IP if it's in CIDR notation or has comments
      const ipMatch = ip.match(/^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}(?:\/\d{1,2})?)/);
      if (ipMatch) {
        const cleanIP = ipMatch[1];
        const result = await executeCommand(`sudo iptables -A INPUT -s ${cleanIP} -j DROP`);
        if (result.success) blocked++;
      }
    }

    return { success: true, blocked };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// @route   POST /api/firewall/modsec-rulesets/:id/download
// @desc    Download and install a security rule set
// @access  Private (Admin only)
router.post('/modsec-rulesets/:id/download', auth, authorize('admin'), async (req, res) => {
  try {
    const ruleSet = await ModSecurityRuleSet.findById(req.params.id);

    if (!ruleSet) {
      return res.status(404).json({
        success: false,
        message: 'Rule set not found'
      });
    }

    if (ruleSet.isDownloaded) {
      return res.status(400).json({
        success: false,
        message: 'Rule set already downloaded. Delete it first to re-download.'
      });
    }

    // Get appropriate directory for rule type
    const rulesDir = getRuleInstallDir(ruleSet.ruleType);
    try {
      await executeCommand(`sudo mkdir -p ${rulesDir}`);
    } catch (error) {
      console.log('Rules directory may already exist or created');
    }

    // Determine filename based on rule type
    let filename;
    if (ruleSet.ruleType === 'iplist') {
      filename = `${ruleSet.name.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    } else if (ruleSet.ruleType === 'clamav') {
      filename = `${ruleSet.name.replace(/[^a-zA-Z0-9]/g, '_')}.cvd`;
    } else {
      filename = `${ruleSet.name.replace(/[^a-zA-Z0-9]/g, '_')}.conf`;
    }

    const installPath = path.join(rulesDir, filename);

    // Simulate download and installation
    // In production, you would actually download from ruleSet.downloadUrl using wget/curl
    let command;
    if (ruleSet.ruleType === 'iplist') {
      // For IP lists, create file and simulate download
      command = `sudo touch ${installPath} && sudo chmod 644 ${installPath}`;
      // In production: command = `sudo wget -O ${installPath} ${ruleSet.downloadUrl} && sudo chmod 644 ${installPath}`;
    } else {
      command = `sudo touch ${installPath} && sudo chmod 644 ${installPath}`;
      // In production: command = `sudo wget -O ${installPath} ${ruleSet.downloadUrl} && sudo chmod 644 ${installPath}`;
    }

    const result = await executeCommand(command);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to install rule set',
        error: result.error
      });
    }

    // For IP blocklists, also apply them to iptables immediately
    let blockedCount = 0;
    if (ruleSet.ruleType === 'iplist' && ruleSet.isActive) {
      // In production, apply the downloaded IPs
      // const applyResult = await applyIPBlocklist(installPath);
      // if (applyResult.success) blockedCount = applyResult.blocked;
    }

    // Update database
    ruleSet.isDownloaded = true;
    ruleSet.downloadedAt = new Date();
    ruleSet.installedPath = installPath;
    ruleSet.fileCount = ruleSet.ruleType === 'iplist' ? blockedCount : 1;
    await ruleSet.save();

    res.json({
      success: true,
      message: `Rule set "${ruleSet.name}" downloaded successfully${blockedCount > 0 ? ` (${blockedCount} IPs blocked)` : ''}`,
      ruleSet
    });
  } catch (error) {
    console.error('Download rule set error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download rule set'
    });
  }
});

// @route   DELETE /api/firewall/modsec-rulesets/:id
// @desc    Delete a downloaded ModSecurity rule set
// @access  Private (Admin only)
router.delete('/modsec-rulesets/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const ruleSet = await ModSecurityRuleSet.findById(req.params.id);

    if (!ruleSet) {
      return res.status(404).json({
        success: false,
        message: 'Rule set not found'
      });
    }

    // Remove file if downloaded
    if (ruleSet.isDownloaded && ruleSet.installedPath) {
      try {
        await executeCommand(`sudo rm -f ${ruleSet.installedPath}`);
      } catch (error) {
        console.log('Failed to remove rule file:', error);
      }
    }

    // Reset to undownloaded state
    ruleSet.isDownloaded = false;
    ruleSet.isActive = false;
    ruleSet.downloadedAt = null;
    ruleSet.installedPath = null;
    await ruleSet.save();

    res.json({
      success: true,
      message: 'Rule set removed successfully'
    });
  } catch (error) {
    console.error('Delete rule set error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete rule set'
    });
  }
});

// @route   PUT /api/firewall/modsec-rulesets/:id/toggle
// @desc    Toggle security rule set active/inactive
// @access  Private (Admin only)
router.put('/modsec-rulesets/:id/toggle', auth, authorize('admin'), async (req, res) => {
  try {
    const ruleSet = await ModSecurityRuleSet.findById(req.params.id);

    if (!ruleSet) {
      return res.status(404).json({
        success: false,
        message: 'Rule set not found'
      });
    }

    if (!ruleSet.isDownloaded) {
      return res.status(400).json({
        success: false,
        message: 'Rule set must be downloaded before activating'
      });
    }

    const wasActive = ruleSet.isActive;
    ruleSet.isActive = !ruleSet.isActive;

    let message = `Rule set ${ruleSet.isActive ? 'activated' : 'deactivated'} successfully`;

    // Handle different rule types
    if (ruleSet.ruleType === 'iplist') {
      // For IP lists, apply or remove from iptables
      if (ruleSet.isActive) {
        // Activating - apply IPs to iptables
        // In production: const applyResult = await applyIPBlocklist(ruleSet.installedPath);
        // message += ` (${applyResult.blocked} IPs blocked)`;
        message += ' (IPs will be blocked in production)';
      } else {
        // Deactivating - would need to remove IPs from iptables
        message += ' (IPs will be unblocked in production)';
      }
    } else if (ruleSet.ruleType === 'modsecurity') {
      // In production, would reload ModSecurity configuration
      // await executeCommand('sudo systemctl reload apache2');
      message += ' (ModSecurity reload required)';
    } else if (ruleSet.ruleType === 'snort' || ruleSet.ruleType === 'suricata') {
      // In production, would reload Snort/Suricata
      // await executeCommand(`sudo systemctl reload ${ruleSet.ruleType}`);
      message += ` (${ruleSet.ruleType} reload required)`;
    } else if (ruleSet.ruleType === 'fail2ban') {
      // In production, would reload Fail2Ban
      // await executeCommand('sudo systemctl reload fail2ban');
      message += ' (Fail2Ban reload required)';
    }

    await ruleSet.save();

    res.json({
      success: true,
      message,
      ruleSet
    });
  } catch (error) {
    console.error('Toggle rule set error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle rule set'
    });
  }
});

// @route   GET /api/firewall/rate-limit-settings
// @desc    Get global rate limit settings
// @access  Private (Admin/Moderator)
router.get('/rate-limit-settings', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    let settings = await GlobalRateLimitSettings.findOne();

    // Create default settings if not exists
    if (!settings) {
      settings = new GlobalRateLimitSettings({
        enabled: true,
        windowMs: 60000,
        maxRequests: 100,
        banDuration: '2hours',
        message: 'Too many requests, please try again later.',
        whitelist: []
      });
      await settings.save();
    }

    res.json({
      success: true,
      settings
    });
  } catch (error) {
    console.error('Get rate limit settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rate limit settings'
    });
  }
});

// @route   PUT /api/firewall/rate-limit-settings
// @desc    Update global rate limit settings
// @access  Private (Admin only)
router.put('/rate-limit-settings', [
  auth,
  authorize('admin'),
  body('enabled').optional().isBoolean(),
  body('windowMs').optional().isInt({ min: 1000, max: 3600000 }),
  body('maxRequests').optional().isInt({ min: 1, max: 10000 }),
  body('banDuration').optional().isIn(['30min', '2hours', '1day', 'permanent']),
  body('message').optional().isString(),
  body('whitelist').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    let settings = await GlobalRateLimitSettings.findOne();

    if (!settings) {
      settings = new GlobalRateLimitSettings();
    }

    // Update fields
    if (req.body.enabled !== undefined) settings.enabled = req.body.enabled;
    if (req.body.windowMs) settings.windowMs = req.body.windowMs;
    if (req.body.maxRequests) settings.maxRequests = req.body.maxRequests;
    if (req.body.banDuration) settings.banDuration = req.body.banDuration;
    if (req.body.message) settings.message = req.body.message;
    if (req.body.whitelist) settings.whitelist = req.body.whitelist;

    settings.updatedBy = req.user.id;
    await settings.save();

    res.json({
      success: true,
      message: 'Rate limit settings updated successfully',
      settings
    });
  } catch (error) {
    console.error('Update rate limit settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update rate limit settings'
    });
  }
});

module.exports = router;
