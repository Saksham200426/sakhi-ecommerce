const Product = require('../models/Product');

// ─────────────────────────────────────────────────────
// @desc    Get all products (with filters, search, pagination)
// @route   GET /api/products
// @access  Public
// ─────────────────────────────────────────────────────
const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort = '-createdAt',
      page = 1,
      limit = 12,
      featured,
    } = req.query;

    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (category) query.category = category;

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (featured === 'true') query.isFeatured = true;

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(query).sort(sort).skip(skip).limit(Number(limit)),
      Product.countDocuments(query),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (error) {
    console.error('getProducts error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─────────────────────────────────────────────────────
// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
// ─────────────────────────────────────────────────────
const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─────────────────────────────────────────────────────
// @desc    Create product (Admin)
// @route   POST /api/products
// @access  Admin
// ─────────────────────────────────────────────────────
const createProduct = async (req, res) => {
  try {
    const productData = { ...req.body };

    // Handle uploaded images from multer
    if (req.files && req.files.length > 0) {
      productData.images = req.files.map((file) => ({
        url: `/uploads/${file.filename}`,
        alt: productData.name || 'Product image',
      }));
    }

    // If no images uploaded, use placeholder
    if (!productData.images || productData.images.length === 0) {
      productData.images = [
        {
          url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
          alt: productData.name || 'Product image',
        },
      ];
    }

    // Parse JSON arrays sent as strings from FormData
    if (typeof productData.sizes === 'string') {
      try { productData.sizes = JSON.parse(productData.sizes); } catch { productData.sizes = []; }
    }
    if (typeof productData.colors === 'string') {
      try { productData.colors = JSON.parse(productData.colors); } catch { productData.colors = []; }
    }
    if (typeof productData.tags === 'string') {
      try { productData.tags = JSON.parse(productData.tags); } catch { productData.tags = []; }
    }

    // Convert booleans (FormData sends strings)
    if (productData.isFeatured === 'true') productData.isFeatured = true;
    if (productData.isFeatured === 'false') productData.isFeatured = false;
    if (productData.isActive === 'true') productData.isActive = true;
    if (productData.isActive === 'false') productData.isActive = false;

    // Remove empty originalPrice
    if (productData.originalPrice === '' || productData.originalPrice === '0') {
      delete productData.originalPrice;
    }

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully!',
      product,
    });
  } catch (error) {
    console.error('createProduct error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error.' });
  }
};

// ─────────────────────────────────────────────────────
// @desc    Update product (Admin)
// @route   PUT /api/products/:id
// @access  Admin
// ─────────────────────────────────────────────────────
const updateProduct = async (req, res) => {
  try {
    const productData = { ...req.body };

    if (req.files && req.files.length > 0) {
      productData.images = req.files.map((file) => ({
        url: `/uploads/${file.filename}`,
        alt: productData.name || 'Product image',
      }));
    }

    if (typeof productData.sizes === 'string') {
      try { productData.sizes = JSON.parse(productData.sizes); } catch { productData.sizes = []; }
    }
    if (typeof productData.colors === 'string') {
      try { productData.colors = JSON.parse(productData.colors); } catch { productData.colors = []; }
    }
    if (typeof productData.tags === 'string') {
      try { productData.tags = JSON.parse(productData.tags); } catch { productData.tags = []; }
    }

    if (productData.isFeatured === 'true') productData.isFeatured = true;
    if (productData.isFeatured === 'false') productData.isFeatured = false;
    if (productData.isActive === 'true') productData.isActive = true;
    if (productData.isActive === 'false') productData.isActive = false;

    if (productData.originalPrice === '' || productData.originalPrice === '0') {
      delete productData.originalPrice;
    }

    const product = await Product.findByIdAndUpdate(req.params.id, productData, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, message: 'Product updated successfully!', product });
  } catch (error) {
    console.error('updateProduct error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error.' });
  }
};

// ─────────────────────────────────────────────────────
// @desc    Soft-delete product (Admin)
// @route   DELETE /api/products/:id
// @access  Admin
// ─────────────────────────────────────────────────────
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ─────────────────────────────────────────────────────
// @desc    Get distinct categories with product counts
// @route   GET /api/products/categories
// @access  Public
// ─────────────────────────────────────────────────────
const getCategories = async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
};