# Ballu Jewellery

Full-stack e-commerce jewellery website with:
- User signup
- User login
- Admin signup (with admin key)
- Admin login
- COD checkout and order history
- Appointment booking (store visit + video call)
- JWT-based protected APIs for cart and wishlist

## Tech Stack
- Frontend: React + TypeScript + Vite + Tailwind
- Backend: Node.js + Express + MongoDB + JWT

## Project Structure
- `src/` - frontend app
- `backend/` - API server and database models

## Setup

### 1) Install dependencies
From project root:

```bash
npm install
cd backend
npm install
```

### 2) Configure environment
Create `backend/.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_strong_secret
ADMIN_SIGNUP_KEY=your_secret_admin_signup_key
FRONTEND_ORIGIN=http://localhost:5173,http://localhost:8080
PORT=4000
```

Create root `.env` (frontend):

```env
VITE_API_URL=http://localhost:4000
```

### 3) Seed users (optional but recommended)
From `backend/`:

```bash
npm run seed:users
```

Seeded accounts:
- Admin: `admin@balu.local` / `admin1234`
- User: `demo@balu.local` / `demo1234`

## Run the app
From project root:

```bash
npm run dev:all
```

This starts:
- Frontend on `http://localhost:5173`
- Backend on `http://localhost:4000`

## Auth Features Included

### User Signup
- Endpoint: `POST /api/auth/signup`
- Creates customer account and returns `{ token, user }`

### User Login
- Endpoint: `POST /api/auth/login`
- Allows only non-admin users

### Admin Login
- Endpoint: `POST /api/auth/admin/login`
- Allows only admin users

### Admin Signup
- Endpoint: `POST /api/auth/admin/signup`
- Requires valid `ADMIN_SIGNUP_KEY`
- Creates admin account and returns `{ token, user }`

### Session Restore
- Endpoint: `GET /api/auth/me`
- Frontend validates stored JWT on app load and restores the logged-in user

## Commerce Features

### Product Management
- Public products endpoint: `GET /api/products`
- Admin endpoints:
  - `POST /api/products`
  - `PUT /api/products/:id`
  - `DELETE /api/products/:id`

### COD Orders
- Place order from cart: `POST /api/orders/checkout`
- User orders: `GET /api/orders/my`
- User cancel order: `PUT /api/orders/:id/cancel`
- Admin orders: `GET /api/orders/admin`
- Admin update status: `PUT /api/orders/:id/status`

### Appointments
- Book appointment: `POST /api/appointments`
- User appointments: `GET /api/appointments/my`
- Admin appointments: `GET /api/appointments/admin`
- Admin status/video link update: `PUT /api/appointments/:id/status`

## Protected APIs
- Cart routes: `/api/cart/:userId` require bearer token
- Wishlist routes: `/api/wishlist/:userId` require bearer token
- Users can only access their own data unless role is `admin`

## Useful Scripts
Root:
- `npm run dev` - frontend only
- `npm run dev:backend` - backend only
- `npm run dev:all` - frontend + backend together
- `npm run build` - production frontend build

Backend (`backend/`):
- `npm run dev` - backend in watch mode
- `npm run seed` - product seed
- `npm run seed:users` - auth user seed
