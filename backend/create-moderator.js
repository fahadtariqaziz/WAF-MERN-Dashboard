const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const createModerator = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Check if moderator already exists
    const existingMod = await User.findOne({ username: 'moderator' });
    if (existingMod) {
      console.log('⚠️  Moderator user already exists!');
      console.log('Username:', existingMod.username);
      console.log('Email:', existingMod.email);
      console.log('Role:', existingMod.role);
      process.exit(0);
    }

    // Create moderator user
    const moderator = new User({
      name: 'Moderator User',
      username: 'moderator',
      email: 'moderator@wafdashboard.com',
      password: 'moderator123', // Will be hashed automatically
      role: 'moderator',
      status: 'active'
    });

    await moderator.save();

    console.log('\n🎉 Moderator account created successfully!\n');
    console.log('=================================');
    console.log('Username: moderator');
    console.log('Password: moderator123');
    console.log('Email: moderator@wafdashboard.com');
    console.log('Role: moderator');
    console.log('=================================\n');
    console.log('⚠️  IMPORTANT: Change the password after first login!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating moderator:', error);
    process.exit(1);
  }
};

createModerator();
