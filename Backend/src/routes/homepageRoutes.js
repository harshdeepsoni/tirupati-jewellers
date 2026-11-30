const express = require('express');
const router = express.Router();
const {
  getHomepageConfig,
  updateHomepageConfig,
} = require('../controllers/homepageController');
const { protectAdmin } = require('../middleware/authMiddleware');

router.get('/', getHomepageConfig);
router.put('/', protectAdmin, updateHomepageConfig);

module.exports = router;
