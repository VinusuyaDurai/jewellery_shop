import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  original_price: Number,
  images: { type: [String], default: [] },
  category: String,
  metal_type: { type: String, enum: ['gold','diamond','silver','platinum','rose-gold'] },
  occasion: { type: [String], default: [] },
  weight: String,
  purity: String,
  in_stock: { type: Boolean, default: true },
  stock_count: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  review_count: { type: Number, default: 0 },
  is_new: { type: Boolean, default: false },
  is_featured: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model('Product', productSchema);
