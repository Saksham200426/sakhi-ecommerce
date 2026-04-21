const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} = require('../controllers/productController');
const { adminProtect } = require('../middleware/auth');

const router = express.Router();

// ── Multer config for image uploads ──────────────────
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file
});

// ── Public routes ────────────────────────────────────
router.get('/categories', getCategories);   // MUST be before /:id
router.get('/', getProducts);
router.get('/:id', getProduct);

// ── Admin routes ─────────────────────────────────────
// These match how the frontend calls:
//   AdminAPI.post('/products', formData)      → POST /api/products
//   AdminAPI.put('/products/:id', formData)   → PUT  /api/products/:id
//   AdminAPI.delete('/products/:id')          → DELETE /api/products/:id
router.post('/', adminProtect, upload.array('images', 5), createProduct);
router.put('/:id', adminProtect, upload.array('images', 5), updateProduct);
router.delete('/:id', adminProtect, deleteProduct);

module.exports = router;