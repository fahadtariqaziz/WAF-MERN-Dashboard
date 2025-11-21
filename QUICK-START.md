# 🚀 Quick Start Guide - WAF Dashboard

## What's New

Your WAF Dashboard now has **Firewall Management** and **Logs Viewer**! You can now:

✅ **Block ports** from the browser (no more `iptables` commands!)
✅ **Block IP addresses** from the browser
✅ **View all system logs** from the browser
✅ **Monitor attacks in real-time** with auto-refresh
✅ **Search logs** with regex patterns
✅ **Download logs** for offline analysis

---

## 📋 What Was Implemented

### 1. Firewall Management (New!)
- **Location:** Dashboard → Firewall (new menu item)
- **Features:**
  - Block/unblock ports (TCP, UDP, or both)
  - Block/unblock IP addresses
  - View all active firewall rules
  - Toggle rules on/off without deleting
  - Flush all rules (emergency)
  - Real-time statistics

### 2. Logs Viewer (New!)
- **Location:** Dashboard → Logs (new menu item)
- **Features:**
  - View 7 types of logs:
    1. Apache Access Log
    2. Apache Error Log
    3. ModSecurity Audit Log
    4. Backend Application Log
    5. System Auth Log
    6. System Log (syslog)
    7. iptables Firewall Log
  - Auto-refresh every 5 seconds
  - Search with regex patterns
  - Download logs as text files
  - Choose number of lines (50-1000)
  - Color-coded for easy reading

### 3. Existing Features (Already Working)
- Attack monitoring and statistics
- User management (add, edit, delete)
- Role-based access control (Admin, Moderator, User)
- Dark/Light mode toggle
- Dashboard statistics

---

## 🔧 Setup Required on Linux Machine

### Step 1: Configure Sudoers (One-Time Setup)

**On your Linux machine, run:**

```bash
# Replace 'your-username' with your actual username
sudo visudo -f /etc/sudoers.d/nodejs-firewall
```

**Add these lines:**

```
# Replace 'your-username' with your actual username
your-username ALL=(ALL) NOPASSWD: /usr/sbin/iptables
your-username ALL=(ALL) NOPASSWD: /sbin/iptables
your-username ALL=(ALL) NOPASSWD: /usr/bin/tail
your-username ALL=(ALL) NOPASSWD: /usr/bin/grep
your-username ALL=(ALL) NOPASSWD: /usr/bin/wc
```

**Example (if your username is 'ubuntu'):**
```
ubuntu ALL=(ALL) NOPASSWD: /usr/sbin/iptables
ubuntu ALL=(ALL) NOPASSWD: /sbin/iptables
ubuntu ALL=(ALL) NOPASSWD: /usr/bin/tail
ubuntu ALL=(ALL) NOPASSWD: /usr/bin/grep
ubuntu ALL=(ALL) NOPASSWD: /usr/bin/wc
```

**Save and set permissions:**
```bash
sudo chmod 0440 /etc/sudoers.d/nodejs-firewall
```

### Step 2: Add User to Log Group

```bash
# Replace 'your-username' with your actual username
sudo usermod -a -G adm your-username

# Log out and back in, or run:
newgrp adm
```

### Step 3: Install iptables-persistent

```bash
sudo apt update
sudo apt install -y iptables-persistent

# Enable service
sudo systemctl enable netfilter-persistent
sudo systemctl start netfilter-persistent
```

### Step 4: Set Basic Firewall Rules

**⚠️ IMPORTANT: Do this BEFORE blocking anything to avoid lockout!**

```bash
# Allow established connections
sudo iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# Allow loopback
sudo iptables -A INPUT -i lo -j ACCEPT

# Allow SSH (DON'T SKIP THIS!)
sudo iptables -A INPUT -p tcp --dport 22 -j ACCEPT

# Allow HTTP
sudo iptables -A INPUT -p tcp --dport 80 -j ACCEPT

# Allow HTTPS
sudo iptables -A INPUT -p tcp --dport 443 -j ACCEPT

# Save rules
sudo netfilter-persistent save
```

