# WAF Dashboard - Complete User Guide

## How to Use Your Dashboard (No Commands Needed!)

This guide shows you how to monitor, manage, and test your Web Application Firewall completely from the browser dashboard - no need to run terminal commands!

---

## 📊 Dashboard Overview

After logging in, you'll see the main navigation menu with 5 sections:

1. **Home** - User statistics and overview
2. **Users** - Manage user accounts
3. **Attacks** - View and analyze security threats
4. **Firewall** - Block ports and IP addresses
5. **Logs** - View system and application logs

---

## 🏠 1. Home Dashboard

**What you'll see:**
- Total users count
- Number of admins, moderators, and regular users
- User distribution pie chart
- User status breakdown (Active, Inactive, Banned)

**How to use:**
- This gives you a quick overview of your system's user base
- Click on other menu items to dive deeper

---

## 👥 2. Users Management

### View Users
1. Click **"Users"** in the sidebar
2. You'll see a list of all users with:
   - Name, Username, Email
   - Role badge (Admin/Moderator/User)
   - Status badge (Active/Inactive/Banned)

### Search Users
1. Use the search bar at the top
2. Type any part of name, username, or email
3. Results update automatically

### Add New User
1. Click the **"Add User"** button (top right)
2. Fill in the form:
   - Name (e.g., "John Doe")
   - Username (e.g., "johndoe")
   - Email (e.g., "john@example.com")
   - Password (minimum 6 characters)
   - Role (User/Moderator/Admin)
   - Status (Active/Inactive/Banned)
3. Click **"Create User"**
4. ✅ New user is created immediately

### Edit User
1. Find the user in the list
2. Click the **"Edit"** button
3. Modify any fields you want
4. Click **"Update User"**
5. ✅ Changes are saved

### Delete User
1. Find the user in the list
2. Click the **"Delete"** button
3. Confirm the deletion
4. ✅ User is removed

---

## 🛡️ 3. Attacks Monitoring

This is where you monitor all security threats detected by your WAF.

### View Attack Statistics

At the top, you'll see cards showing:
- **Total Attacks** - All attacks ever detected
- **Blocked** - How many were stopped
- **Last 24h** - Recent attack count
- **Critical** - High-severity threats

### Analyze Attack Types

The pie chart shows distribution of:
- **XSS** (Cross-Site Scripting) - Red
- **SQLi** (SQL Injection) - Orange
- **RCE** (Remote Code Execution) - Yellow
- **LFI** (Local File Inclusion) - Green
- **RFI** (Remote File Inclusion) - Blue
- **Other** - Purple

### View Top Targets

Two lists show:
- **Top 5 Attacked Endpoints** - Which URLs are being targeted most
- **Top 5 Attacker IPs** - Which IPs are attacking most frequently

### Filter Attacks

1. Use the **"Attack Type"** dropdown to filter by type
2. Use the **"Severity"** dropdown to filter by threat level
3. The attack table updates automatically

### View Attack Details

The table shows each attack with:
- **Timestamp** - When it occurred
- **Type** - What kind of attack (with colored badge)
- **Severity** - LOW, MEDIUM, HIGH, or CRITICAL
- **Source IP** - Attacker's IP address
- **Target Endpoint** - Which URL was targeted
- **Status** - Blocked or Allowed

**Color coding:**
- 🔴 CRITICAL = Red badge
- 🟠 HIGH = Orange badge
- 🟡 MEDIUM = Yellow badge
- 🟢 LOW = Green badge

### Parse ModSecurity Logs

1. Click the **"Parse Logs"** button (top right, admin only)
2. The system reads `/var/log/apache2/modsec_audit.log`
3. New attacks are imported into the database
4. Dashboard updates automatically
5. ✅ You can now see all detected attacks

---

## 🔥 4. Firewall Management

**The most powerful feature!** Control your Linux firewall from the browser.

### View Firewall Statistics

At the top, you'll see:
- **Total Rules** - All firewall rules (active + inactive)
- **Active Rules** - Currently enforced rules
- **Blocked Ports** - How many ports are blocked
- **Blocked IPs** - How many IP addresses are blocked

### Block a Port

**Example: Block port 8080 to prevent unauthorized services**

1. Click **"Block Port"** button (top right)
2. Fill in the modal:
   - **Port Number:** `8080`
   - **Protocol:** `tcp` (or `udp`, or `both`)
   - **Action:**
     - `DROP` = Silent block (recommended)
     - `REJECT` = Block and send rejection response
   - **Description:** `"Block unauthorized web services"` (optional)
