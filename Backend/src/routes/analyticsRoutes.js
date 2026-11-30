const express = require('express');
const router = express.Router();
const {
  trackEvent,
  trackSearch,
  getDashboardAnalytics,
  getSearchAnalytics,
} = require('../controllers/analyticsController');
const { protectAdmin } = require('../middleware/authMiddleware');

// Public tracking
router.post('/track', trackEvent);
router.post('/search-log', trackSearch);

// Admin Analytics
router.get('/dashboard', protectAdmin, getDashboardAnalytics);
router.get('/search', protectAdmin, getSearchAnalytics);

module.exports = router;
