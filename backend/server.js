const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const app = express();

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use('/api/', limiter);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const attackRoutes = require('./routes/attacks');
const firewallRoutes = require('./routes/firewall');
const logsRoutes = require('./routes/logs');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/attacks', attackRoutes);
app.use('/api/firewall', firewallRoutes);
app.use('/api/logs', logsRoutes);

// Legacy endpoint for backward compatibility (populate database)
const User = require('./models/User');
app.get('/api/populate', async (req, res) => {
  try {
    const response = await fetch('https://dummyjson.com/users');
    const data = await response.json();
    const users = data.users;

    let created = 0;
    for (let i = 0; i < users.length; i++) {
      const existingUser = await User.findOne({
        $or: [
          { username: users[i].username },
          { email: users[i].email }
        ]
      });

      if (existingUser) continue;

      const user = new User({
        name: `${users[i].firstName} ${users[i].lastName}`,
        username: users[i].username,
        email: users[i].email,
        password: 'password123', // Default password
        role: users[i].role || 'user'
      });

      await user.save();
      created++;
    }

    res.json({
      success: true,
      message: `Database populated successfully. Created ${created} users.`
    });
  } catch (error) {
    console.error('Populate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to populate database'
    });
  }
});

// Serve static files from React app
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Catch-all route - serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});