3. Click **"Block Port"**
4. ✅ Port is immediately blocked at the Linux kernel level
5. The rule appears in the table below

**The system automatically runs:**
```bash
sudo iptables -A INPUT -p tcp --dport 8080 -j DROP
```

### Block an IP Address

**Example: Block a malicious attacker at 203.0.113.42**

1. Click **"Block IP"** button (top right)
2. Fill in the modal:
   - **IP Address:** `203.0.113.42`
   - **Action:**
     - `DROP` = Silent block (recommended)
     - `REJECT` = Block and send rejection response
   - **Description:** `"Blocked for XSS attack attempts"` (optional)
3. Click **"Block IP"**
4. ✅ All traffic from this IP is immediately blocked
5. The rule appears in the table below

**The system automatically runs:**
```bash
sudo iptables -A INPUT -s 203.0.113.42 -j DROP
```

### View Firewall Rules

The table shows all rules with:
- **Type** - PORT_BLOCK, IP_BLOCK, or IP_ALLOW
- **Target** - Port number or IP address
- **Protocol** - tcp, udp, or both
- **Action** - DROP, REJECT, or ACCEPT
- **Description** - Your custom note
- **Status** - Active (green) or Inactive (gray)
- **Created By** - Which admin created it
- **Actions** - Toggle and Delete buttons

### Toggle Rule On/Off

**Example: Temporarily disable a port block**

1. Find the rule in the table
2. Click the **power icon** 🔌
3. ✅ Rule is deactivated (removed from iptables but kept in database)
4. Status changes to "Inactive" (gray badge)

**To reactivate:**
1. Click the **power icon** 🔌 again
2. ✅ Rule is reactivated (added back to iptables)
3. Status changes to "Active" (green badge)

### Delete a Rule

**Example: Permanently remove a port block**

1. Find the rule in the table
2. Click the **trash icon** 🗑️
3. Confirm the deletion
4. ✅ Rule is removed from both database and iptables

### Flush All Rules (Emergency)

**⚠️ WARNING: This removes ALL firewall rules!**

1. Click **"Flush All"** button (top right, red)
2. Confirm: "Are you sure you want to delete ALL rules?"
3. ✅ All iptables INPUT rules are removed
4. All database rules are marked as inactive

**Use this if:**
- You accidentally blocked yourself
- You need to start fresh with firewall configuration
- Emergency troubleshooting

---

## 📜 5. System Logs Viewer

**View all system logs from the browser - no more SSH needed!**

### Overview

The Logs page shows statistics cards:
- **Apache Access** - Total access log lines
- **Apache Error** - Total error log lines
- **ModSecurity** - Total WAF audit log lines
- **System Auth** - Total authentication log lines
- **iptables Rules** - Active firewall rules count

### Select Log Type

Use the **"Select Log Type"** dropdown to choose:

1. **Apache Access Log**
   - All HTTP requests to your server
   - Shows visitor IPs, URLs, response codes, user agents
   - File: `/var/log/apache2/access.log`

2. **Apache Error Log**
   - Web server errors and warnings
   - PHP errors, configuration issues
   - File: `/var/log/apache2/error.log`

3. **ModSecurity Audit Log**
   - All WAF detections and blocks
   - Shows attack patterns, rule IDs, matched content
   - File: `/var/log/apache2/modsec_audit.log`

4. **Backend Application Log**
   - Your Node.js backend logs
   - API requests, errors, database operations
   - Source: PM2 logs or application log file

5. **System Auth Log**
   - Login attempts, sudo usage, SSH sessions
   - Security-related system events
   - File: `/var/log/auth.log`

6. **System Log**
   - General system messages
   - Service starts/stops, hardware events
   - File: `/var/log/syslog`

7. **iptables Firewall Log**
   - Dropped packets (if logging enabled)
   - Blocked connection attempts
   - File: `/var/log/kern.log` (filtered)

### Choose Number of Lines

Use the **"Number of Lines"** dropdown:
- Last 50 lines (quick check)
- Last 100 lines (default)
- Last 200 lines
- Last 500 lines
- Last 1000 lines (heavy analysis)

### Refresh Logs

Click the **"Refresh"** button (🔄 icon) to reload current logs.

### Auto-Refresh Mode

1. Toggle **"Auto Refresh"** switch to ON
2. Logs automatically reload every 5 seconds
3. Perfect for monitoring attacks in real-time!
4. Toggle OFF when done to save bandwidth

### Search Logs

**Example: Find all "error" messages**

1. Type `error` in the search box
2. Click **"Search"** button (🔍 icon)
3. Only matching lines are shown
4. Click **"Clear"** to reset

