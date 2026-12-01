const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const Media = require('../models/Media');
const { logActivity } = require('../utils/activityLogger');

// Verify binary magic numbers of image files to prevent MIME-spoofing
const verifyImageSignature = (buffer) => {
  try {
    if (!buffer || buffer.length < 4) return false;

    // JPEG: Standard FF D8 header (matches all phone cameras & software exports)
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
    // PNG: 89 50 4E 47
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    // WEBP: 52 49 46 46 (RIFF)
    const isWebp =
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46;

    return isJpeg || isPng || isWebp;
  } catch (err) {
    return false;
  }
};

const getBaseUrl = (req) => {
  const rawHost = req.headers['x-forwarded-host'] || req.get('host') || 'localhost:5000';
  const rawProto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = String(rawHost).split(',')[0].trim();
  const protocol = String(rawProto).split(',')[0].trim();
  return `${protocol}://${host}`;
};

// @desc    Upload media files (persisted in MongoDB Atlas so restarts never lose images)
// @route   POST /api/media/upload
// @access  Protected (Admin)
const uploadMedia = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No image files provided for upload.',
      });
    }

    const baseUrl = getBaseUrl(req);
    const folder = req.body.folder || 'general';
    const uploadedRecords = [];

    for (const file of req.files) {
      const fileBuffer = file.buffer || (file.path ? fs.readFileSync(file.path) : null);
      if (!fileBuffer || !verifyImageSignature(fileBuffer)) {
        if (file.path) {
          try { fs.unlinkSync(file.path); } catch (e) {}
        }
        return res.status(400).json({
          success: false,
          message: `File "${file.originalname}" failed security verification. Please upload a standard JPG, PNG, or WebP photo.`,
        });
      }

      const rawExt = path.extname(file.originalname || '').toLowerCase();
      const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(rawExt)
        ? rawExt
        : file.mimetype === 'image/png'
          ? '.png'
          : file.mimetype === 'image/webp'
            ? '.webp'
            : '.jpg';
      const safeHash = crypto.randomBytes(12).toString('hex');
      const generatedFilename = file.filename || `tj_${Date.now()}_${safeHash}${safeExt}`;

      // Clean up any temporary disk file if present
      if (file.path && fs.existsSync(file.path)) {
        try { fs.unlinkSync(file.path); } catch (e) {}
      }

      // Always save full URL so cross-domain frontend (Vercel) loads cleanly from Render
      const fileUrl = `${baseUrl}/uploads/${generatedFilename}`;
      const media = await Media.create({
        filename: generatedFilename,
        originalName: file.originalname,
        url: fileUrl,
        mimeType: file.mimetype || 'image/jpeg',
        size: file.size || fileBuffer.length,
        data: fileBuffer,
        folder,
        title: req.body.title || file.originalname,
        altText: req.body.altText || '',
        uploadedBy: req.admin?.name || 'Admin',
      });

      const cleanRecord = media.toObject();
      delete cleanRecord.data;
      uploadedRecords.push(cleanRecord);
    }

    await logActivity(
      req,
      'MEDIA_UPLOAD',
      `${uploadedRecords.length} images`,
      { folder, files: uploadedRecords.map((m) => m.filename) }
    );

    res.status(201).json({
      success: true,
      message: `${uploadedRecords.length} image(s) uploaded successfully.`,
      url: uploadedRecords[0]?.url || '',
      media: uploadedRecords,
      mediaItem: uploadedRecords[0] || null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all media items with folder and search filtering
// @route   GET /api/media
// @access  Protected (Admin)
const getMediaList = async (req, res) => {
  try {
    const { folder, search, page = 1, limit = 40 } = req.query;

    const query = {};
    if (folder && folder !== 'all') query.folder = folder;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { filename: { $regex: search, $options: 'i' } },
        { altText: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const totalCount = await Media.countDocuments(query);
    const media = await Media.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      media,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update media metadata
// @route   PUT /api/media/:id
// @access  Protected (Admin)
const updateMediaMetadata = async (req, res) => {
  try {
    const { title, altText, folder } = req.body;
    const media = await Media.findById(req.params.id);

    if (!media) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    if (title !== undefined) media.title = title;
    if (altText !== undefined) media.altText = altText;
    if (folder !== undefined) media.folder = folder;

    await media.save();

    res.json({
      success: true,
      message: 'Media details updated.',
      media,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete media item (with accidental deletion protection)
// @route   DELETE /api/media/:id
// @access  Protected (Admin)
const deleteMedia = async (req, res) => {
  try {
    const media = await Media.findById(req.params.id);
    if (!media) {
      return res.status(404).json({ success: false, message: 'Media item not found' });
    }

    // Safety Check: Prevent deletion if image is linked in active use
    if (media.usedIn && media.usedIn.length > 0 && !req.query.force) {
      return res.status(400).json({
        success: false,
        isProtected: true,
        message: `This image cannot be deleted because it is actively used in: ${media.usedIn
          .map((u) => u.label || u.targetType)
          .join(', ')}. Unlink it first or confirm force deletion.`,
      });
    }

    // Delete file from disk if local upload
    const filePath = path.join(__dirname, '../../uploads', media.filename);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.warn('Could not unlink local file:', filePath);
      }
    }

    await Media.findByIdAndDelete(req.params.id);

    await logActivity(req, 'MEDIA_DELETE', media.filename, {
      title: media.title,
      url: media.url,
    });

    res.json({
      success: true,
      message: `Media "${media.title || media.filename}" deleted successfully.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Serve uploaded media binary from MongoDB (with disk fallback)
// @route   GET /uploads/:filename | GET /api/media/file/:filename
// @access  Public
const serveMediaByFilename = async (req, res) => {
  try {
    const filename = path.basename(req.params.filename || '');
    if (!filename) {
      return res.status(404).json({ success: false, message: 'Media file not found.' });
    }

    const media = await Media.findOne({ filename }).select('+data mimeType filename');
    if (media && media.data) {
      res.setHeader('Content-Type', media.mimeType || 'image/jpeg');
      res.setHeader('Content-Length', media.data.length);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.send(media.data);
    }

    const diskPath = path.join(__dirname, '../../uploads', filename);
    if (fs.existsSync(diskPath)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.sendFile(diskPath);
    }

    return res.status(404).json({ success: false, message: 'Media file not found.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load media file.' });
  }
};

module.exports = {
  uploadMedia,
  serveMediaByFilename,
  getMediaList,
  updateMediaMetadata,
  deleteMedia,
};
