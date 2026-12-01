const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  uploadMedia,
  serveMediaByFilename,
  getMediaList,
  updateMediaMetadata,
  deleteMedia,
} = require('../controllers/mediaController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');

// Store uploads in memory and persist directly into MongoDB Atlas (ephemeral-disk safe)
const storage = multer.memoryStorage();

// Strict File Filter: Reject SVGs (anti-XSS), allow only verified raster image formats
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

  const ext = path.extname(file.originalname).toLowerCase();

  // Explicitly reject SVG to prevent Stored XSS attacks
  if (ext === '.svg' || file.mimetype === 'image/svg+xml') {
    return cb(new Error('SVG file uploads are forbidden due to potential XSS vulnerabilities.'), false);
  }

  if (allowedExtensions.includes(ext) || allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only safe image formats (JPG, JPEG, PNG, WebP) up to 8MB are permitted.'), false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 8 * 1024 * 1024, // 8MB limit per image (covers modern high-res phone cameras)
    files: 10,
  },
  fileFilter,
});

// Resilient upload handler: accepts any field name ('images', 'image', 'file', etc.)
const handleUpload = (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Image upload error',
      });
    }
    next();
  });
};

router.post('/upload', protectAdmin, requireRole('superadmin', 'manager', 'content_manager'), handleUpload, uploadMedia);
router.get('/file/:filename', serveMediaByFilename);
router.get('/', protectAdmin, getMediaList);
router.put('/:id', protectAdmin, requireRole('superadmin', 'manager', 'content_manager'), updateMediaMetadata);
router.delete('/:id', protectAdmin, requireRole('superadmin', 'manager'), deleteMedia);

module.exports = router;
