import express from 'express';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { requireAdmin, requireUser } from '../middleware/auth.js';

const router = express.Router();

const asyncHandler = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    console.error('Orders route error:', err);
    if (!res.headersSent) res.status(500).json({ message: 'Order operation failed' });
  }
};

function orderResponse(doc) {
  const item = doc.toObject ? doc.toObject() : doc;
  return {
    ...item,
    id: item._id.toString(),
    _id: item._id.toString(),
    user: item.user && item.user._id
      ? { _id: item.user._id.toString(), name: item.user.name || '', email: item.user.email || '' }
      : item.user?.toString?.() || item.user,
  };
}

router.post('/checkout', requireUser, asyncHandler(async (req, res) => {
  const { fullName = '', phone = '', addressLine = '', city = '', pincode = '', notes = '', items: payloadItems = [] } = req.body || {};
  if (!fullName || !phone || !addressLine || !city || !pincode) {
    return res.status(400).json({ message: 'Delivery details are required' });
  }

  const user = await User.findById(req.authUser.userId).populate('cart.product');
  if (!user) return res.status(404).json({ message: 'User not found' });
  let items = [];
  if (Array.isArray(payloadItems) && payloadItems.length > 0) {
    items = payloadItems
      .map((item) => ({
        product: item.productId || undefined,
        name: String(item.name || '').trim(),
        price: Number(item.price || 0),
        image: String(item.image || '').trim(),
        quantity: Number(item.quantity || 1),
      }))
      .filter((item) => item.name && item.price > 0 && item.quantity > 0);
  } else {
    if (!user.cart.length) return res.status(400).json({ message: 'Cart is empty' });
    items = user.cart
      .filter((cartItem) => cartItem.product)
      .map((cartItem) => ({
        product: cartItem.product._id,
        name: cartItem.product.name,
        price: Number(cartItem.product.price || 0),
        image: cartItem.product.images?.[0] || '',
        quantity: Number(cartItem.quantity || 1),
      }));
  }

  if (!items.length) return res.status(400).json({ message: 'Cart items are invalid' });

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal >= 50000 ? 0 : 500;
  const total = subtotal + shipping;

  const order = await Order.create({
    user: user._id,
    items,
    subtotal,
    shipping,
    total,
    paymentMethod: 'COD',
    status: 'pending',
    delivery: {
      fullName: String(fullName).trim(),
      phone: String(phone).trim(),
      addressLine: String(addressLine).trim(),
      city: String(city).trim(),
      pincode: String(pincode).trim(),
      notes: String(notes || '').trim(),
    },
  });

  user.cart = [];
  await user.save();

  return res.status(201).json(orderResponse(order));
}));

router.get('/my', requireUser, asyncHandler(async (req, res) => {
  const docs = await Order.find({ user: req.authUser.userId }).sort({ createdAt: -1 }).lean();
  return res.json(docs.map((item) => ({ ...item, id: item._id.toString(), _id: item._id.toString() })));
}));

router.put('/:id/cancel', requireUser, asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.user.toString() !== req.authUser.userId) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  if (!['pending', 'confirmed'].includes(order.status)) {
    return res.status(400).json({ message: 'Order cannot be cancelled now' });
  }
  order.status = 'cancelled';
  await order.save();
  return res.json(orderResponse(order));
}));

router.get('/admin', requireAdmin, asyncHandler(async (req, res) => {
  const docs = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  return res.json(docs.map(orderResponse));
}));

router.put('/:id/status', requireAdmin, asyncHandler(async (req, res) => {
  const { status = '' } = req.body;
  if (!['pending', 'confirmed', 'processing', 'out-for-delivery', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const updated = await Order.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true }).populate('user', 'name email');
  if (!updated) return res.status(404).json({ message: 'Order not found' });
  return res.json(orderResponse(updated));
}));

export default router;