**Advanced search with regex:**
- `error|fail` - Find lines with "error" OR "fail"
- `192\.168\.1\..*` - Find all IPs starting with 192.168.1
- `POST.*login` - Find POST requests to login endpoints

### Download Logs

1. View the logs you want to save
2. Click **"Download"** button (📥 icon)
3. ✅ Text file is saved to your computer
4. Filename format: `apache-access-2025-01-21.log`

### Color Coding in Logs

Logs are automatically color-coded for easy reading:
- 🔴 **Red** = Errors, failures, critical issues
- 🟡 **Yellow** = Warnings, alerts
- 🟢 **Green** = Success, OK messages
- ⚪ **Gray** = Normal informational logs

---

## 🧪 How to Test Your WAF (From Dashboard)

### Test Scenario 1: Simulate XSS Attack

**Goal:** Trigger WAF and see it in the dashboard

1. **Open a new browser tab**
2. **Navigate to your server and try an XSS attack:**
   ```
   http://YOUR_SERVER_IP/?q=<script>alert('XSS')</script>
   ```
3. **You should see:** HTTP 403 Forbidden error
4. **Go back to your dashboard**
5. **Click "Attacks" in sidebar**
6. **Click "Parse Logs"** button (admin only)
7. **✅ You'll see:** New XSS attack entry in the table with:
   - Type: XSS (red badge)
   - Severity: HIGH or CRITICAL
   - Source IP: Your IP
   - Target: `/?q=<script>alert('XSS')</script>`
   - Status: Blocked (green)

### Test Scenario 2: Simulate SQL Injection

1. **Open browser and try:**
   ```
   http://YOUR_SERVER_IP/?id=1' OR '1'='1
   ```
2. **Expected:** 403 Forbidden
3. **In dashboard:**
   - Click "Attacks"
   - Click "Parse Logs"
   - ✅ New SQLi attack appears

### Test Scenario 3: Block Your Own Test Port

1. **Start a test web server on port 9999:**
   - You can skip this if you don't have a service on 9999
2. **In dashboard:**
   - Go to "Firewall"
   - Click "Block Port"
   - Enter port: `9999`, protocol: `tcp`, action: `DROP`
   - Click "Block Port"
3. **✅ Verify:**
   - Rule appears in firewall table
   - Status: Active (green)

4. **Test the block:**
   - Try accessing `http://YOUR_SERVER_IP:9999` in browser
   - Should timeout or refuse connection
   - ✅ Port is successfully blocked!

5. **Unblock when done:**
   - Click trash icon to delete rule
   - Or click power icon to deactivate temporarily

### Test Scenario 4: Block a Test IP

1. **Find a test IP to block:**
   - Check "Attacks" page for an attacker IP
   - Or use `192.168.1.100` (safe if not on your network)

2. **In dashboard:**
   - Go to "Firewall"
   - Click "Block IP"
   - Enter IP: `192.168.1.100`
   - Action: `DROP`
   - Description: `Test block`
   - Click "Block IP"

3. **✅ Verify:**
   - Rule appears with type: IP_BLOCK
   - Status: Active

4. **Clean up:**
   - Delete the test rule when done

### Test Scenario 5: Monitor Logs in Real-Time

1. **Go to "Logs" page**
2. **Select "Apache Access Log"**
3. **Toggle "Auto Refresh" to ON**
4. **Open another browser tab**
5. **Visit your server URL multiple times:**
   - Refresh the page several times
   - Try different URLs
6. **Watch the Logs page:**
   - ✅ New requests appear automatically every 5 seconds
   - You can see your IP, timestamp, HTTP method, URL

7. **Try searching:**
   - Type your IP in search box
   - Click "Search"
   - ✅ Only your requests are shown

---

## 🎯 Real-World Usage Scenarios

### Scenario 1: Under Attack - Quick Response

**Situation:** You notice multiple failed login attempts from 45.142.120.45

**Steps:**
1. Go to "Attacks" page
2. Filter by source IP or check the "Top Attacker IPs" list
3. Confirm the IP is malicious (multiple attempts, various attack types)
4. Go to "Firewall" page
5. Click "Block IP"
6. Enter: `45.142.120.45`
7. Description: `Blocked for brute force login attempts`
8. Click "Block IP"
9. ✅ Attacker is immediately blocked at firewall level

### Scenario 2: Investigating Suspicious Activity

**Situation:** Website feels slow, want to check if under attack

