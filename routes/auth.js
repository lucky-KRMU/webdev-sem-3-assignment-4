const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { readCollection, writeCollection, generateId } = require('../utils/store');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const appEvents = require('../events/appEvents');

const router = express.Router();

router.post('/signup', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    const users = readCollection('users');
    const existing = users.find((u) => u.email === email || u.username === username);
    if (existing) {
      return res.status(409).json({ message: 'User with this email or username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: generateId(),
      username,
      email,
      password: hashedPassword,
      role: role === 'admin' ? 'admin' : 'user',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeCollection('users', users);

    appEvents.emit('user:registered', {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
    });

    return res.status(201).json({
      message: 'User registered',
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const users = readCollection('users');
    const user = users.find((u) => u.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const payload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    });

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 3600 * 1000,
    });

    appEvents.emit('user:loggedIn', { id: user.id, username: user.username });

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: payload,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/profile', authenticateToken, (req, res) => {
  return res.status(200).json({ user: req.user });
});

router.get('/admin', authenticateToken, authorizeRole('admin'), (req, res) => {
  return res.status(200).json({
    message: 'Welcome to the admin panel',
    user: req.user,
  });
});

module.exports = router;
