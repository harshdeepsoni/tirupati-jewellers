const Review = require('../models/Review');
const { logActivity } = require('../utils/activityLogger');

const DEFAULT_REVIEWS = [
  {
    customerName: 'Ananya Rathore',
    location: 'Jaipur, Rajasthan',
    rating: 5,
    jewelleryPurchased: 'Imperial Rajwada Bridal Choker',
    comment:
      'We ordered our daughter’s bridal set from Tirupati Jewellers. The 22K hallmark purity and intricate kundan setting exceeded our expectations. Truly royal craft!',
    isVerifiedPurchase: true,
    isPublished: true,
    order: 1,
  },
  {
    customerName: 'Vikramaditya Rao',
    location: 'Alwar, Rajasthan',
    rating: 5,
    jewelleryPurchased: 'Solid Gold Kada & Antique Ring',
    comment:
      'Our family has trusted Tirupati Jewellers in Behror for over 15 years. Honest pricing, transparent weight, and flawless finish every time.',
    isVerifiedPurchase: true,
    isPublished: true,
    order: 2,
  },
  {
    customerName: 'Meenakshi Sharma',
    location: 'Gurugram, Haryana',
    rating: 5,
    jewelleryPurchased: '925 Sterling Silver Royal Hasli & Payal',
    comment:
      'Received my silver parcel in beautiful luxury packaging with 100% insured delivery. The filigree work on the hasli is breathtaking.',
    isVerifiedPurchase: true,
    isPublished: true,
    order: 3,
  },
];

// @desc    Get published reviews (Public website)
// @route   GET /api/reviews
// @access  Public
const getPublicReviews = async (req, res) => {
  try {
    let reviews = await Review.find({ isPublished: true }).sort({ order: 1, createdAt: -1 });

    if (!reviews || reviews.length === 0) {
      await Review.insertMany(DEFAULT_REVIEWS);
      reviews = await Review.find({ isPublished: true }).sort({ order: 1 });
    }

    res.json({
      success: true,
      reviews,
    });
  } catch (error) {
    res.json({
      success: true,
      reviews: DEFAULT_REVIEWS,
      isFallback: true,
    });
  }
};

// @desc    Get all reviews including drafts (Admin)
// @route   GET /api/reviews/admin
// @access  Protected (Admin)
const getAllReviewsAdmin = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create review (Admin)
// @route   POST /api/reviews
// @access  Protected (Admin)
const createReview = async (req, res) => {
  try {
    const { customerName, location, rating, comment, jewelleryPurchased, isVerifiedPurchase, isPublished } = req.body;

    if (!customerName || !comment) {
      return res.status(400).json({ success: false, message: 'Customer name and review comment are required' });
    }

    const review = await Review.create({
      customerName: customerName.trim(),
      location: location || 'Rajasthan',
      rating: parseInt(rating) || 5,
      comment: comment.trim(),
      jewelleryPurchased: jewelleryPurchased || 'Gold Jewellery',
      isVerifiedPurchase: isVerifiedPurchase !== undefined ? isVerifiedPurchase : true,
      isPublished: isPublished !== undefined ? isPublished : true,
    });

    await logActivity(req, 'REVIEW_CREATE', review.customerName, { rating: review.rating });

    res.status(201).json({
      success: true,
      message: 'Verified review added to website.',
      review,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle review published status or delete
// @route   PUT /api/reviews/:id
// @access  Protected (Admin)
const updateReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    res.json({ success: true, message: 'Review updated.', review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    await logActivity(req, 'REVIEW_DELETE', review.customerName);
    res.json({ success: true, message: 'Review deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPublicReviews,
  getAllReviewsAdmin,
  createReview,
  updateReview,
  deleteReview,
  DEFAULT_REVIEWS,
};
