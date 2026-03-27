import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';

dotenv.config();
const uri = process.env.MONGO_URI;
if (!uri) {
  console.error('MONGO_URI is required in .env');
  process.exit(1);
}

const sampleProducts = [
  {
    name: 'Temple Gold Necklace Set',
    description: 'Traditional 22K temple necklace set for festive and bridal wear.',
    price: 168000,
    original_price: 185000,
    images: ['/products/gold-necklace-real.jpg'],
    category: 'Necklace',
    metal_type: 'gold',
    occasion: ['Wedding', 'Traditional'],
    weight: '31g',
    purity: '22K',
    in_stock: true,
    stock_count: 7,
    rating: 4.8,
    review_count: 41,
    is_new: true,
    is_featured: true,
  },
  {
    name: 'Classic Silver Chain Necklace',
    description: 'Elegant sterling silver chain necklace for daily and office styling.',
    price: 18900,
    original_price: 21500,
    images: ['/products/silver-collection.jpg'],
    category: 'Necklace',
    metal_type: 'silver',
    occasion: ['Daily Wear', 'Casual'],
    weight: '20g',
    purity: '925 Sterling',
    in_stock: true,
    stock_count: 16,
    rating: 4.5,
    review_count: 53,
    is_featured: false,
  },
  {
    name: 'Bridal Gold Choker Necklace',
    description: 'Premium 22K gold choker necklace for bridal collections.',
    price: 196000,
    original_price: 218000,
    images: ['/products/gold-collection.jpg'],
    category: 'Necklace',
    metal_type: 'gold',
    occasion: ['Bridal', 'Wedding'],
    weight: '36g',
    purity: '22K',
    in_stock: true,
    stock_count: 5,
    rating: 4.9,
    review_count: 28,
    is_new: true,
    is_featured: true,
  },
  {
    name: 'Royal Gold Ring',
    description: 'Classic 22K gold ring with polished royal finish.',
    price: 28900,
    original_price: 32500,
    images: ['/products/gold-ring.jpg'],
    category: 'Rings',
    metal_type: 'gold',
    occasion: ['Engagement', 'Anniversary'],
    weight: '5.5g',
    purity: '22K',
    in_stock: true,
    stock_count: 11,
    rating: 4.7,
    review_count: 33,
    is_featured: true,
  },
  {
    name: 'Sterling Silver Ring',
    description: 'Minimal sterling silver ring for lightweight daily wear.',
    price: 6400,
    original_price: 7600,
    images: ['/products/silver-ring.jpg'],
    category: 'Rings',
    metal_type: 'silver',
    occasion: ['Daily Wear', 'Casual'],
    weight: '4g',
    purity: '925 Sterling',
    in_stock: true,
    stock_count: 20,
    rating: 4.4,
    review_count: 45,
    is_new: true,
  },
  {
    name: 'Floral Gold Couple Ring',
    description: 'Elegant floral-motif gold ring pair for couples.',
    price: 41200,
    images: ['/products/gold-ring-2.jpg'],
    category: 'Rings',
    metal_type: 'gold',
    occasion: ['Wedding', 'Anniversary'],
    weight: '7g',
    purity: '22K',
    in_stock: true,
    stock_count: 8,
    rating: 4.8,
    review_count: 26,
  },
  {
    name: '22K Gold Bangle Pair',
    description: 'Classic 22K gold bangle pair for traditional occasions.',
    price: 118000,
    original_price: 132000,
    images: ['/products/gold-collection.jpg'],
    category: 'Bangles',
    metal_type: 'gold',
    occasion: ['Wedding', 'Festival'],
    weight: '24g',
    purity: '22K',
    in_stock: true,
    stock_count: 9,
    rating: 4.8,
    review_count: 31,
    is_featured: true,
  },
  {
    name: 'Silver Antique Bangles',
    description: 'Antique finish sterling silver bangles with handcrafted detail.',
    price: 9300,
    original_price: 11000,
    images: ['/products/silver-collection.jpg'],
    category: 'Bangles',
    metal_type: 'silver',
    occasion: ['Traditional', 'Daily Wear'],
    weight: '32g',
    purity: '925 Sterling',
    in_stock: true,
    stock_count: 22,
    rating: 4.4,
    review_count: 62,
    is_new: true,
  },
  {
    name: 'Gold Kada Bangle',
    description: 'Bold gold kada-style bangle with premium handcrafted finish.',
    price: 76500,
    images: ['/products/gold-bangle-2.jpg'],
    category: 'Bangles',
    metal_type: 'gold',
    occasion: ['Traditional', 'Daily Wear'],
    weight: '15g',
    purity: '22K',
    in_stock: true,
    stock_count: 10,
    rating: 4.6,
    review_count: 39,
  },
];

async function seed() {
  await mongoose.connect(uri, { dbName: 'Balu_shop' });
  console.log('Connected to MongoDB Atlas');

  await Product.deleteMany({});
  console.log('Cleared existing products');

  const created = await Product.insertMany(sampleProducts);
  console.log(`Inserted ${created.length} products`);

  await mongoose.disconnect();
  console.log('Disconnected');
}

seed().catch((err) => {
  console.error(err);
  mongoose.disconnect();
  process.exit(1);
});
