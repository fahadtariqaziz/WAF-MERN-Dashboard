const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log('Username:', existingAdmin.username);
      console.log('Email:', existingAdmin.email);
      console.log('Role:', existingAdmin.role);
      process.exit(0);
    }

    // Create admin user
    const admin = new User({
      name: 'Admin User',
      username: 'admin',
      email: 'admin@wafdashboard.com',
      password: 'admin123', // Will be hashed automatically
      role: 'admin',
      status: 'active'
    });

    await admin.save();

    console.log('\n🎉 Admin account created successfully!\n');
    console.log('=================================');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('Email: admin@wafdashboard.com');
    console.log('Role: admin');
    console.log('=================================\n');
    console.log('⚠️  IMPORTANT: Change the password after first login!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