### Step 5: Restart Backend

```bash
cd ~/WAF-MERN-Dashboard/backend

# If using PM2:
pm2 restart all

# If running directly:
npm start
```

### Step 6: Build and Deploy Frontend

```bash
cd ~/WAF-MERN-Dashboard/frontend

# Install dependencies (if needed)
npm install

# Build
npm run build

# Deploy to Apache
sudo cp -r dist/* /var/www/html/

# Reload Apache
sudo systemctl reload apache2
```

---

## 🎯 Test It Out!

### Test 1: Access the Dashboard

1. Open browser: `http://YOUR_SERVER_IP`
2. Login with admin credentials:
   - Username: `admin`
   - Password: `admin123`
3. ✅ You should see the dashboard with 5 menu items:
   - Home
   - Users
   - Attacks
   - **Firewall** (NEW!)
   - **Logs** (NEW!)

### Test 2: View Logs

1. Click **"Logs"** in sidebar
2. Select "Apache Access Log" from dropdown
3. Click "Refresh"
4. ✅ You should see your Apache access logs

**If you see "Permission denied":**
- Go back to Step 2 of setup
- Make sure you added your user to 'adm' group
- Log out and back in

### Test 3: Block a Test Port

1. Click **"Firewall"** in sidebar
2. Click **"Block Port"** button
3. Enter:
   - Port: `8888`
   - Protocol: `tcp`
   - Action: `DROP`
   - Description: `Test block`
4. Click "Block Port"
5. ✅ You should see success message
6. Rule appears in the table

**Verify on Linux machine:**
```bash
sudo iptables -L INPUT -n | grep 8888
# You should see a DROP rule for port 8888
```

**Clean up:**
- Click the trash icon to delete the test rule

### Test 4: Simulate an Attack

1. Open a new browser tab
2. Try this URL: `http://YOUR_SERVER_IP/?test=<script>alert('xss')</script>`
3. ✅ You should get HTTP 403 Forbidden
4. Go back to dashboard
5. Click **"Attacks"**
6. Click **"Parse Logs"** button
7. ✅ You should see the XSS attack in the table

### Test 5: Block the Attacker IP

1. In the Attacks table, note the Source IP (your IP)
2. Click **"Firewall"** in sidebar
3. Click **"Block IP"** button
4. Enter your IP (just for testing!)
5. Click "Block IP"
6. ✅ You should see success message

**⚠️ WARNING: If you block your own IP, you won't be able to access the dashboard!**

**To unblock:**
- If you can still access dashboard: Click trash icon on the rule
- If locked out: SSH to server and run `sudo iptables -F INPUT`

---

## 📚 Documentation

We've created 4 comprehensive guides for you:

### 1. **DASHBOARD-USER-GUIDE.md** ⭐ START HERE!
- Complete guide to using the dashboard
- No terminal commands needed
- Test scenarios with step-by-step instructions
- Real-world usage examples
- Troubleshooting from the dashboard

### 2. **LINUX-FIREWALL-SETUP.md**
- Technical setup instructions for Linux
- Sudoers configuration
- iptables setup and persistence
- Security considerations
- Advanced firewall configuration

### 3. **FIREWALL-FEATURE-SUMMARY.md**
- Technical implementation details
- API endpoints reference
- Database schemas
- Architecture diagrams
- Files modified/created

### 4. **QUICK-START.md** (This file)
- Quick setup and testing
- What's new summary
- Fast track to get started

---

## 🎮 Where to Start

