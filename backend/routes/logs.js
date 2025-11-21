const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { exec } = require('child_process');
const util = require('util');
const fs = require('fs').promises;
const path = require('path');
const execPromise = util.promisify(exec);

// Helper function to read last N lines of a file
const readLastLines = async (filePath, numLines = 100) => {
  try {
    const command = `tail -n ${numLines} "${filePath}"`;
    const { stdout } = await execPromise(command);
    return stdout.split('\n').filter(line => line.trim() !== '');
  } catch (error) {
    throw new Error(`Failed to read file: ${error.message}`);
  }
};

// Helper function to check if file exists
const fileExists = async (filePath) => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};

// @route   GET /api/logs/apache-access
// @desc    Get Apache access logs
// @access  Private (Admin/Moderator)
router.get('/apache-access', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const lines = parseInt(req.query.lines) || 100;
    const logPath = '/var/log/apache2/access.log';

    if (!await fileExists(logPath)) {
      return res.status(404).json({
        success: false,
        message: 'Apache access log file not found'
      });
    }

    const logs = await readLastLines(logPath, lines);

    res.json({
      success: true,
      logType: 'Apache Access Log',
      path: logPath,
      lines: logs.length,
      logs
    });
  } catch (error) {
    console.error('Get Apache access logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch Apache access logs',
      error: error.message
    });
  }
});

// @route   GET /api/logs/apache-error
// @desc    Get Apache error logs
// @access  Private (Admin/Moderator)
router.get('/apache-error', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const lines = parseInt(req.query.lines) || 100;
    const logPath = '/var/log/apache2/error.log';

    if (!await fileExists(logPath)) {
      return res.status(404).json({
        success: false,
        message: 'Apache error log file not found'
      });
    }

    const logs = await readLastLines(logPath, lines);

    res.json({
      success: true,
      logType: 'Apache Error Log',
      path: logPath,
      lines: logs.length,
      logs
    });
  } catch (error) {
    console.error('Get Apache error logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch Apache error logs',
      error: error.message
    });
  }
});

// @route   GET /api/logs/modsecurity
// @desc    Get ModSecurity audit logs
// @access  Private (Admin/Moderator)
router.get('/modsecurity', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const lines = parseInt(req.query.lines) || 100;
    const logPath = '/var/log/apache2/modsec_audit.log';

    if (!await fileExists(logPath)) {
      return res.status(404).json({
        success: false,
        message: 'ModSecurity audit log file not found'
      });
    }

    const logs = await readLastLines(logPath, lines);

    res.json({
      success: true,
      logType: 'ModSecurity Audit Log',
      path: logPath,
      lines: logs.length,
      logs
    });
  } catch (error) {
    console.error('Get ModSecurity logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ModSecurity logs',
      error: error.message
    });
  }
});

// @route   GET /api/logs/backend
// @desc    Get backend application logs
// @access  Private (Admin only)
router.get('/backend', auth, authorize('admin'), async (req, res) => {
  try {
    const lines = parseInt(req.query.lines) || 100;

    // Try to get PM2 logs if using PM2
    try {
      const { stdout } = await execPromise('pm2 logs waf-backend --lines ' + lines + ' --nostream --raw');
      const logs = stdout.split('\n').filter(line => line.trim() !== '');

      return res.json({
        success: true,
        logType: 'Backend Application Log (PM2)',
        lines: logs.length,
        logs
      });
    } catch (pm2Error) {
      // If PM2 not available, try to read from common log locations
      const possiblePaths = [
        path.join(__dirname, '../../logs/app.log'),
        path.join(__dirname, '../logs/app.log'),
        '/var/log/waf-backend.log'
      ];

      for (const logPath of possiblePaths) {
        if (await fileExists(logPath)) {
          const logs = await readLastLines(logPath, lines);
          return res.json({
            success: true,
            logType: 'Backend Application Log',
            path: logPath,
            lines: logs.length,
            logs
          });
        }
      }

      // No logs found
      return res.json({
        success: true,
        logType: 'Backend Application Log',
        lines: 0,
        logs: [],
        message: 'No backend logs found. Application may be logging to stdout/stderr.'
      });
    }
  } catch (error) {
    console.error('Get backend logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch backend logs',
      error: error.message
    });
  }
});

