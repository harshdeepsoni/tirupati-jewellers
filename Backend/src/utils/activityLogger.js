const ActivityLog = require('../models/ActivityLog');

const logActivity = async (req, action, target = '', details = {}) => {
  try {
    const adminName = req.admin?.name || req.admin?.username || 'Super Admin';
    const adminId = req.admin?._id;
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '';

    await ActivityLog.create({
      adminId,
      adminName,
      action,
      target,
      details,
      ipAddress,
      timestamp: new Date(),
    });
  } catch (error) {
    console.warn('[ActivityLog Error]:', error.message);
  }
};

module.exports = { logActivity };
