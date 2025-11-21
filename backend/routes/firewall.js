const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const Firewall = require('../models/Firewall');
const { body, validationResult } = require('express-validator');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

// Helper function to execute shell commands
const executeCommand = async (command) => {
  try {
    const { stdout, stderr } = await execPromise(command);
    return { success: true, stdout, stderr };
  } catch (error) {
    return { success: false, error: error.message };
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

    res.json({
      success: true,
      stats: {
        totalRules,
        activeRules,
        portBlocks,
        ipBlocks,
        ipAllows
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

module.exports = router;
