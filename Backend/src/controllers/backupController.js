const BackupRecord = require('../models/BackupRecord');
const Product = require('../models/Product');
const Rate = require('../models/Rate');
const ThemeConfig = require('../models/ThemeConfig');
const HomepageConfig = require('../models/HomepageConfig');
const Category = require('../models/Category');
const { logActivity } = require('../utils/activityLogger');

// @desc    Create backup snapshot
// @route   POST /api/backups
// @access  Protected (Super Admin)
const createBackup = async (req, res) => {
  try {
    const { name, type = 'full' } = req.body;
    const backupName = name || `Backup_${type.toUpperCase()}_${new Date().toISOString().replace(/[:.]/g, '-')}`;

    let backupData = {};

    if (type === 'full' || type === 'settings') {
      backupData.theme = await ThemeConfig.findOne({ isPublished: true });
      backupData.homepage = await HomepageConfig.findOne();
      backupData.rates = await Rate.findOne().sort({ createdAt: -1 });
    }

    if (type === 'full' || type === 'products') {
      backupData.products = await Product.find();
      backupData.categories = await Category.find();
    }

    const dataJson = JSON.stringify(backupData);
    const sizeBytes = Buffer.byteLength(dataJson, 'utf8');

    const backup = await BackupRecord.create({
      name: backupName,
      type,
      data: backupData,
      sizeBytes,
      createdBy: req.admin?.name || 'Super Admin',
    });

    await logActivity(req, 'BACKUP_CREATED', backup.name, { type, sizeBytes });

    res.status(201).json({
      success: true,
      message: `System backup "${backup.name}" created successfully.`,
      backup: {
        id: backup._id,
        name: backup.name,
        type: backup.type,
        sizeBytes: backup.sizeBytes,
        createdAt: backup.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get list of backups
// @route   GET /api/backups
// @access  Protected (Super Admin)
const listBackups = async (req, res) => {
  try {
    const backups = await BackupRecord.find()
      .sort({ createdAt: -1 })
      .select('name type sizeBytes createdBy createdAt');

    res.json({
      success: true,
      backups,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Restore website configuration from backup
// @route   POST /api/backups/:id/restore
// @access  Protected (Super Admin)
const restoreBackup = async (req, res) => {
  try {
    const backup = await BackupRecord.findById(req.params.id);
    if (!backup) {
      return res.status(404).json({ success: false, message: 'Backup record not found.' });
    }

    const data = backup.data;

    // Restore Theme if present
    if (data.theme) {
      delete data.theme._id;
      const latestTheme = await ThemeConfig.findOne().sort({ version: -1 });
      const nextVer = (latestTheme?.version || 1) + 1;
      await ThemeConfig.create({
        ...data.theme,
        version: nextVer,
        isPublished: true,
        updatedBy: `Restored by ${req.admin?.name || 'Admin'}`,
      });
    }

    // Restore Homepage if present
    if (data.homepage) {
      delete data.homepage._id;
      await HomepageConfig.findOneAndUpdate({}, data.homepage, { upsert: true, new: true });
    }

    // Restore Rates if present
    if (data.rates) {
      delete data.rates._id;
      await Rate.create(data.rates);
    }

    await logActivity(req, 'BACKUP_RESTORED', backup.name, { backupId: backup._id });

    res.json({
      success: true,
      message: `Settings successfully restored from "${backup.name}". Live website updated.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download JSON backup data
// @route   GET /api/backups/:id/export
// @access  Protected (Super Admin)
const exportBackupJson = async (req, res) => {
  try {
    const backup = await BackupRecord.findById(req.params.id);
    if (!backup) {
      return res.status(404).json({ success: false, message: 'Backup record not found' });
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${backup.name}.json"`);
    res.send(JSON.stringify(backup.data, null, 2));
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createBackup,
  listBackups,
  restoreBackup,
  exportBackupJson,
};
