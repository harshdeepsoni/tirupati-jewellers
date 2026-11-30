const Admin = require('../models/Admin');
const { logActivity } = require('../utils/activityLogger');

// @desc    Get all staff members (Super Admin only)
// @route   GET /api/staff
// @access  Protected (Super Admin)
const getStaffList = async (req, res) => {
  try {
    const staff = await Admin.find().select('-password').sort({ createdAt: -1 });
    res.json({
      success: true,
      staff,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new staff account
// @route   POST /api/staff
// @access  Protected (Super Admin)
const createStaffMember = async (req, res) => {
  try {
    const { username, password, name, email, role = 'staff', permissions } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }

    const existing = await Admin.findOne({ username: username.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: `Username "${username}" already exists.` });
    }

    let defaultPerms = [];
    if (role === 'superadmin') {
      defaultPerms = ['all'];
    } else if (role === 'manager') {
      defaultPerms = ['dashboard', 'products', 'categories', 'inventory', 'enquiries', 'analytics'];
    } else if (role === 'content_manager') {
      defaultPerms = ['dashboard', 'media', 'homepage', 'appearance', 'reviews'];
    } else {
      defaultPerms = permissions || ['dashboard', 'products', 'enquiries'];
    }

    const staffMember = await Admin.create({
      username: username.toLowerCase().trim(),
      password,
      name: name || username,
      email: email || '',
      role,
      permissions: permissions || defaultPerms,
      isActive: true,
    });

    await logActivity(req, 'STAFF_CREATE', staffMember.username, { role: staffMember.role });

    res.status(201).json({
      success: true,
      message: `Staff account "${staffMember.username}" created successfully.`,
      staff: {
        id: staffMember._id,
        username: staffMember.username,
        name: staffMember.name,
        role: staffMember.role,
        permissions: staffMember.permissions,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update staff role, permissions, or active status
// @route   PUT /api/staff/:id
// @access  Protected (Super Admin)
const updateStaffMember = async (req, res) => {
  try {
    const { name, role, permissions, isActive, newPassword } = req.body;
    const staff = await Admin.findById(req.params.id);

    if (!staff) {
      return res.status(404).json({ success: false, message: 'Staff member not found.' });
    }

    // Protect master superadmin from accidental deactivation
    if (staff.username === 'admin' && isActive === false) {
      return res.status(400).json({ success: false, message: 'Primary Super Admin account cannot be deactivated.' });
    }

    if (name) staff.name = name;
    if (role) staff.role = role;
    if (permissions) staff.permissions = permissions;
    if (isActive !== undefined) staff.isActive = Boolean(isActive);
    if (newPassword && newPassword.length >= 6) {
      staff.password = newPassword; // Will be hashed by pre('save') hook
    }

    await staff.save();

    await logActivity(req, 'STAFF_UPDATE', staff.username, { role: staff.role, isActive: staff.isActive });

    res.json({
      success: true,
      message: `Staff member "${staff.username}" updated.`,
      staff: {
        id: staff._id,
        username: staff.username,
        name: staff.name,
        role: staff.role,
        permissions: staff.permissions,
        isActive: staff.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete staff account
// @route   DELETE /api/staff/:id
// @access  Protected (Super Admin)
const deleteStaffMember = async (req, res) => {
  try {
    const staff = await Admin.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });

    if (staff.username === 'admin') {
      return res.status(400).json({ success: false, message: 'Primary Super Admin account cannot be deleted.' });
    }

    await Admin.findByIdAndDelete(req.params.id);
    await logActivity(req, 'STAFF_DELETE', staff.username);

    res.json({ success: true, message: `Staff account "${staff.username}" removed.` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getStaffList,
  createStaffMember,
  updateStaffMember,
  deleteStaffMember,
};
