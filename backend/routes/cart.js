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
    console.error('Cart route error:', err);
    if (!res.headersSent) res.status(500).json({ message: 'Cart operation failed' });
  }
};

router.get('/:userId', requireUser, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId).populate('cart.product');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user.cart);
}));

router.post('/:userId', requireUser, asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  if (!productId || !mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  const product = await Product.findById(productId).lean();
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const user = await User.findById(req.params.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const item = user.cart.find((c) => c.product?.toString() === productId);
  if (item) {
    item.quantity += Number(quantity);
  } else {
    user.cart.push({ product: productId, quantity: Number(quantity) });
  }
  await user.save();

  const updated = await user.populate('cart.product');
  res.json(updated.cart);
}));

router.put('/:userId', requireUser, asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  if (!productId || !mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  if (!quantity || Number(quantity) < 1) {
    return res.status(400).json({ message: 'Quantity must be at least 1' });
  }

  const user = await User.findById(req.params.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.cart = user.cart.map((item) =>
    item.product.toString() === productId ? { ...item.toObject(), quantity: Number(quantity) } : item
  );
  await user.save();
  const updated = await user.populate('cart.product');
  res.json(updated.cart);
}));

router.delete('/:userId/:productId', requireUser, asyncHandler(async (req, res) => {
  const { userId, productId } = req.params;
  if (!productId || !mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.cart = user.cart.filter((item) => item.product.toString() !== productId);
  await user.save();
  const updated = await user.populate('cart.product');
  res.json(updated.cart);
}));

export default router;
