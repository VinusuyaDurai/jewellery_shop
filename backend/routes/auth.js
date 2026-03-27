import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';

const router = express.Router();

function getJwtSecret() {
  return process.env.JWT_SECRET || 'change-this-in-production';
}

function signToken(user) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
      role: user.role || 'customer',
      name: user.name || '',
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

function getAdminSignupKey() {
  return process.env.ADMIN_SIGNUP_KEY || '';
}

function userResponse(user) {
  return {
    _id: user._id.toString(),
    name: user.name || '',
    email: user.email,
    role: user.role || 'customer',
  };
}

function hashResetCode(code) {
  return crypto.createHash('sha256').update(String(code)).digest('hex');
}

function buildResetCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function readToken(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice('Bearer '.length).trim();
}

router.get('/me', async (req, res) => {
  const token = readToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized: missing bearer token' });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.userId);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized: user no longer exists' });
    }
    return res.json({ user: userResponse(user) });
  } catch {
    return res.status(401).json({ message: 'Unauthorized: invalid token' });
  }
});

router.post('/signup', async (req, res) => {
  const { name = '', email = '', password = '' } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  if (!normalizedEmail || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'customer',
    wishlist: [],
    cart: [],
  });

  const token = signToken(user);
  return res.status(201).json({ token, user: userResponse(user) });
});

router.post('/login', async (req, res) => {
  const { email = '', password = '' } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !user.passwordHash) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  if (user.role === 'admin') {
    return res.status(403).json({ message: 'Use admin login for this account' });
  }

  const validPassword = await bcrypt.compare(String(password), user.passwordHash);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = signToken(user);
  return res.json({ token, user: userResponse(user) });
});

router.post('/admin/login', async (req, res) => {
  const { email = '', password = '' } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !user.passwordHash) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }

  if (user.role !== 'admin') {
    return res.status(403).json({ message: 'Account is not an admin account' });
  }

  const validPassword = await bcrypt.compare(String(password), user.passwordHash);
  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }

  const token = signToken(user);
  return res.json({ token, user: userResponse(user) });
});

router.post('/admin/signup', async (req, res) => {
  const { name = '', email = '', password = '', adminKey = '' } = req.body;
  const normalizedEmail = String(email).trim().toLowerCase();
  const requiredAdminKey = getAdminSignupKey();

  if (!requiredAdminKey) {
    return res.status(500).json({ message: 'Admin signup is not configured' });
  }
  if (String(adminKey).trim() !== requiredAdminKey) {
    return res.status(403).json({ message: 'Invalid admin signup key' });
  }
  if (!normalizedEmail || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'admin',
    wishlist: [],
    cart: [],
  });

  const token = signToken(user);
  return res.status(201).json({ token, user: userResponse(user) });
});

router.post('/forgot-password', async (req, res) => {
  const { email = '', role = 'user' } = req.body || {};
  const normalizedEmail = String(email).trim().toLowerCase();
  const targetRole = role === 'admin' ? 'admin' : 'customer';

  if (!normalizedEmail) {
    return res.status(400).json({ message: 'Email is required' });
  }

  const user = await User.findOne({ email: normalizedEmail, role: targetRole });
  const genericMessage = 'If this account exists, a reset code has been generated';
  if (!user) return res.json({ message: genericMessage });

  const resetCode = buildResetCode();
  user.resetCodeHash = hashResetCode(resetCode);
  user.resetCodeExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const response = { message: genericMessage };
  if (process.env.NODE_ENV !== 'production') {
    return res.json({ ...response, resetCode });
  }
  return res.json(response);
});

router.post('/reset-password', async (req, res) => {
  const { email = '', role = 'user', resetCode = '', newPassword = '' } = req.body || {};
  const normalizedEmail = String(email).trim().toLowerCase();
  const targetRole = role === 'admin' ? 'admin' : 'customer';

  if (!normalizedEmail || !resetCode || !newPassword) {
    return res.status(400).json({ message: 'Email, reset code and new password are required' });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const user = await User.findOne({ email: normalizedEmail, role: targetRole });
  if (!user || !user.resetCodeHash || !user.resetCodeExpiresAt) {
    return res.status(400).json({ message: 'Invalid or expired reset code' });
  }
  if (user.resetCodeExpiresAt.getTime() < Date.now()) {
    user.resetCodeHash = '';
    user.resetCodeExpiresAt = null;
    await user.save();
    return res.status(400).json({ message: 'Reset code expired. Request a new code.' });
  }
  if (user.resetCodeHash !== hashResetCode(resetCode)) {
    return res.status(400).json({ message: 'Invalid or expired reset code' });
  }

  user.passwordHash = await bcrypt.hash(String(newPassword), 10);
  user.resetCodeHash = '';
  user.resetCodeExpiresAt = null;
  await user.save();
  return res.json({ message: 'Password reset successful. Please login with your new password.' });
});

export default router;
