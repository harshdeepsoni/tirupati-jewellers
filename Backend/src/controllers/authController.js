const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
const { logActivity } = require('../utils/activityLogger');
const { notifyCustomerLogin } = require('../utils/notificationService');

const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CRITICAL SECURITY CONFIGURATION ERROR: A strong JWT_SECRET must be defined in production environment variables.');
  }
  return 'tirupati_dev_temporary_jwt_secret_change_in_production_2026';
};

const generateToken = (admin) => {
  const secret = getJwtSecret();
  return jwt.sign(
    {
      id: admin._id,
      role: admin.role,
      tokenVersion: admin.tokenVersion || 0,
    },
    secret,
    { expiresIn: '24h' }
  );
};

const generateUserToken = (user) => {
  const secret = getJwtSecret();
  return jwt.sign(
    {
      id: user._id,
      role: user.role || 'customer',
    },
    secret,
    { expiresIn: '30d' }
  );
};

// Password complexity requirement helper
const isStrongPassword = (pwd) => {
  if (!pwd || typeof pwd !== 'string') return false;
  return pwd.length >= 6;
};

// @desc    Register a new customer account
// @route   POST /api/auth/register
// @access  Public
const registerCustomer = async (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email, phone number, and password.',
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanPhone = phone.trim();

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    if (cleanPhone.replace(/\D/g, '').length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit mobile number.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // Check if email or phone already registered
    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists. Please sign in.',
      });
    }

    const existingPhone = await User.findOne({ phone: cleanPhone });
    if (existingPhone) {
      return res.status(400).json({
        success: false,
        message: 'An account with this phone number already exists. Please sign in.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      password,
      address: address || {},
      lastLogin: new Date(),
    });

    const token = generateUserToken(user);

    res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to Tirupati Jewellers.',
      token,
      userType: 'customer',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
      redirect: '/account',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create account. Please try again.',
    });
  }
};

// @desc    Unified Login: Supports both Customer (email/phone) and Admin (username)
// @route   POST /api/auth/login
// @access  Public
const loginUnified = async (req, res) => {
  try {
    const { username, email, identifier, password } = req.body;
    const loginKey = (identifier || username || email || '').trim();

    if (!loginKey || !password || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please provide both valid login identifier and password.',
      });
    }

    const cleanKey = loginKey.toLowerCase();

    // 1. First, check if loginKey matches Admin account
    const admin = await Admin.findOne({ username: cleanKey });
    if (admin) {
      if (!admin.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Admin account has been disabled. Please contact the store owner.',
        });
      }

      const isMatch = await admin.comparePassword(password);
      if (isMatch) {
        admin.lastLogin = new Date();
        await admin.save();

        const token = generateToken(admin);
        try {
          await logActivity(req, 'LOGIN_SUCCESS', admin.username, { role: admin.role });
        } catch (e) {}

        return res.json({
          success: true,
          message: 'Welcome back, Admin.',
          token,
          userType: 'admin',
          admin: {
            id: admin._id,
            username: admin.username,
            name: admin.name,
            role: admin.role,
            lastLogin: admin.lastLogin,
          },
          redirect: '/admin',
        });
      }
    }

    // 2. Next, check if loginKey matches Customer User (by email or phone)
    const user = await User.findOne({
      $or: [{ email: cleanKey }, { phone: loginKey }],
    });

    if (user) {
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Your account is deactivated. Please contact support.',
        });
      }

      const isMatch = await user.matchPassword(password);
      if (isMatch) {
        user.lastLogin = new Date();
        await user.save();

        // Dispatch security email notification to customer
        const userAgent = req.headers['user-agent'] || 'Web Browser';
        const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Verified Connection';
        notifyCustomerLogin(user, { userAgent, ip }).catch((err) => {
          console.warn('[LoginAlert Error]:', err.message);
        });

        const token = generateUserToken(user);

        return res.json({
          success: true,
          message: `Welcome back, ${user.name}!`,
          token,
          userType: 'customer',
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            address: user.address,
            role: user.role,
          },
          redirect: '/account',
        });
      }
    }

    // 3. Neither matched or password was incorrect
    try {
      await logActivity(req, 'LOGIN_FAILED', cleanKey, { reason: 'Invalid credentials' });
    } catch (e) {}

    return res.status(401).json({
      success: false,
      message: 'Invalid username/email or password. Please check your credentials.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'An internal authentication error occurred. Please try again.',
    });
  }
};

// @desc    Get current user or admin profile
// @route   GET /api/auth/me
// @access  Protected
const getProfile = async (req, res) => {
  try {
    if (req.admin) {
      return res.json({
        success: true,
        userType: 'admin',
        admin: req.admin,
      });
    }

    if (req.user) {
      return res.json({
        success: true,
        userType: 'customer',
        user: req.user,
      });
    }

    res.status(404).json({ success: false, message: 'Profile not found' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update customer profile
// @route   PUT /api/auth/profile
// @access  Protected (Customer)
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, phone, address } = req.body;
    if (name) user.name = name.trim();
    if (phone) user.phone = phone.trim();
    if (address) {
      user.address = {
        ...user.address,
        ...address,
      };
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Change admin password with complexity checks
// @route   PUT /api/auth/change-password
// @access  Protected (Admin)
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new passwords.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    const admin = await Admin.findById(req.admin._id);
    const isMatch = await admin.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password does not match.',
      });
    }

    admin.password = newPassword;
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    admin.passwordChangedAt = new Date();
    await admin.save();

    try {
      await logActivity(req, 'PASSWORD_CHANGED', admin.username, {
        note: 'Existing sessions invalidated',
      });
    } catch (e) {}

    res.json({
      success: true,
      message: 'Password updated successfully. Existing sessions have been revoked.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update password.',
    });
  }
};

// @desc    Admin logout & immediate session/token revocation
// @route   POST /api/auth/logout
// @access  Protected (Admin)
const logoutAdmin = async (req, res) => {
  try {
    if (req.admin) {
      await Admin.findByIdAndUpdate(req.admin._id, { $inc: { tokenVersion: 1 } });
      try {
        await logActivity(req, 'LOGOUT', req.admin.username, {});
      } catch (e) {}
    }

    res.json({
      success: true,
      message: 'Logged out successfully. Session invalidated.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process logout.',
    });
  }
};

module.exports = {
  registerCustomer,
  loginUnified,
  loginAdmin: loginUnified, // Backwards compatible alias
  logoutAdmin,
  getProfile,
  getAdminProfile: getProfile, // Backwards compatible alias
  updateProfile,
  changePassword,
};
