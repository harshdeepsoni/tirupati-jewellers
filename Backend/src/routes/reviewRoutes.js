const express = require('express');
const router = express.Router();
const {
  getPublicReviews,
  getAllReviewsAdmin,
  createReview,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController');
const { protectAdmin } = require('../middleware/authMiddleware');

router.get('/', getPublicReviews);
router.get('/admin', protectAdmin, getAllReviewsAdmin);
router.post('/', protectAdmin, createReview);
router.put('/:id', protectAdmin, updateReview);
router.delete('/:id', protectAdmin, deleteReview);

module.exports = router;