// @route   GET /api/logs/system
// @desc    Get system logs (auth, firewall, kernel)
// @access  Private (Admin only)
router.get('/system', auth, authorize('admin'), async (req, res) => {
  try {
    const lines = parseInt(req.query.lines) || 100;
    const logType = req.query.type || 'auth'; // auth, syslog, kern

    let logPath;
    let logName;

    switch (logType) {
      case 'auth':
        logPath = '/var/log/auth.log';
        logName = 'System Authentication Log';
        break;
      case 'syslog':
        logPath = '/var/log/syslog';
        logName = 'System Log';
        break;
      case 'kern':
        logPath = '/var/log/kern.log';
        logName = 'Kernel Log';
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid log type. Use: auth, syslog, or kern'
        });
    }

    if (!await fileExists(logPath)) {
      return res.status(404).json({
        success: false,
        message: `${logName} file not found`
      });
    }

    const logs = await readLastLines(logPath, lines);

    res.json({
      success: true,
      logType: logName,
      path: logPath,
      lines: logs.length,
      logs
    });
  } catch (error) {
    console.error('Get system logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch system logs',
      error: error.message
    });
  }
});

// @route   GET /api/logs/iptables
// @desc    Get iptables firewall logs (dropped packets)
// @access  Private (Admin/Moderator)
router.get('/iptables', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const lines = parseInt(req.query.lines) || 100;

    // Get iptables-related logs from kern.log
    const command = `sudo grep -i "iptables" /var/log/kern.log | tail -n ${lines}`;

    try {
      const { stdout } = await execPromise(command);
      const logs = stdout.split('\n').filter(line => line.trim() !== '');

      res.json({
        success: true,
        logType: 'iptables Firewall Log',
        lines: logs.length,
        logs
      });
    } catch (grepError) {
      // No iptables logs found
      res.json({
        success: true,
        logType: 'iptables Firewall Log',
        lines: 0,
        logs: [],
        message: 'No iptables logs found. Logging may not be enabled.'
      });
    }
  } catch (error) {
    console.error('Get iptables logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch iptables logs',
      error: error.message
    });
  }
});

// @route   GET /api/logs/stats
// @desc    Get log statistics
// @access  Private (Admin/Moderator)
router.get('/stats', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const stats = {
      apacheAccess: 0,
      apacheError: 0,
      modsecurity: 0,
      backend: 0,
      system: 0
    };

    // Count lines in each log file
    const countLines = async (filePath) => {
      try {
        const { stdout } = await execPromise(`wc -l "${filePath}" | awk '{print $1}'`);
        return parseInt(stdout.trim()) || 0;
      } catch {
        return 0;
      }
    };

    stats.apacheAccess = await countLines('/var/log/apache2/access.log');
    stats.apacheError = await countLines('/var/log/apache2/error.log');
    stats.modsecurity = await countLines('/var/log/apache2/modsec_audit.log');
    stats.system = await countLines('/var/log/auth.log');

    // Get current iptables rules count
    try {
      const { stdout } = await execPromise('sudo iptables -L INPUT -n | wc -l');
      stats.iptablesRules = parseInt(stdout.trim()) - 2; // Subtract header lines
    } catch {
      stats.iptablesRules = 0;
    }

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get log stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch log statistics'
    });
  }
});

// @route   POST /api/logs/search
// @desc    Search logs for specific pattern
// @access  Private (Admin/Moderator)
router.post('/search', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const { logType, pattern, lines = 100 } = req.body;

    if (!pattern) {
      return res.status(400).json({
        success: false,
        message: 'Search pattern is required'
      });
    }

    let logPath;
    switch (logType) {
      case 'apache-access':
        logPath = '/var/log/apache2/access.log';
        break;
      case 'apache-error':
        logPath = '/var/log/apache2/error.log';
        break;
      case 'modsecurity':
        logPath = '/var/log/apache2/modsec_audit.log';
        break;
      case 'auth':
        logPath = '/var/log/auth.log';
        break;
      case 'syslog':
        logPath = '/var/log/syslog';
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid log type'
        });
    }

    if (!await fileExists(logPath)) {
      return res.status(404).json({
        success: false,
        message: 'Log file not found'
      });
    }

    // Search for pattern in log file
    const command = `grep -i "${pattern}" "${logPath}" | tail -n ${lines}`;
    const { stdout } = await execPromise(command);
    const logs = stdout.split('\n').filter(line => line.trim() !== '');

    res.json({
      success: true,
      pattern,
      logType,
      lines: logs.length,
      logs
    });
  } catch (error) {
    if (error.code === 1) {
      // grep returns exit code 1 when no matches found
      return res.json({
        success: true,
        pattern: req.body.pattern,
        logType: req.body.logType,
        lines: 0,
        logs: [],
        message: 'No matches found'
      });
    }

    console.error('Search logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search logs',
      error: error.message
    });
  }
});

module.exports = router;
