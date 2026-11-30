const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const {
  uploadMedia,
  getMediaList,
  updateMediaMetadata,
  deleteMedia,
} = require('../controllers/mediaController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');

// Secure Storage Configuration: safe random filenames, no path traversal
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    // Cryptographically secure random filename preventing collisions and traversal
    const safeHash = crypto.randomBytes(12).toString('hex');
    cb(null, `tj_${Date.now()}_${safeHash}${ext}`);
  },
});

// Strict File Filter: Reject SVGs (anti-XSS), allow only verified raster image formats
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

  const ext = path.extname(file.originalname).toLowerCase();

  // Explicitly reject SVG to prevent Stored XSS attacks
  if (ext === '.svg' || file.mimetype === 'image/svg+xml') {
    return cb(new Error('SVG file uploads are forbidden due to potential XSS vulnerabilities.'), false);
  }

  if (allowedExtensions.includes(ext) && allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only safe image formats (JPG, JPEG, PNG, WebP) up to 5MB are permitted.'), false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit per image
    files: 8, // Max 8 files per upload batch
  },
  fileFilter,
});

router.post('/upload', protectAdmin, requireRole('superadmin', 'manager', 'content_manager'), upload.array('images', 8), uploadMedia);
router.get('/', protectAdmin, getMediaList);
router.put('/:id', protectAdmin, requireRole('superadmin', 'manager', 'content_manager'), updateMediaMetadata);
router.delete('/:id', protectAdmin, requireRole('superadmin', 'manager'), deleteMedia);

module.exports = router;
