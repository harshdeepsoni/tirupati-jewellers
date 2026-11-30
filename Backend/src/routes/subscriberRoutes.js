const express = require('express');
const router = express.Router();
const {
  subscribeNewsletter,
  getAllSubscribers,
  deleteSubscriber,
} = require('../controllers/subscriberController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');
const { publicFormLimiter } = require('../middleware/securityMiddleware');

// Public Subscription (Spam protected by publicFormLimiter)
router.post('/subscribe', publicFormLimiter, subscribeNewsletter);

// Admin Management
router.get('/', protectAdmin, requireRole('superadmin', 'manager'), getAllSubscribers);
router.delete('/:id', protectAdmin, requireRole('superadmin', 'manager'), deleteSubscriber);

module.exports = router;
