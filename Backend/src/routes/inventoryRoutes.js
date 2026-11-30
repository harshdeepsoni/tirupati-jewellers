const express = require('express');
const router = express.Router();
const { getInventory, updateStock } = require('../controllers/inventoryController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');

router.get('/', protectAdmin, requireRole('superadmin', 'manager'), getInventory);
router.put('/:id', protectAdmin, requireRole('superadmin', 'manager'), updateStock);

module.exports = router;
