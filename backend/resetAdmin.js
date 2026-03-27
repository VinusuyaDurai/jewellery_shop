import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

dotenv.config();

const uri = process.env.MONGO_URI;
if (!uri) {
  console.error('MONGO_URI is required in backend/.env');
  process.exit(1);
}

const NEW_ADMIN_EMAIL = (process.env.NEW_ADMIN_EMAIL || 'admin@gmail.com').trim().toLowerCase();
const NEW_ADMIN_PASSWORD = String(process.env.NEW_ADMIN_PASSWORD || 'admin123');
const NEW_ADMIN_NAME = String(process.env.NEW_ADMIN_NAME || 'Admin User').trim();

if (!NEW_ADMIN_EMAIL || !NEW_ADMIN_PASSWORD) {
  console.error('NEW_ADMIN_EMAIL and NEW_ADMIN_PASSWORD are required');
  process.exit(1);
}

if (NEW_ADMIN_PASSWORD.length < 6) {
  console.error('NEW_ADMIN_PASSWORD must be at least 6 characters');
  process.exit(1);
}

async function resetAdmin() {
  await mongoose.connect(uri, { dbName: 'Balu_shop' });
  console.log('Connected to MongoDB Atlas');

  const passwordHash = await bcrypt.hash(NEW_ADMIN_PASSWORD, 10);

  const adminUser = await User.findOneAndUpdate(
    { email: NEW_ADMIN_EMAIL },
    {
      $set: {
        name: NEW_ADMIN_NAME,
        email: NEW_ADMIN_EMAIL,
        role: 'admin',
        passwordHash,
        resetCodeHash: '',
        resetCodeExpiresAt: null,
      },
      $setOnInsert: {
        wishlist: [],
        cart: [],
      },
    },
    { upsert: true, new: true }
  );

  const disableResult = await User.updateMany(
    { role: 'admin', email: { $ne: NEW_ADMIN_EMAIL } },
    { $set: { role: 'customer' } }
  );

  console.log('Active admin email:', adminUser.email);
  console.log('Other admin accounts disabled:', disableResult.modifiedCount);

  await mongoose.disconnect();
  console.log('Disconnected');
}

resetAdmin().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
