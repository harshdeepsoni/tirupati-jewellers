const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  duplicateProduct,
  bulkActionProducts,
  deleteProduct,
} = require('../controllers/productController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');

router.get('/', getProducts);
router.get('/:identifier', getProductById);

// Admin Mutation Routes: Require Super Admin or Manager Role
router.post('/', protectAdmin, requireRole('superadmin', 'manager'), createProduct);
router.post('/bulk', protectAdmin, requireRole('superadmin', 'manager'), bulkActionProducts);
router.post('/:id/duplicate', protectAdmin, requireRole('superadmin', 'manager'), duplicateProduct);
router.put('/:id', protectAdmin, requireRole('superadmin', 'manager'), updateProduct);
router.delete('/:id', protectAdmin, requireRole('superadmin', 'manager'), deleteProduct);

module.exports = router;
