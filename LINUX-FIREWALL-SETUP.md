# Linux Firewall Management Setup Guide

This guide will help you configure your Linux machine to allow the WAF Dashboard to manage iptables firewall rules directly from the web UI.

## Prerequisites

- Ubuntu/Debian-based Linux system (or RHEL/CentOS with minor modifications)
- Node.js backend already running
- MongoDB installed and running
- Apache2 with ModSecurity configured
- Admin access to the system

## Step 1: Configure Sudoers for Node.js User

The Node.js backend needs permission to execute `iptables` commands without a password prompt.

### 1.1 Create a sudoers file for Node.js

```bash
sudo visudo -f /etc/sudoers.d/nodejs-firewall
```

### 1.2 Add the following lines (replace `your-username` with the actual user running the Node.js server):

```
# Allow Node.js backend to manage iptables without password
your-username ALL=(ALL) NOPASSWD: /usr/sbin/iptables
your-username ALL=(ALL) NOPASSWD: /sbin/iptables

# Allow reading log files and executing grep/tail commands
your-username ALL=(ALL) NOPASSWD: /usr/bin/tail
your-username ALL=(ALL) NOPASSWD: /usr/bin/grep
your-username ALL=(ALL) NOPASSWD: /usr/bin/wc
```

**Example:** If your user is `ubuntu`:
```
ubuntu ALL=(ALL) NOPASSWD: /usr/sbin/iptables
ubuntu ALL=(ALL) NOPASSWD: /sbin/iptables
ubuntu ALL=(ALL) NOPASSWD: /usr/bin/tail
ubuntu ALL=(ALL) NOPASSWD: /usr/bin/grep
ubuntu ALL=(ALL) NOPASSWD: /usr/bin/wc
```

### 1.3 Set correct permissions:

```bash
sudo chmod 0440 /etc/sudoers.d/nodejs-firewall
```

## Step 2: Configure Log File Access

The dashboard needs permission to read system log files.

### 2.1 Add your user to the adm group (grants read access to most log files):

```bash
sudo usermod -a -G adm your-username
```

**Example:** If your user is `ubuntu`:
```bash
sudo usermod -a -G adm ubuntu
```

### 2.2 Verify log file access:

```bash
# Test reading Apache logs
tail /var/log/apache2/access.log
tail /var/log/apache2/error.log

# Test reading ModSecurity logs
tail /var/log/apache2/modsec_audit.log

# Test reading system logs
tail /var/log/auth.log
tail /var/log/syslog
```

If you get "Permission denied" errors, you may need to log out and back in for group changes to take effect, or run:
```bash
newgrp adm
```

## Step 3: Verify iptables Installation

```bash
# Check if iptables is installed
sudo iptables --version

# View current iptables rules
sudo iptables -L -n -v
```

If iptables is not installed:
```bash
sudo apt update
sudo apt install -y iptables
```

## Step 4: Make iptables Rules Persistent

By default, iptables rules are lost on reboot. Install `iptables-persistent` to save rules:

```bash
# Install iptables-persistent
sudo apt install -y iptables-persistent

# During installation, choose YES to save current rules
```

### Save rules manually:
```bash
# Save current IPv4 rules
sudo iptables-save | sudo tee /etc/iptables/rules.v4

# Save current IPv6 rules (if using IPv6)
sudo ip6tables-save | sudo tee /etc/iptables/rules.v6
```

### Restore rules on boot:
```bash
# Enable iptables-persistent service
sudo systemctl enable netfilter-persistent
sudo systemctl start netfilter-persistent
```

## Step 5: Configure Default Firewall Policy

**IMPORTANT:** Set up basic rules BEFORE blocking ports to avoid locking yourself out!

```bash
# Allow established connections
sudo iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# Allow loopback traffic
sudo iptables -A INPUT -i lo -j ACCEPT

# Allow SSH (IMPORTANT - don't lock yourself out!)
sudo iptables -A INPUT -p tcp --dport 22 -j ACCEPT

# Allow HTTP traffic
sudo iptables -A INPUT -p tcp --dport 80 -j ACCEPT

# Allow HTTPS traffic
sudo iptables -A INPUT -p tcp --dport 443 -j ACCEPT

# Allow Node.js backend (if exposed directly)
sudo iptables -A INPUT -p tcp --dport 3000 -j ACCEPT

# Set default policy (be careful with DROP!)
# sudo iptables -P INPUT DROP  # Uncomment only after testing!

# Save rules
sudo netfilter-persistent save
```

