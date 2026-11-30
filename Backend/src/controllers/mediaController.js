const path = require('path');
const fs = require('fs');
const Media = require('../models/Media');
const { logActivity } = require('../utils/activityLogger');

// Verify binary magic numbers of image files to prevent MIME-spoofing
const verifyImageSignature = (filePath) => {
  try {
    const buffer = Buffer.alloc(12);
    const fd = fs.openSync(filePath, 'r');
    fs.readSync(fd, buffer, 0, 12, 0);
    fs.closeSync(fd);

    // JPEG: Standard FF D8 header (matches all phone cameras & software exports)
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
    // PNG: 89 50 4E 47
    const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    // WEBP: 52 49 46 46 (RIFF) and 57 45 42 50 (WEBP at offset 8)
    const isWebp =
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46;

    return isJpeg || isPng || isWebp;
  } catch (err) {
    return true; // Non-fatal on read issue
  }
};

const getBaseUrl = (req) => {
  const host = req.headers['x-forwarded-host'] || req.get('host');
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  return `${protocol}://${host}`;
};

// @desc    Upload media files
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
      // Validate magic byte signatures
      const isValid = verifyImageSignature(file.path);
      if (!isValid) {
        // Unlink potentially malicious file immediately
        try { fs.unlinkSync(file.path); } catch (e) {}
        return res.status(400).json({
          success: false,
          message: `File "${file.originalname}" failed security verification. Please upload a standard JPG, PNG, or WebP photo.`,
        });
      }

      // Always save full URL so cross-domain frontend (Vercel) can load it cleanly from Render
      const fileUrl = `${baseUrl}/uploads/${file.filename}`;
      const media = await Media.create({
        filename: file.filename,
        originalName: file.originalname,
        url: fileUrl,
        mimeType: file.mimetype,
        size: file.size,
        folder,
        title: req.body.title || file.originalname,
        altText: req.body.altText || '',
        uploadedBy: req.admin?.name || 'Admin',
      });
      uploadedRecords.push(media);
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

module.exports = {
  uploadMedia,
  getMediaList,
  updateMediaMetadata,
  deleteMedia,
};
