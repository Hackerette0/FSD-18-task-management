// routes/auth.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// routes/auth.js
router.post('/register', async (req, res) => {
  console.log('REGISTER REQUEST BODY RECEIVED:', req.body);  // ← See exactly what came from frontend
  
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    console.log('Missing fields');
    return res.status(400).json({ msg: 'Username, password and role are required' });
  }

  if (!['MANAGER', 'MEMBER'].includes(role.toUpperCase())) {
    return res.status(400).json({ msg: 'Role must be MANAGER or MEMBER' });
  }

  try {
    let user = await User.findOne({ username });
    if (user) {
      console.log(`Duplicate username: ${username}`);
      return res.status(400).json({ msg: 'User already exists' });
    }

    console.log('Creating new user instance...');
    user = new User({ username, password, role: role.toUpperCase() });

    console.log('Saving user (bcrypt should run in pre-save)...');
    await user.save();  // This triggers the pre-save hook

    console.log('User saved successfully. Generating JWT...');
    const payload = { id: user._id.toString(), role: user.role };  // use _id, not id
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing in .env');
    }
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    console.log('Registration success - token generated');
    res.json({ token });
  } catch (err) {
    console.error('REGISTRATION CRASH DETAILS:', {
      message: err.message,
      stack: err.stack,
      name: err.name
    });
    res.status(500).json({
      msg: 'Registration failed on server',
      error: err.message || 'Unknown server error'
    });
  }
});
router.get('/users', auth(['MANAGER']), async (req, res) => {
  try {
    const users = await User.find({}, '_id username role').lean();
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const payload = { id: user.id, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;