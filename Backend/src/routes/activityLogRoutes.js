const express = require('express');
const router = express.Router();
const { getActivityLogs } = require('../controllers/activityLogController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');

router.get('/', protectAdmin, requireRole('superadmin'), getActivityLogs);

module.exports = router;
