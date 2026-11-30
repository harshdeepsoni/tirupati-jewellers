const express = require('express');
const router = express.Router();
const {
  getActiveTheme,
  updateTheme,
  getThemeVersions,
  rollbackTheme,
} = require('../controllers/themeController');
const { protectAdmin } = require('../middleware/authMiddleware');

router.get('/', getActiveTheme);
router.put('/', protectAdmin, updateTheme);
router.get('/versions', protectAdmin, getThemeVersions);
router.post('/rollback/:version', protectAdmin, rollbackTheme);

module.exports = router;