**Steps:**
1. Go to "Attacks" page
2. Check "Last 24h" card - is it abnormally high?
3. Look at pie chart - which attack type is most common?
4. Check "Top 5 Attacker IPs" - any repeat offenders?
5. Use filters to narrow down:
   - Filter by "HIGH" severity
   - Filter by "XSS" type
6. Review attack table for patterns
7. Go to "Logs" → "Apache Access Log"
8. Search for suspicious IPs or URLs
9. **Decision:**
   - If real attack → Block offending IPs in "Firewall"
   - If false positive → Adjust WAF rules (advanced)

### Scenario 3: Preparing for Penetration Test

**Situation:** You hired a pentester, need to monitor their activity

**Steps:**
1. Get pentester's IP address (e.g., 203.0.113.10)
2. Go to "Logs" page
3. Select "Apache Access Log"
4. Enable "Auto Refresh"
5. In search box, type: `203.0.113.10`
6. Click "Search"
7. ✅ You now see only their requests in real-time
8. Keep "Attacks" page open in another tab to see what they trigger
9. After test, go to "Firewall" → Review any auto-blocks → Remove pentester IP if blocked

### Scenario 4: Blocking Development Ports

**Situation:** You have backend dev server on port 8080, want to block external access

**Steps:**
1. Go to "Firewall" page
2. Click "Block Port"
3. Enter:
   - Port: `8080`
   - Protocol: `tcp`
   - Action: `DROP`
   - Description: `Block external access to dev server`
4. Click "Block Port"
5. ✅ Port 8080 is blocked from outside
6. Your localhost/internal access still works (due to default rules)

### Scenario 5: Troubleshooting Application Errors

**Situation:** Users report "500 Internal Server Error"

**Steps:**
1. Go to "Logs" page
2. Select "Backend Application Log"
3. Set lines to 200
4. Click "Refresh"
5. Look for red error messages
6. If nothing there, switch to "Apache Error Log"
7. Search for `500` or `error`
8. ✅ You'll see the actual error message
9. Fix the issue in your code
10. Monitor logs to confirm fix worked

---

## 🔐 Security Best Practices (Dashboard Usage)

### 1. Regular Monitoring Routine

**Daily (5 minutes):**
- Check "Attacks" page → Review "Last 24h" count
- Look at "Top Attacker IPs" for repeat offenders
- Block any obvious malicious IPs

**Weekly (15 minutes):**
- Review full attack log, filter by CRITICAL/HIGH severity
- Check "Logs" → "System Auth Log" for unauthorized access attempts
- Review firewall rules, remove obsolete ones
- Download logs for archival

**Monthly (30 minutes):**
- Analyze attack trends (which types increasing?)
- Review "Users" page, remove inactive accounts
- Check "Logs" → "Apache Error Log" for application issues
- Test backup and recovery procedures

### 2. Incident Response Workflow

**When you detect an attack:**

1. **Identify** (Attacks page)
   - What type of attack?
   - What's the source IP?
   - What's being targeted?

2. **Block** (Firewall page)
   - Block the attacker's IP immediately
   - Block the targeted port if it's a service vulnerability

3. **Investigate** (Logs page)
   - Check Apache access logs for full request history
   - Check backend logs for application impact
   - Search for the attacker's IP to see all their activity

4. **Document**
   - Download relevant logs
   - Take screenshots of attack table
   - Note the firewall rules you created

5. **Follow Up**
   - Monitor for 24 hours to ensure block is effective
   - Review similar IPs (same subnet) for coordinated attack
   - Update application if vulnerability was exploited

### 3. Don't Block These!

**Never block:**
- Port 22 (SSH) - You'll lock yourself out!
- Port 80 (HTTP) - Dashboard won't work!
- Port 443 (HTTPS) - Secure dashboard won't work!
- Your own public IP - Check before blocking!
- Your office/home network range
- Known good service IPs (your monitoring service, backup server, etc.)

**Before blocking a port:**
1. Check what service uses it
2. Google "port XXXX" to see common uses
3. Test with toggle (deactivate/reactivate) first
4. Have backup access (console, IPMI) ready

---

## 🆘 Common Issues & Solutions (Using Dashboard)

### Issue 1: "Failed to fetch firewall data"

**Cause:** Backend doesn't have sudo permissions

**Solution using dashboard:**
1. Go to "Logs" → "Backend Application Log"
2. Look for error messages about "sudo" or "iptables"
3. You'll need terminal access ONE TIME to fix sudoers
4. After fixing, restart backend and refresh dashboard

### Issue 2: No attacks showing up

**Possible causes:**
- ModSecurity not configured
- Logs not being parsed
- No actual attacks yet

