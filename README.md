# 🌸 Sakhi — Premium E-Commerce Platform

> Full-stack e-commerce for garments & handloom products.
> Built with React + Tailwind, Node.js + Express, MongoDB, Razorpay.

---

## 📁 Project Structure

```
sakhi/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Signup / Login / Profile
│   │   ├── productController.js   # Product CRUD
│   │   ├── orderController.js     # Create & manage orders
│   │   ├── paymentController.js   # Razorpay integration
│   │   ├── cartController.js      # Cart management
│   │   └── adminController.js     # Admin dashboard
│   ├── middleware/
│   │   └── auth.js                # JWT protect middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── Admin.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── cartRoutes.js
│   │   └── adminRoutes.js
│   ├── uploads/                   # Product images (auto-created)
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── admin/
    │   │   ├── AdminLogin.jsx
    │   │   ├── AdminDashboard.jsx
    │   │   ├── AdminProducts.jsx
    │   │   ├── AdminAddProduct.jsx
    │   │   ├── AdminEditProduct.jsx
    │   │   ├── AdminOrders.jsx
    │   │   ├── AdminLayout.jsx
    │   │   ├── ProductForm.jsx
    │   │   └── adminApi.js
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── Footer.jsx
    │   │   └── ProductCard.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── CartContext.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── ProductListing.jsx
    │   │   ├── ProductDetail.jsx
    │   │   ├── Cart.jsx
    │   │   ├── Checkout.jsx
    │   │   ├── OrderSuccess.jsx
    │   │   ├── MyOrders.jsx
    │   │   ├── OrderDetail.jsx
    │   │   ├── Login.jsx
    │   │   └── Signup.jsx
    │   ├── utils/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── vite.config.js
```

---

## ⚙️ Prerequisites

Make sure you have these installed:

- **Node.js** v18+ → https://nodejs.org
- **MongoDB** (local) or **MongoDB Atlas** (free cloud)
  - Local: https://www.mongodb.com/try/download/community
  - Atlas: https://cloud.mongodb.com
- **Razorpay Account** (free test account)
  - Sign up at https://razorpay.com
  - Dashboard → Settings → API Keys → Generate Test Key

---

## 🚀 Local Setup (Step by Step)

### Step 1 — Clone / Place Files

```bash
# Place the project files in a folder
cd sakhi
```

### Step 2 — Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Now open `backend/.env` and fill in your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/sakhi
# OR for Atlas: mongodb+srv://username:password@cluster.mongodb.net/sakhi

JWT_SECRET=sakhi_super_secret_jwt_key_2025
JWT_EXPIRE=7d

RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID_HERE
RAZORPAY_KEY_SECRET=YOUR_KEY_SECRET_HERE

ADMIN_JWT_SECRET=sakhi_admin_super_secret_2025

NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

> **Where to find Razorpay keys:**
> Dashboard → Settings → API Keys → Generate Test Key

### Step 3 — Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install
```

### Step 4 — Start MongoDB (if running locally)

```bash
# macOS / Linux
mongod

# Windows (run as Administrator)
net start MongoDB
```

### Step 5 — Start Backend

```bash
cd backend
npm run dev

# You should see:
# ✅ MongoDB Connected: localhost
# 🚀 Sakhi Backend running at http://localhost:5000
```

### Step 6 — Seed Admin Account

Open your browser or use curl/Postman:

```
POST http://localhost:5000/api/admin/seed
```

Or just visit: `http://localhost:5000/api/admin/seed` with a POST request.

This creates:
- **Email:** admin@sakhi.com
- **Password:** Admin@123

### Step 7 — Start Frontend

```bash
cd frontend
npm run dev

# Opens at http://localhost:5173
```

---

## 🌐 Application URLs

| URL | Description |
|-----|-------------|
| `http://localhost:5173` | Customer storefront |
| `http://localhost:5173/login` | Customer login |
| `http://localhost:5173/signup` | Customer signup |
| `http://localhost:5173/admin/login` | Admin login |
| `http://localhost:5173/admin` | Admin dashboard |
| `http://localhost:5173/admin/products` | Product management |
| `http://localhost:5173/admin/orders` | Order management |
| `http://localhost:5000/api/health` | API health check |

---

## 💳 Razorpay Payment Testing

Use these **test cards** (Razorpay test mode):

| Card | Number | CVV | Expiry |
|------|--------|-----|--------|
| Success | 4111 1111 1111 1111 | Any 3 digits | Any future date |
| Failure | 4000 0000 0000 0002 | Any 3 digits | Any future date |

**Test UPI:** `success@razorpay`

**Test Netbanking:** Select any bank → Use test credentials shown on screen

---

## 🔐 Security Notes

