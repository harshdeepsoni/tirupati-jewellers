const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');

const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('CRITICAL SECURITY CONFIGURATION ERROR: A strong JWT_SECRET must be defined in production environment variables.');
  }
  return 'tirupati_dev_temporary_jwt_secret_change_in_production_2026';
};

const protectAdmin = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Authentication token required for admin portal.',
    });
  }

  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret);

    const admin = await Admin.findById(decoded.id).select('-password');
    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Admin account has been deactivated or revoked.',
      });
    }

    // Enterprise session invalidation: if token version is outdated, session has been revoked
    if (decoded.tokenVersion !== undefined && decoded.tokenVersion !== admin.tokenVersion) {
      return res.status(401).json({
        success: false,
        message: 'Session has been revoked or invalidated. Please sign in again.',
      });
    }

    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Session has expired or token is invalid. Please sign in again.',
    });
  }
};

// Customer / General user authentication
const protectUser = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Please log in to access your customer account and orders.',
    });
  }

  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret);

    // Check if it's a customer User
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) {
      req.user = user;
      return next();
    }

    // Fallback: Check if it's an admin accessing customer endpoint
    const admin = await Admin.findById(decoded.id).select('-password');
    if (admin && admin.isActive) {
      req.user = {
        _id: admin._id,
        name: admin.name,
        role: admin.role,
        isAdmin: true,
      };
      return next();
    }

    return res.status(401).json({
      success: false,
      message: 'User account not found or has been deactivated.',
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Session expired. Please log in again.',
    });
  }
};

// Optional auth (attaches user if token present and valid, doesn't block if absent)
const optionalAuth = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const secret = getJwtSecret();
      const decoded = jwt.verify(token, secret);
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.isActive) {
        req.user = user;
      }
    } catch (e) {
      // Ignored for optional
    }
  }
  next();
};

const requireRole = (...roles) => {
  return async (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    if (req.admin.role === 'superadmin' || roles.includes(req.admin.role)) {
      return next();
    }

    try {
      const { logActivity } = require('../utils/activityLogger');
      await logActivity(req, 'UNAUTHORIZED_ACCESS_ATTEMPT', req.admin.username, {
        requiredRoles: roles,
        userRole: req.admin.role,
        targetEndpoint: `${req.method} ${req.originalUrl}`,
      });
    } catch (e) {}

    return res.status(403).json({
      success: false,
      message: `Access forbidden for role: ${req.admin.role}. Required: [${roles.join(', ')}]`,
    });
  };
};

module.exports = { protectAdmin, protectUser, optionalAuth, requireRole };