## Step 5: Restart Backend Server

After configuring sudoers, restart your Node.js backend:

```bash
cd ~/WAF-MERN-Dashboard/backend
pm2 restart all  # If using PM2
# OR
npm start  # If running directly
```

## Step 6: Test the Firewall Management UI

### 6.1 Access the Dashboard

1. Open your browser and navigate to your server's IP: `http://YOUR_SERVER_IP`
2. Login with admin credentials
3. Click on **Firewall** in the sidebar

### 6.2 Test Port Blocking

**Test Case 1: Block a test port (8888)**

1. In the Firewall page, click **"Block Port"**
2. Enter:
   - Port: `8888`
   - Protocol: `tcp`
   - Action: `DROP`
   - Description: `Test port block`
3. Click **"Block Port"**

**Verify the rule:**
```bash
sudo iptables -L INPUT -n -v | grep 8888
```

You should see a rule like:
```
DROP       tcp  --  *      *       0.0.0.0/0            0.0.0.0/0            tcp dpt:8888
```

**Test the block:**
```bash
# Try to connect to the blocked port (should timeout)
nc -zv localhost 8888
```

### 6.3 Test IP Blocking

**Test Case 2: Block a test IP (192.168.1.100)**

1. In the Firewall page, click **"Block IP"**
2. Enter:
   - IP: `192.168.1.100`
   - Action: `DROP`
   - Description: `Test IP block`
3. Click **"Block IP"**

**Verify the rule:**
```bash
sudo iptables -L INPUT -n -v | grep 192.168.1.100
```

You should see a rule like:
```
DROP       all  --  *      *       192.168.1.100        0.0.0.0/0
```

### 6.4 Test Rule Toggle (Activate/Deactivate)

1. In the Firewall table, find your test rule
2. Click the **power icon** to deactivate the rule
3. Verify in terminal:
   ```bash
   sudo iptables -L INPUT -n -v
   ```
   The rule should be removed

4. Click the **power icon** again to reactivate
5. Rule should reappear in iptables

### 6.5 Test Rule Deletion

1. Click the **trash icon** to delete a rule
2. Rule should be removed from both database and iptables
3. Verify:
   ```bash
   sudo iptables -L INPUT -n -v
   ```

## Step 7: Security Considerations

### 7.1 Protect Critical Services

**NEVER block these ports unless you know what you're doing:**
- Port 22 (SSH) - You'll lock yourself out!
- Port 80 (HTTP) - Dashboard won't be accessible
- Port 443 (HTTPS) - Secure dashboard won't be accessible

### 7.2 Whitelist Your IP

Before testing aggressive blocking, whitelist your own IP:

```bash
# Find your current IP
curl ifconfig.me

# Whitelist your IP (replace with your actual IP)
sudo iptables -I INPUT 1 -s YOUR_PUBLIC_IP -j ACCEPT
```

Or use the UI:
1. Go to Firewall page
2. Currently, there's no "Allow IP" UI, but you can modify the backend to add this feature

### 7.3 Backup iptables Rules

```bash
# Create backup before making changes
sudo iptables-save > ~/iptables-backup-$(date +%Y%m%d).rules

# Restore from backup if needed
sudo iptables-restore < ~/iptables-backup-YYYYMMDD.rules
```

## Step 8: Advanced Features

### 8.1 Block Attacker IPs Automatically

You can integrate with the Attacks page to automatically block IPs that trigger WAF rules multiple times:

1. Navigate to the **Attacks** page
2. Click on an IP address (feature needs to be added)
3. Click "Block this IP" - rule will be created automatically

### 8.2 Flush All Rules (Emergency)

If you misconfigure rules, use the **"Flush All"** button in the UI, or via terminal:

```bash
# Flush all INPUT rules
sudo iptables -F INPUT

# Reset to ACCEPT (allows all traffic)
sudo iptables -P INPUT ACCEPT

# Save clean slate
sudo netfilter-persistent save
```

## Step 9: Production Deployment with PM2