### Payment Verification (Critical)
The `orderController.js` re-verifies the Razorpay HMAC signature **before** creating any order. Even if someone bypasses the frontend, the backend will reject the request without a valid signature.

```js
// This happens EVERY time an order is placed:
const body = razorpayOrderId + '|' + razorpay_payment_id
const expectedSignature = crypto
  .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
  .update(body)
  .digest('hex')

if (expectedSignature !== razorpay_signature) {
  return res.status(400).json({ message: 'Payment verification failed' })
}
// Only NOW is the order created in MongoDB
```

### JWT Auth
- Customer token: `sakhi_token` (7d expiry)
- Admin token: `sakhi_admin_token` (1d expiry)
- Separate JWT secrets for customers and admins

---

## 📦 API Reference

### Auth
```
POST /api/auth/signup      - Register user
POST /api/auth/login       - Login user
GET  /api/auth/me          - Get current user (Protected)
PUT  /api/auth/profile     - Update profile (Protected)
```

### Products
```
GET    /api/products                - List products (with filters)
GET    /api/products/:id            - Single product
GET    /api/products/categories     - Category list
POST   /api/products                - Create product (Admin)
PUT    /api/products/:id            - Update product (Admin)
DELETE /api/products/:id            - Delete product (Admin)
```

### Query Params for GET /api/products:
```
?search=saree          - Text search
?category=Sarees       - Filter by category
?minPrice=500          - Min price filter
?maxPrice=5000         - Max price filter
?sort=-price           - Sort (price, -price, -createdAt)
?featured=true         - Only featured
?page=1&limit=12       - Pagination
```

### Cart
```
GET    /api/cart           - Get cart (Protected)
POST   /api/cart           - Add item (Protected)
PUT    /api/cart/:itemId   - Update quantity (Protected)
DELETE /api/cart/:itemId   - Remove item (Protected)
DELETE /api/cart           - Clear cart (Protected)
```

### Payment
```
POST /api/payment/create-order  - Create Razorpay order (Protected)
POST /api/payment/verify        - Verify payment signature (Protected)
```

### Orders
```
POST /api/orders               - Create order after payment (Protected)
GET  /api/orders/my-orders     - Customer's orders (Protected)
GET  /api/orders/:id           - Single order (Protected)
GET  /api/orders/admin/all     - All orders (Admin)
PUT  /api/orders/admin/:id/status - Update status (Admin)
```

### Admin
```
POST /api/admin/login      - Admin login
POST /api/admin/seed       - Seed default admin (Dev only)
GET  /api/admin/dashboard  - Dashboard stats (Admin)
GET  /api/admin/users      - All customers (Admin)
```

---

## 🚀 Deployment Guide

### Option A — Deploy on Render (Free)

**Backend:**
1. Push code to GitHub
2. Go to render.com → New Web Service
3. Connect your repo → Select `/backend` folder
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add all `.env` variables in Render's Environment section
7. Change `FRONTEND_URL` to your frontend URL

**Frontend:**
1. Go to render.com → New Static Site
2. Connect your repo → Select `/frontend` folder
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add env var: `VITE_API_URL=https://your-backend.onrender.com`

### Option B — Deploy on Railway + Vercel

**Backend on Railway:**
```bash
# Install Railway CLI
npm install -g @railway/cli

cd backend
railway login
railway init
railway up
# Set env variables in Railway dashboard
```

**Frontend on Vercel:**
```bash
npm install -g vercel

cd frontend
vercel
# Follow prompts
```

### Production Checklist
- [ ] Change `RAZORPAY_KEY_ID` from `rzp_test_` to `rzp_live_`
- [ ] Set `NODE_ENV=production`
- [ ] Use MongoDB Atlas (not localhost)
- [ ] Set strong `JWT_SECRET` and `ADMIN_JWT_SECRET`
- [ ] Remove `/api/admin/seed` route
- [ ] Enable HTTPS on backend
- [ ] Add rate limiting (`express-rate-limit`)
- [ ] Set up proper CORS origin

---

## 🐛 Troubleshooting

**"MongoDB connection error"**
→ Make sure MongoDB is running: `mongod` (local) or check Atlas connection string

**"Razorpay key invalid"**
→ Check your `.env` — key_id must start with `rzp_test_` for test mode

**"CORS error in browser"**
→ Confirm `FRONTEND_URL` in backend `.env` matches exactly where your frontend runs

**"Cart empty after login"**
→ Normal — cart is fetched from server on login. Works once backend is running.

**Images not showing**
→ Backend must be running at port 5000 for `/uploads/` static files to work

---

## 👤 Default Admin Credentials

After running the seed:
- **Email:** admin@sakhi.com  
- **Password:** Admin@123

**⚠️ Change these immediately in production!**

---

*Built with ❤️ — Sakhi E-Commerce Platform*
