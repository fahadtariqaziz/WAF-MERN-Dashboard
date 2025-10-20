const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// @route   GET /api/users
// @desc    Get all users (with filters)
// @access  Private (Admin, Moderator)
router.get('/', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const { role, status, search } = req.query;
    let query = {};

    // Apply filters
    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
});

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private (Admin, Moderator)
router.get('/stats', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const total = await User.countDocuments();
    const admins = await User.countDocuments({ role: 'admin' });
    const moderators = await User.countDocuments({ role: 'moderator' });
    const users = await User.countDocuments({ role: 'user' });
    const active = await User.countDocuments({ status: 'active' });
    const inactive = await User.countDocuments({ status: 'inactive' });
    const banned = await User.countDocuments({ status: 'banned' });

    res.json({
      success: true,
      stats: {
        total,
        byRole: { admins, moderators, users },
        byStatus: { active, inactive, banned }
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch statistics' });
  }
});

// @route   POST /api/users
// @desc    Create new user
// @access  Private (Admin, Moderator)
router.post('/', auth, authorize('admin', 'moderator'), [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { name, username, email, password, role, status } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or username already exists'
      });
    }

    // Moderators can't create admins or moderators
    if (req.user.role === 'moderator' && (role === 'admin' || role === 'moderator')) {
      return res.status(403).json({
        success: false,
        message: 'Moderators cannot create admin or moderator accounts'
      });
    }

    const newUser = new User({
      name,
      username,
      email,
      password,
      role: role || 'user',
      status: status || 'active'
    });

    await newUser.save();

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: newUser._id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status,
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ success: false, message: 'Failed to create user' });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Private (Admin, Moderator, Own profile)
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, status, password } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check permissions
    const isOwnProfile = req.user._id.toString() === id;
    const isAdmin = req.user.role === 'admin';
    const isModerator = req.user.role === 'moderator';

    // Users can only edit their own profile (except role and status)
    if (!isAdmin && !isModerator && !isOwnProfile) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Moderators can't edit admins or other moderators
    if (isModerator && !isAdmin && (user.role === 'admin' || user.role === 'moderator') && !isOwnProfile) {
      return res.status(403).json({
        success: false,
        message: 'Moderators cannot edit admin or moderator accounts'
      });
    }

    // Only admins can change roles
    if (role && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Only admins can change user roles' });
    }

    // Only admins can change status
    if (status && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Only admins can change user status' });
    }

    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password; // Will be hashed by pre-save hook
    if (role && isAdmin) user.role = role;
    if (status && isAdmin) user.status = status;

    await user.save();

    res.json({
      success: true,
      message: 'User updated successfully',
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status,
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete user
// @access  Private (Admin, Moderator with restrictions)
router.delete('/:id', auth, authorize('admin', 'moderator'), async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Moderators can only delete regular users
    if (req.user.role === 'moderator' && (user.role === 'admin' || user.role === 'moderator')) {
      return res.status(403).json({
        success: false,
        message: 'Moderators can only delete regular user accounts'
      });
    }

    // Prevent self-deletion
    if (req.user._id.toString() === id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    await User.deleteOne({ _id: id });

    res.json({
      success: true,
      message: `${user.username} deleted successfully`
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
});

module.exports = router;
