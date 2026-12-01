require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const path = require('path');
const { connectDB, getDBStatus } = require('./src/config/db');
const { errorHandler, notFound } = require('./src/middleware/errorHandler');
const {
  helmetSecurityHeaders,
  configureCors,
  mongoSanitizer,
  generalApiLimiter,
} = require('./src/middleware/securityMiddleware');

// Core Route Imports
const authRoutes = require('./src/routes/authRoutes');
const rateRoutes = require('./src/routes/rateRoutes');
const productRoutes = require('./src/routes/productRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const enquiryRoutes = require('./src/routes/enquiryRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');

// CMS & Super Admin Route Imports
const mediaRoutes = require('./src/routes/mediaRoutes');
const { serveMediaByFilename } = require('./src/controllers/mediaController');
const homepageRoutes = require('./src/routes/homepageRoutes');
const themeRoutes = require('./src/routes/themeRoutes');
const analyticsRoutes = require('./src/routes/analyticsRoutes');
const inventoryRoutes = require('./src/routes/inventoryRoutes');
const reviewRoutes = require('./src/routes/reviewRoutes');
const staffRoutes = require('./src/routes/staffRoutes');
const reportRoutes = require('./src/routes/reportRoutes');
const activityLogRoutes = require('./src/routes/activityLogRoutes');
const backupRoutes = require('./src/routes/backupRoutes');
const subscriberRoutes = require('./src/routes/subscriberRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust reverse proxy for client IP detection & rate limiting in production
app.set('trust proxy', 1);

// Connect to MongoDB
connectDB();

// Security Middleware: Helmet Security Headers & Configured CORS
app.use(helmetSecurityHeaders);
app.use(configureCors());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Anti-NoSQL Injection Data Sanitization
app.use(mongoSanitizer);

// Static uploads folder for Media Library (with MongoDB persistent fallback)
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  },
}));
app.get('/uploads/:filename', serveMediaByFilename);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Apply General Rate Limiter to all /api routes
app.use('/api', generalApiLimiter);

// Health Check & Documentation Route
app.get('/', (req, res) => {
  res.json({
    brand: 'TIRUPATI JEWELLERS',
    location: process.env.STORE_LOCATION || 'Azad Chowk, Main Market, Behror, Alwar, Rajasthan - 301701',
    status: 'Active & Running - Super Admin Platform',
    database: getDBStatus(),
    modules: [
      'Dashboard & Analytics',
      'Product & Category Management',
      'Media Library',
      'Homepage Visual Editor',
      'Website Appearance Editor',
      'Gold & Silver Daily Bhav Engine',
      'Price Calculator Engine',
      'Inventory Management',
      'Customer Enquiries & Custom Design Orders',
      'Search Analytics',
      'Customer Testimonials & Reviews',
      'Staff Management (RBAC)',
      'Activity Logs & Audit',
      'Reports & CSV Exports',
      'System Backups & Restores',
    ],
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: getDBStatus(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/rates', rateRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/homepage', homepageRoutes);
app.use('/api/theme', themeRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/activity-logs', activityLogRoutes);
app.use('/api/backups', backupRoutes);
app.use('/api/subscribers', subscriberRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

let server = null;
if (require.main === module) {
  server = app.listen(PORT, () => {
    console.log(`\n=================================================`);
    console.log(`✨ TIRUPATI JEWELLERS - SUPER ADMIN BACKEND RUNNING ✨`);
    console.log(`-> Local URL: http://localhost:${PORT}`);
    console.log(`-> Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`-> Security: Hardened (Helmet, CORS Whitelist, Rate Limiting, MongoSanitize)`);
    console.log(`=================================================\n`);
  });
}

module.exports = app;
