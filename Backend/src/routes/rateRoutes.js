const express = require('express');
const router = express.Router();
const {
  getRates,
  updateRates,
  calculatePrice,
} = require('../controllers/rateController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');

router.get('/', getRates);
router.put('/', protectAdmin, requireRole('superadmin', 'manager'), updateRates);
router.post('/calculate', calculatePrice);

module.exports = router;
