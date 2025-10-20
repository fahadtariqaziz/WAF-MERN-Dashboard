const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const createUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Check if user already exists
    const existingUser = await User.findOne({ username: 'user' });
    if (existingUser) {
      console.log('⚠️  Regular user already exists!');
      console.log('Username:', existingUser.username);
      console.log('Email:', existingUser.email);
      console.log('Role:', existingUser.role);
      process.exit(0);
    }

    // Create regular user
    const user = new User({
      name: 'Regular User',
      username: 'user',
      email: 'user@wafdashboard.com',
      password: 'user123', // Will be hashed automatically
      role: 'user',
      status: 'active'
    });

    await user.save();

    console.log('\n🎉 Regular user account created successfully!\n');
    console.log('=================================');
    console.log('Username: user');
    console.log('Password: user123');
    console.log('Email: user@wafdashboard.com');
    console.log('Role: user');
    console.log('=================================\n');
    console.log('ℹ️  NOTE: Regular users have limited access to the dashboard.\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating user:', error);
    process.exit(1);
  }
};

createUser();