**Complete Beginner:**
1. Read this QUICK-START.md (you're here!)
2. Complete the setup steps above
3. Run all 5 tests
4. Read DASHBOARD-USER-GUIDE.md sections 1-3

**Dashboard User (Non-Technical):**
1. Skip setup (ask admin to do it)
2. Read DASHBOARD-USER-GUIDE.md entirely
3. Practice with test scenarios
4. Bookmark the "Quick Reference Card" section

**System Administrator:**
1. Complete setup from this guide
2. Read LINUX-FIREWALL-SETUP.md for details
3. Read FIREWALL-FEATURE-SUMMARY.md for architecture
4. Set up monitoring routine from DASHBOARD-USER-GUIDE.md

**Security Analyst:**
1. Read DASHBOARD-USER-GUIDE.md sections 3-5 (Attacks, Firewall, Logs)
2. Review "Incident Response Workflow"
3. Practice with real attack scenarios
4. Set up daily monitoring routine

---

## 🎯 Daily Workflow (5 Minutes)

Once set up, here's your daily routine:

**Morning Check (2 minutes):**
1. Login to dashboard
2. Check "Attacks" page
3. Look at "Last 24h" count
4. Review "Top Attacker IPs"
5. Block any obvious malicious IPs

**Weekly Review (15 minutes):**
1. Filter attacks by CRITICAL/HIGH severity
2. Check "Logs" → "System Auth Log" for login attempts
3. Review "Firewall" rules, clean up old ones
4. Download logs for archival

**When Under Attack (Immediate):**
1. Go to "Attacks" page
2. Identify attacker IP(s)
3. Go to "Firewall" page
4. Click "Block IP"
5. Enter IP and description
6. ✅ Blocked!

---

## ✅ Success Checklist

Setup is complete when:

- [ ] Backend has sudo permissions for iptables
- [ ] User added to 'adm' group for log access
- [ ] iptables-persistent installed and enabled
- [ ] Basic firewall rules configured (SSH, HTTP, HTTPS allowed)
- [ ] Backend restarted after setup
- [ ] Frontend rebuilt and deployed
- [ ] Can access dashboard at `http://YOUR_SERVER_IP`
- [ ] "Firewall" menu item visible
- [ ] "Logs" menu item visible
- [ ] Can view Apache logs without errors
- [ ] Can block and unblock a test port
- [ ] Can trigger and view a test attack

---

## 🆘 Quick Troubleshooting

### "Failed to apply iptables rule"
**Fix:** Check sudoers configuration, restart backend

### "Failed to fetch logs" or "Permission denied"
**Fix:** Add user to 'adm' group, log out and back in

### Can't see Firewall or Logs menu
**Fix:** Rebuild frontend (`npm run build`), deploy to Apache

### Blocked myself out!
**Fix:** SSH to server, run `sudo iptables -F INPUT`

### Rules don't persist after reboot
**Fix:** Install iptables-persistent, run `sudo netfilter-persistent save`

---

## 🚀 You're All Set!

Your WAF Dashboard is now fully operational with:
- ✅ Attack monitoring
- ✅ Firewall management
- ✅ Log viewing
- ✅ User management
- ✅ Real-time monitoring

**Next Steps:**
1. Read DASHBOARD-USER-GUIDE.md for complete usage instructions
2. Set up daily monitoring routine
3. Practice responding to test attacks
4. Customize firewall rules for your environment
5. Share dashboard access with your team

**Pro Tip:** Bookmark these pages in your dashboard:
- `http://YOUR_SERVER_IP/attacks` - Quick attack check
- `http://YOUR_SERVER_IP/firewall` - Quick IP blocking
- `http://YOUR_SERVER_IP/logs` - Quick log viewing

---

## 📞 Support

**Check logs first:**
- Dashboard → Logs → Backend Application Log
- Dashboard → Logs → Apache Error Log

**Review documentation:**
- DASHBOARD-USER-GUIDE.md - Usage help
- LINUX-FIREWALL-SETUP.md - Setup help

**Common issues:**
- All documented in DASHBOARD-USER-GUIDE.md section "Common Issues & Solutions"

---

**Made with 💚 by Hempushp Chauhan**

Enjoy your new firewall management and log viewing capabilities! 🎉

No more switching between terminal and browser - everything is now in one place.