For production, use PM2 to manage the Node.js backend:

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start backend with PM2
cd ~/WAF-MERN-Dashboard/backend
pm2 start server.js --name waf-backend

# Save PM2 process list
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Follow the command output instructions
```

## Step 10: Monitoring and Logs

### 10.1 View Backend Logs

```bash
# If using PM2
pm2 logs waf-backend

# If running directly
tail -f ~/WAF-MERN-Dashboard/backend/logs/app.log
```

### 10.2 Monitor iptables Activity

```bash
# Watch iptables rules in real-time
watch -n 2 'sudo iptables -L INPUT -n -v'

# View dropped packets (if logging enabled)
sudo tail -f /var/log/kern.log | grep -i "iptables"
```

### 10.3 Enable iptables Logging (Optional)

```bash
# Log dropped packets
sudo iptables -A INPUT -m limit --limit 5/min -j LOG --log-prefix "iptables-dropped: " --log-level 4

# Save rules
sudo netfilter-persistent save
```

## Troubleshooting

### Issue 1: "Failed to apply iptables rule" Error

**Cause:** Node.js user doesn't have sudo permissions

**Solution:** Verify sudoers configuration:
```bash
sudo cat /etc/sudoers.d/nodejs-firewall
```

Test manually:
```bash
sudo -u your-username sudo iptables -L
```

### Issue 2: Rules Not Persisting After Reboot

**Cause:** iptables-persistent not installed or not saving rules

**Solution:**
```bash
sudo apt install iptables-persistent
sudo netfilter-persistent save
```

### Issue 3: Locked Out of Server

**Cause:** Blocked SSH port or your own IP

**Solution:**
- If you have console access (AWS EC2, DigitalOcean Droplet Console):
  ```bash
  sudo iptables -F INPUT
  sudo iptables -P INPUT ACCEPT
  ```

- If no console access: You'll need to rebuild the server or use backup console access

**Prevention:** Always whitelist your IP before testing:
```bash
sudo iptables -I INPUT 1 -s YOUR_IP -j ACCEPT
```

### Issue 4: Frontend Can't Connect to Backend API

**Cause:** Backend port is blocked or CORS misconfigured

**Solution:**
```bash
# Allow backend port
sudo iptables -A INPUT -p tcp --dport 3000 -j ACCEPT
sudo netfilter-persistent save
```

Check backend logs:
```bash
pm2 logs waf-backend
```

## API Endpoints Reference

The backend provides these firewall management endpoints:

- `GET /api/firewall/status` - Get firewall statistics and iptables status
- `GET /api/firewall/rules` - List all firewall rules
- `POST /api/firewall/block-port` - Block a specific port
  ```json
  {
    "port": 8080,
    "protocol": "tcp",
    "action": "DROP",
    "description": "Optional description"
  }
  ```
- `POST /api/firewall/block-ip` - Block an IP address
  ```json
  {
    "ip": "192.168.1.100",
    "action": "DROP",
    "description": "Optional description"
  }
  ```
- `DELETE /api/firewall/rule/:id` - Delete a rule
- `PUT /api/firewall/rule/:id/toggle` - Toggle rule active/inactive
- `POST /api/firewall/flush` - Flush all INPUT rules (DANGEROUS!)

## Success Checklist

✅ Sudoers configured for iptables access
✅ iptables-persistent installed and enabled
✅ Default firewall rules configured (SSH, HTTP, HTTPS allowed)
✅ Backend restarted after sudoers changes
✅ Successfully blocked a test port from UI
✅ Successfully blocked a test IP from UI
✅ Rules persist after server reboot
✅ Can toggle rules on/off from UI
✅ Can delete rules from UI

## Next Steps

1. **Integrate with Attack Detection**: Automatically block IPs that trigger multiple WAF rules
2. **Add IP Whitelisting UI**: Allow trusted IPs even when aggressive blocking is enabled
3. **Rate Limiting**: Block IPs that exceed request thresholds
4. **Geo-blocking**: Block entire countries (requires GeoIP database)
5. **Scheduled Rules**: Temporary blocks that expire automatically

---

**Made with 💚 by Hempushp Chauhan**

For issues or questions, check the logs and refer to the troubleshooting section above.
