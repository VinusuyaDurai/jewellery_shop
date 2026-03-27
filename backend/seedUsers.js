import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

dotenv.config();
const uri = process.env.MONGO_URI;
if (!uri) {
  console.error('MONGO_URI is required in .env');
  process.exit(1);
}

const seedUsers = [
  { name: 'Demo User', email: 'demo@balu.local', password: 'demo1234', role: 'customer', wishlist: [], cart: [] },
  { name: 'Admin User', email: 'admin@gmail.com', password: 'admin123', role: 'admin', wishlist: [], cart: [] },
];

async function seed() {
  await mongoose.connect(uri, { dbName: 'Balu_shop' });
  console.log('Connected to MongoDB Atlas');

  for (const u of seedUsers) {
    const normalizedEmail = u.email.toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      if (existing.role !== u.role || !existing.passwordHash) {
        existing.role = u.role;
        existing.passwordHash = await bcrypt.hash(u.password, 10);
        await existing.save();
        console.log('Updated existing user:', normalizedEmail);
      } else {
        console.log('User exists, skipping:', normalizedEmail);
      }
      continue;
    }
    const created = await User.create({
      name: u.name,
      email: normalizedEmail,
      role: u.role,
      passwordHash: await bcrypt.hash(u.password, 10),
      wishlist: u.wishlist,
      cart: u.cart,
    });
    console.log('Created user:', created.email, created._id);
  }

  const users = await User.find({ email: { $in: seedUsers.map((u) => u.email.toLowerCase()) } });
  console.log('Seeded users:', users.map((u) => ({ email: u.email, id: u._id, role: u.role })));

  await mongoose.disconnect();
  console.log('Disconnected');
}

seed().catch((err) => {
  console.error(err);
  mongoose.disconnect();
  process.exit(1);
});
