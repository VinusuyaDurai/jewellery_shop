import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ProductsRouter from './routes/products.js';
import WishlistRouter from './routes/wishlist.js';
import CartRouter from './routes/cart.js';
import AuthRouter from './routes/auth.js';
import AppointmentsRouter from './routes/appointments.js';
import OrdersRouter from './routes/orders.js';

dotenv.config();
const app = express();
const port = process.env.PORT || 4000;

const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:8080,http://localhost:5173').split(',').map(o => o.trim());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

// CSRF protection: reject state-changing requests from unexpected origins
app.use((req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin || req.headers.referer || '';
  if (!allowedOrigins.some((o) => origin.startsWith(o))) {
    return res.status(403).json({ message: 'Forbidden: invalid origin' });
  }
  next();
});

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is required');
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI, { dbName: 'Balu_shop' })
  .then(() => console.log('MongoDB Atlas connected'))
  .catch((err) => {
    console.error('MongoDB connection failed:', err);
    process.exit(1);
  });

app.use('/api/products', ProductsRouter);
app.use('/api/wishlist', WishlistRouter);
app.use('/api/cart', CartRouter);
app.use('/api/auth', AuthRouter);
app.use('/api/appointments', AppointmentsRouter);
app.use('/api/orders', OrdersRouter);

app.listen(port, () => {
  console.log(`Backend is running on http://localhost:${port}`);
});
