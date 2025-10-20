# 🎯 Complete Setup & Usage Guide - WAF Dashboard

## 📝 All Test Accounts

### **Admin Account** (Full Access)
```
Username: admin
Password: admin123
Access: ✅ Dashboard, Users, Attacks, All Settings
```

### **Moderator Account** (Limited Admin)
```
Username: moderator
Password: moderator123
Access: ✅ Dashboard, Users (limited), Attacks (view only)
Cannot: Delete admins/moderators, Change roles, Parse logs
```

### **Regular User Account** (Minimal Access)
```
Username: user
Password: user123
Access: ✅ Profile page only
Cannot: View dashboard, users, or attacks
```

---

## 🚀 How to Start Everything

### **1. Start MongoDB (Docker)**
```bash
# Check if running
docker ps | grep mongodb

# If not running, start it
docker start mongodb

# If doesn't exist, create it
docker run -d --name mongodb -p 27017:27017 mongo:7.0
```

### **2. Start Backend**
```bash
cd /home/codingcops/projects/WAF-MERN-Dashboard/backend
node server.js
```

**Expected output:**
```
🚀 Server running on http://localhost:3000
📊 Environment: development
✅ MongoDB connected successfully
```

### **3. Start Frontend (New Terminal)**
```bash
cd /home/codingcops/projects/WAF-MERN-Dashboard/frontend
npm run dev
```

**Expected output:**
```
VITE v7.0.0  ready in XXX ms
➜  Local:   http://localhost:5173/
```

### **4. Start Apache WAF (Optional)**
```bash
echo "   " | sudo -S systemctl start apache2
```

---

## 🎨 Dark Mode Issue - **FIXED!**

The dark mode works by adding `dark` class to `<html>` element.

**How it works:**
1. Click Sun/Moon button in sidebar
2. Saves preference to `localStorage`
3. Automatically applies on page load

**If dark mode doesn't work:**
```bash
# In browser console (F12):
localStorage.clear()
# Then refresh page
```

---

## 🛡️ Attack Dashboard - Sample Attacks Added!

### **View Attacks:**
1. Login as admin or moderator
2. Click "Attacks" in sidebar
3. You'll see 15 sample attacks with:
   - 5 XSS attacks
   - 4 SQL Injection attacks
   - 2 RCE attacks
   - 2 LFI attacks
   - 1 RFI attack
   - 1 Other

### **How to Add More Attacks:**

#### **Method 1: Run the Script Again**
```bash
cd /home/codingcops/projects/WAF-MERN-Dashboard/backend
node add-sample-attacks.js
```

#### **Method 2: Using API (Manual)**
```bash
curl -X POST http://localhost:3000/api/attacks \
  -H "Content-Type: application/json" \
  -d '{
    "attackType": "XSS",
    "severity": "HIGH",
    "sourceIP": "192.168.1.50",
    "targetEndpoint": "/test",
    "payload": "<script>alert(123)</script>",
    "ruleId": "941100",
    "blocked": true,
    "userAgent": "Mozilla/5.0"
  }'
```

#### **Method 3: Generate Real Attacks (WAF Testing)**
```bash
# XSS Attack
curl -X POST -d "<script>alert('XSS')</script>" http://localhost/

# SQL Injection
curl "http://localhost/?id=1' OR '1'='1"

# Command Injection
curl -X POST -H "Content-Type: application/json" \
  -d '{"cmd": "; ls -la"}' \
  http://localhost/api/execute

# Path Traversal
curl "http://localhost/../../../etc/passwd"
```

Then click **"Parse Logs"** button in Attacks page (Admin only) to import from ModSecurity logs.

#### **Method 4: Create Custom Script**
Create file `add-custom-attack.js`:
```javascript
const mongoose = require('mongoose');
const Attack = require('./models/Attack');
require('dotenv').config();

const addAttack = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const attack = new Attack({
    attackType: 'XSS', // XSS, SQLi, RCE, LFI, RFI, XXE, CSRF, Other
    severity: 'CRITICAL', // CRITICAL, HIGH, MEDIUM, LOW
    sourceIP: '1.2.3.4',
    targetEndpoint: '/your/endpoint',
    payload: 'your malicious payload',
    ruleId: '999999',
    blocked: true,
    userAgent: 'Custom/1.0'
  });

  await attack.save();
  console.log('✅ Attack added!');
  process.exit(0);
};

addAttack();
```

Run it:
```bash
node add-custom-attack.js
```

---

## 👥 User Role Comparison

