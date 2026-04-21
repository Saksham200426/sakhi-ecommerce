const express = require('express');
const { adminLogin, getDashboardStats, getAllUsers, seedAdmin } = require('../controllers/adminController');
const { adminProtect } = require('../middleware/auth');

const router = express.Router();

router.post('/login', adminLogin);
router.post('/seed', seedAdmin); // Disable in production
router.get('/dashboard', adminProtect, getDashboardStats);
router.get('/users', adminProtect, getAllUsers);

module.exports = router;
