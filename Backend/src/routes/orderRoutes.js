const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  trackOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
} = require('../controllers/orderController');
const { protectAdmin, protectUser, optionalAuth } = require('../middleware/authMiddleware');
const { publicFormLimiter } = require('../middleware/securityMiddleware');

// Public & Logged-in order placement
router.post('/', publicFormLimiter, optionalAuth, createOrder);

// Customer personal orders list
router.get('/my-orders', protectUser, getMyOrders);

// Tracking
router.get('/track/:query', publicFormLimiter, trackOrder);
router.post('/track', publicFormLimiter, trackOrder);

// Admin Order Management
router.get('/stats/summary', protectAdmin, getOrderStats);
router.get('/', protectAdmin, getAllOrders);
router.put('/:id/status', protectAdmin, updateOrderStatus);

module.exports = router;
