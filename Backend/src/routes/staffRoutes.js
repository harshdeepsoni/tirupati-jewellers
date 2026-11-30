const express = require('express');
const router = express.Router();
const {
  getStaffList,
  createStaffMember,
  updateStaffMember,
  deleteStaffMember,
} = require('../controllers/staffController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');

router.use(protectAdmin);
router.use(requireRole('superadmin'));

router.get('/', getStaffList);
router.post('/', createStaffMember);
router.put('/:id', updateStaffMember);
router.delete('/:id', deleteStaffMember);

module.exports = router;
