const Enquiry = require('../models/Enquiry');

// @desc    Submit new contact inquiry or custom design request
// @route   POST /api/enquiries
// @access  Public
const createEnquiry = async (req, res) => {
  try {
    const {
      type = 'contact',
      name,
      phone,
      email,
      categoryInterest,
      message,
      customDetails,
    } = req.body;

    if (!name || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone number, and enquiry message are required.',
      });
    }

    const enquiry = await Enquiry.create({
      type,
      name: name.trim(),
      phone: phone.trim(),
      email: email ? email.trim() : '',
      categoryInterest: categoryInterest || 'Gold Jewellery',
      message: message.trim(),
      customDetails: customDetails || {},
      status: 'New',
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your enquiry has been received. Our team will contact you shortly.',
      enquiry,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all enquiries (Admin)
// @route   GET /api/enquiries
// @access  Protected (Admin)
const getAllEnquiries = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (type && type !== 'all') query.type = type;
    if (status && status !== 'all') query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const totalCount = await Enquiry.countDocuments(query);
    const enquiries = await Enquiry.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      enquiries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update enquiry status / notes (Admin)
// @route   PUT /api/enquiries/:id
// @access  Protected (Admin)
const updateEnquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      });
    }

    if (status) enquiry.status = status;
    if (adminNotes !== undefined) enquiry.adminNotes = adminNotes;

    await enquiry.save();

    res.json({
      success: true,
      message: 'Enquiry status updated successfully.',
      enquiry,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createEnquiry,
  getAllEnquiries,
  updateEnquiryStatus,
};
