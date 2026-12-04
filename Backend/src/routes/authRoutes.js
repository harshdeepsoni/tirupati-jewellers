const express = require('express');
const router = express.Router();
const {
  registerCustomer,
  loginUnified,
  logoutAdmin,
  getProfile,
  updateProfile,
  changePassword,
} = require('../controllers/authController');
const { protectAdmin, protectUser } = require('../middleware/authMiddleware');

// Customer Registration
router.post('/register', registerCustomer);

// Unified Login (Supports Customer & Admin)
router.post('/login', loginUnified);

// Logout (Revocation)
router.post('/logout', protectAdmin, logoutAdmin);

// Profile
router.get('/me', protectUser, getProfile);
router.put('/profile', protectUser, updateProfile);

// Admin Password Change
router.put('/change-password', protectAdmin, changePassword);

module.exports = router;
