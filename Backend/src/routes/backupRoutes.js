const express = require('express');
const router = express.Router();
const {
  createBackup,
  listBackups,
  restoreBackup,
  exportBackupJson,
} = require('../controllers/backupController');
const { protectAdmin, requireRole } = require('../middleware/authMiddleware');

router.use(protectAdmin);
router.use(requireRole('superadmin'));

router.post('/', createBackup);
router.get('/', listBackups);
router.post('/:id/restore', restoreBackup);
router.get('/:id/export', exportBackupJson);

module.exports = router;
