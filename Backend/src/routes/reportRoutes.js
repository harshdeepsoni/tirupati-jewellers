const express = require('express');
const router = express.Router();
const { downloadReport } = require('../controllers/reportController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');

router.get('/download/:type', protectAdmin, requireRole('superadmin', 'manager'), downloadReport);

module.exports = router;
