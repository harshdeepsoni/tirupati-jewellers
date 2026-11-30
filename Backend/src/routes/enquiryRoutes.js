const express = require('express');
const router = express.Router();
const {
  createEnquiry,
  getAllEnquiries,
  updateEnquiryStatus,
} = require('../controllers/enquiryController');
const { protectAdmin } = require('../middleware/authMiddleware');
const { publicFormLimiter } = require('../middleware/securityMiddleware');

router.post('/', publicFormLimiter, createEnquiry);
router.get('/', protectAdmin, getAllEnquiries);
router.put('/:id', protectAdmin, updateEnquiryStatus);

module.exports = router;
