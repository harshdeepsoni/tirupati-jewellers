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
const { loginLimiter, publicFormLimiter } = require('../middleware/securityMiddleware');

// Customer Registration
router.post('/register', publicFormLimiter, registerCustomer);

// Unified Login (Supports Customer & Admin)
router.post('/login', loginLimiter, loginUnified);

// Logout (Revocation)
router.post('/logout', protectAdmin, logoutAdmin);

// Profile
router.get('/me', protectUser, getProfile);
router.put('/profile', protectUser, updateProfile);

// Admin Password Change
router.put('/change-password', protectAdmin, changePassword);

module.exports = router;
