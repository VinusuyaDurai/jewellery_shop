import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';
import { requireUser } from '../middleware/auth.js';

const router = express.Router();

const asyncHandler = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    console.error('Wishlist route error:', err);
    if (!res.headersSent) res.status(500).json({ message: 'Wishlist operation failed' });
  }
};

router.get('/:userId', requireUser, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId).populate('wishlist');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user.wishlist);
}));

router.post('/:userId', requireUser, asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!productId) return res.status(400).json({ message: 'productId required' });
  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  const product = await Product.findById(productId).lean();
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const user = await User.findById(req.params.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (!user.wishlist.includes(productId)) {
    user.wishlist.push(productId);
    await user.save();
  }

  res.json(user.wishlist);
}));

router.delete('/:userId/:productId', requireUser, asyncHandler(async (req, res) => {
  const { userId, productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
  await user.save();
  res.json(user.wishlist);
}));

export default router;