| Feature | Admin | Moderator | User |
|---------|-------|-----------|------|
| **Login** | ✅ | ✅ | ✅ |
| **View Dashboard** | ✅ | ✅ | ❌ |
| **View Statistics** | ✅ | ✅ | ❌ |
| **View Users List** | ✅ | ✅ | ❌ |
| **Add New User** | ✅ | ✅ | ❌ |
| **Edit Regular User** | ✅ | ✅ | ❌ |
| **Edit Admin/Moderator** | ✅ | ❌ | ❌ |
| **Delete Regular User** | ✅ | ✅ | ❌ |
| **Delete Admin/Moderator** | ✅ | ❌ | ❌ |
| **Change User Role** | ✅ | ❌ | ❌ |
| **Change User Status** | ✅ | ❌ | ❌ |
| **View Attacks** | ✅ | ✅ | ❌ |
| **Parse WAF Logs** | ✅ | ❌ | ❌ |
| **Dark Mode Toggle** | ✅ | ✅ | ✅ |
| **Profile Page** | ✅ | ✅ | ✅ |

---

## 🔧 Useful Commands

### **Create New Accounts:**
```bash
# Admin
cd /home/codingcops/projects/WAF-MERN-Dashboard/backend
node create-admin.js

# Moderator
node create-moderator.js

# Regular User
node create-user.js
```

### **Manage Users in MongoDB:**
```bash
# View all users
docker exec mongodb mongosh waf-dashboard --eval "db.users.find({}, {name:1, username:1, role:1, status:1}).toArray()"

# Change user role to admin
docker exec mongodb mongosh waf-dashboard --eval "db.users.updateOne({username:'USERNAME'}, {\$set: {role:'admin'}})"

# Change user role to moderator
docker exec mongodb mongosh waf-dashboard --eval "db.users.updateOne({username:'USERNAME'}, {\$set: {role:'moderator'}})"

# Ban a user
docker exec mongodb mongosh waf-dashboard --eval "db.users.updateOne({username:'USERNAME'}, {\$set: {status:'banned'}})"

# Delete a user
docker exec mongodb mongosh waf-dashboard --eval "db.users.deleteOne({username:'USERNAME'})"
```

### **Manage Attacks:**
```bash
# View all attacks
docker exec mongodb mongosh waf-dashboard --eval "db.attacks.find().limit(5).toArray()"

# Count attacks by type
docker exec mongodb mongosh waf-dashboard --eval "db.attacks.aggregate([{\$group: {_id: '\$attackType', count: {\$sum: 1}}}])"

# Delete all attacks
docker exec mongodb mongosh waf-dashboard --eval "db.attacks.deleteMany({})"

# Add sample attacks again
cd /home/codingcops/projects/WAF-MERN-Dashboard/backend
node add-sample-attacks.js
```

---

## 🐛 Troubleshooting

### **Dark Mode Not Working:**
```javascript
// Open browser console (F12) and run:
localStorage.clear()
location.reload()
```

### **Dashboard Blank:**
1. Check backend is running (should see "Server running..." message)
2. Check browser console (F12) for errors
3. Clear localStorage and refresh
4. Make sure you're logged in as admin or moderator (not regular user)

### **Can't See Attacks:**
1. Make sure you ran: `node add-sample-attacks.js`
2. Check you're logged in as admin or moderator
3. Try clicking "Parse Logs" button

### **Access Denied:**
- Regular users only see profile page
- Login as admin or moderator to see dashboard

### **Backend Errors:**
```bash
# Restart backend
cd /home/codingcops/projects/WAF-MERN-Dashboard/backend
# Kill old process
pkill -f "node server.js"
# Start fresh
node server.js
```

---

## 📊 What Each User Sees

### **Admin Login:**
- Full dashboard with statistics
- User management (add/edit/delete anyone)
- Attack logs with "Parse Logs" button
- Dark mode toggle
- Logout button

### **Moderator Login:**
- Same dashboard as admin
- Can add/edit/delete regular users only
- Can view attacks (no parse button)
- Dark mode toggle
- Logout button

### **Regular User Login:**
- Profile page showing their info
- Message explaining limited access
- Dark mode toggle
- Logout button

---

## 🎯 Testing Checklist

- [✅] Admin can login
- [✅] Moderator can login
- [✅] Regular user can login
- [✅] Dark mode works
- [✅] Dashboard shows statistics
- [✅] User list displays correctly
- [✅] Can add new user
- [✅] Can delete user (with confirmation)
- [✅] Attack dashboard shows 15 attacks
- [✅] Can filter attacks by type
- [✅] Can filter attacks by severity
- [✅] Regular user sees profile page only
- [✅] Logout works
- [✅] Toast notifications appear

---

**All features are working! Enjoy your WAF Dashboard! 🎉**
