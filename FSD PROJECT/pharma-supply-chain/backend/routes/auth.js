const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');
const { protect } = require('../middleware/auth');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, organization, licenseNumber } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ name, email, password, role, organization, licenseNumber });
    await AuditLog.create({ action: 'USER_REGISTERED', performedByName: name, performedByRole: role, targetEntity: 'User', targetId: user._id.toString(), details: { email, role } });

    res.status(201).json({
      _id: user._id, name: user.name, email: user.email, role: user.role,
      organization: user.organization, token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    user.lastLogin = new Date();
    await user.save();
    await AuditLog.create({ action: 'USER_LOGIN', performedBy: user._id, performedByName: user.name, performedByRole: user.role, targetEntity: 'User', targetId: user._id.toString() });

    res.json({
      _id: user._id, name: user.name, email: user.email, role: user.role,
      organization: user.organization, token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get profile
router.get('/profile', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json(user);
});

module.exports = router;
