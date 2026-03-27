import express from 'express';
import Product from '../models/Product.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

function productResponse(productDoc) {
  const product = productDoc.toObject ? productDoc.toObject() : productDoc;
  return {
    ...product,
    id: product._id.toString(),
    _id: product._id.toString(),
  };
}

router.get('/', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 }).lean();
  res.json(products.map((item) => ({ ...item, id: item._id.toString(), _id: item._id.toString() })));
});

router.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) return res.status(404).json({ message: 'Product not found' });
  return res.json({ ...product, id: product._id.toString(), _id: product._id.toString() });
});

router.post('/', requireAdmin, async (req, res) => {
  const payload = req.body || {};
  if (!payload.name || Number(payload.price) <= 0) {
    return res.status(400).json({ message: 'Name and valid price are required' });
  }

  const created = await Product.create({
    name: String(payload.name).trim(),
    description: String(payload.description || '').trim(),
    price: Number(payload.price),
    original_price: payload.original_price ? Number(payload.original_price) : undefined,
    images: Array.isArray(payload.images) ? payload.images.filter(Boolean) : [],
    category: String(payload.category || '').trim(),
    metal_type: payload.metal_type || 'gold',
    occasion: Array.isArray(payload.occasion) ? payload.occasion : [],
    weight: String(payload.weight || '').trim(),
    purity: String(payload.purity || '').trim(),
    in_stock: payload.in_stock !== false,
    stock_count: Number(payload.stock_count || 0),
    rating: Number(payload.rating || 0),
    review_count: Number(payload.review_count || 0),
    is_new: Boolean(payload.is_new),
    is_featured: Boolean(payload.is_featured),
  });

  return res.status(201).json(productResponse(created));
});

router.put('/:id', requireAdmin, async (req, res) => {
  const payload = req.body || {};
  const updated = await Product.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        ...(payload.name !== undefined ? { name: String(payload.name).trim() } : {}),
        ...(payload.description !== undefined ? { description: String(payload.description || '').trim() } : {}),
        ...(payload.price !== undefined ? { price: Number(payload.price) } : {}),
        ...(payload.original_price !== undefined
          ? { original_price: payload.original_price ? Number(payload.original_price) : undefined }
          : {}),
        ...(payload.images !== undefined ? { images: Array.isArray(payload.images) ? payload.images.filter(Boolean) : [] } : {}),
        ...(payload.category !== undefined ? { category: String(payload.category || '').trim() } : {}),
        ...(payload.metal_type !== undefined ? { metal_type: payload.metal_type } : {}),
        ...(payload.occasion !== undefined ? { occasion: Array.isArray(payload.occasion) ? payload.occasion : [] } : {}),
        ...(payload.weight !== undefined ? { weight: String(payload.weight || '').trim() } : {}),
        ...(payload.purity !== undefined ? { purity: String(payload.purity || '').trim() } : {}),
        ...(payload.in_stock !== undefined ? { in_stock: Boolean(payload.in_stock) } : {}),
        ...(payload.stock_count !== undefined ? { stock_count: Number(payload.stock_count) } : {}),
        ...(payload.is_new !== undefined ? { is_new: Boolean(payload.is_new) } : {}),
        ...(payload.is_featured !== undefined ? { is_featured: Boolean(payload.is_featured) } : {}),
      },
    },
    { new: true, runValidators: true }
  );

  if (!updated) return res.status(404).json({ message: 'Product not found' });
  return res.json(productResponse(updated));
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Product not found' });
  return res.json({ success: true });
});

router.post('/seed', requireAdmin, async (req, res) => {
  const items = req.body.products;
  if (!items || !Array.isArray(items)) return res.status(400).json({ message: 'products must be array' });
  await Product.deleteMany({});
  const docs = await Product.insertMany(items);
  res.json({ inserted: docs.length, docs: docs.map(productResponse) });
});

export default router;