**Solution using dashboard:**
1. Go to "Attacks" page
2. Click "Parse Logs" button
3. If you see "No logs found", check:
   - "Logs" → "ModSecurity Audit Log"
   - Should show WAF activity
4. If empty, trigger a test attack (see Test Scenario 1 above)

### Issue 3: Blocked port but still accessible

**Solution using dashboard:**
1. Go to "Firewall" page
2. Find the rule in the table
3. Check "Status" column - is it Active (green)?
4. If Inactive (gray), click power icon to activate
5. If Active but not working:
   - Click trash icon to delete
   - Recreate the rule with "Block Port" button
6. Go to "Logs" → "iptables Firewall Log" to see if packets are being dropped

### Issue 4: Can't read logs - "Permission denied"

**Solution using dashboard:**
1. Go to "Logs" page
2. Try different log types - which ones work?
3. Note: Some logs require admin role
4. If none work, you need terminal access ONE TIME to add user to 'adm' group

### Issue 5: Dashboard is slow

**Solutions:**
1. Reduce "Number of Lines" in Logs page (use 50 instead of 1000)
2. Turn off "Auto Refresh" when not actively monitoring
3. Clear old attacks: Currently no UI for this, but you can ask admin to clean database
4. Check "Logs" → "Backend Application Log" for performance errors

---

## 📱 Mobile Usage

The dashboard is mobile-responsive! You can:
- ✅ View attack statistics on your phone
- ✅ Block IPs/ports from mobile browser
- ✅ Check logs on the go
- ✅ Respond to incidents from anywhere

**Recommended for mobile:**
- Home page (quick stats)
- Attacks page (review and filter)
- Firewall page (quick blocks)

**Not recommended for mobile:**
- Logs page (hard to read long logs on small screen)
- User management (lots of typing)

---

## 🎓 Learning Path

**New user (Week 1):**
- Learn navigation
- View Attacks page daily
- Practice searching logs
- Block one test port, then unblock

**Intermediate (Week 2-4):**
- Parse ModSecurity logs regularly
- Block your first real attacker IP
- Download and analyze logs
- Use auto-refresh for monitoring

**Advanced (Month 2+):**
- Recognize attack patterns
- Implement proactive blocking strategies
- Correlate logs with attacks
- Tune firewall rules for your environment

---

## 🚀 Quick Reference Card

### Top 5 Most Used Actions

| What | Where | How |
|------|-------|-----|
| Check attacks | Attacks page | Click "Attacks" → Review table |
| Block an IP | Firewall page | Click "Block IP" → Enter IP → Submit |
| Block a port | Firewall page | Click "Block Port" → Enter port → Submit |
| View live logs | Logs page | Select log type → Enable "Auto Refresh" |
| Find error | Logs page | Select "Apache Error Log" → Search "error" |

### Emergency Actions

| Emergency | Action |
|-----------|--------|
| Under heavy attack | Firewall → Block attacker IPs immediately |
| Locked out | Firewall → Flush All (if you can access dashboard) |
| Server errors | Logs → Backend/Apache Error → Find error message |
| Slow website | Attacks → Check if DDoS → Firewall → Block IPs |

---

## ✅ Success Checklist

You've mastered the dashboard when you can:

- [ ] Navigate all 5 sections confidently
- [ ] Add, edit, and delete users
- [ ] View and filter attack logs
- [ ] Parse ModSecurity logs to import attacks
- [ ] Block a port using the Firewall page
- [ ] Block an IP address using the Firewall page
- [ ] Toggle firewall rules on/off
- [ ] View all 7 types of logs
- [ ] Search logs with patterns
- [ ] Download logs for offline analysis
- [ ] Enable auto-refresh for real-time monitoring
- [ ] Respond to a simulated attack end-to-end
- [ ] Recognize different attack types by badge colors
- [ ] Use the dashboard from your mobile device

---

## 🎉 Congratulations!

You now know how to operate your WAF Dashboard completely from the browser interface. No terminal commands needed for day-to-day operations!

**Remember:**
- 🛡️ Monitor regularly (daily is best)
- 🚫 Block malicious IPs immediately
- 📜 Download logs before they rotate
- 🧪 Test in a safe environment first
- 📱 Keep dashboard bookmarked for quick access
- 🔐 Always use strong admin passwords

**For advanced terminal configuration (one-time setup), see:**
- `LINUX-FIREWALL-SETUP.md`

**For technical details, see:**
- `FIREWALL-FEATURE-SUMMARY.md`

---

**Made with 💚 by Hempushp Chauhan**

Need help? Check the logs! Everything you need is in the dashboard now.
