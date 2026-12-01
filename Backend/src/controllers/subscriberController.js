const Subscriber = require('../models/Subscriber');
const { logActivity } = require('../utils/activityLogger');

// @desc    Subscribe to daily bullion rates & new jewellery arrivals
// @route   POST /api/subscribers/subscribe
// @access  Public (Rate-limited)
const subscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const emailRegex = /^\S+@\S+\.\S+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address (e.g., yourname@gmail.com).',
      });
    }

    let subscriber = await Subscriber.findOne({ email: cleanEmail });

    if (subscriber) {
      if (!subscriber.isActive) {
        subscriber.isActive = true;
        await subscriber.save();
      }
      return res.status(200).json({
        success: true,
        message: 'You are already subscribed to Tirupati Jewellers updates. You will continue to receive live rates & new designs.',
      });
    }

    subscriber = await Subscriber.create({
      email: cleanEmail,
      isActive: true,
      notifyDailyRates: true,
      notifyNewArrivals: true,
      source: 'homepage_newsletter',
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for subscribing! You will now receive daily gold & silver rates and new design arrivals.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to complete subscription. Please try again later.',
    });
  }
};

// @desc    Get all subscribers (Admin)
// @route   GET /api/subscribers
// @access  Protected (Admin)
const getAllSubscribers = async (req, res) => {
  try {
    const { page = 1, limit = 50, search } = req.query;

    const query = {};
    if (search) {
      query.email = { $regex: search.trim(), $options: 'i' };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const totalCount = await Subscriber.countDocuments(query);
    const activeCount = await Subscriber.countDocuments({ isActive: true });

    const subscribers = await Subscriber.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      totalCount,
      activeCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      subscribers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Unsubscribe / Deactivate subscriber (Admin)
// @route   DELETE /api/subscribers/:id
// @access  Protected (Admin)
const deleteSubscriber = async (req, res) => {
  try {
    const { id } = req.params;
    const sub = await Subscriber.findById(id);

    if (!sub) {
      return res.status(404).json({ success: false, message: 'Subscriber not found.' });
    }

    await Subscriber.findByIdAndDelete(id);

    await logActivity(req, 'SUBSCRIBER_REMOVE', sub.email);

    res.json({
      success: true,
      message: `Subscriber ${sub.email} removed.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Manually broadcast current daily rates to subscribers (Admin)
// @route   POST /api/subscribers/broadcast-rates
// @access  Protected (Admin)
const broadcastDailyRates = async (req, res) => {
  try {
    const Rate = require('../models/Rate');
    const { notifySubscribersDailyRates } = require('../utils/notificationService');

    const rateDoc = await Rate.findOne().sort({ createdAt: -1 });
    if (!rateDoc) {
      return res.status(404).json({ success: false, message: 'No live rate record found.' });
    }

    const activeCount = await Subscriber.countDocuments({ isActive: true, notifyDailyRates: true });

    if (activeCount === 0) {
      return res.json({
        success: true,
        count: 0,
        message: 'No active subscribers found to send daily rates.',
      });
    }

    const result = await notifySubscribersDailyRates(rateDoc);

    try {
      await logActivity(req, 'RATE_MANUAL_BROADCAST', 'Daily Rates Alert Broadcast', {
        recipients: activeCount,
        delivered: result?.count || 0,
        provider: result?.provider || 'unknown',
        status: result?.success ? 'delivered' : 'failed',
        error: result?.error || null,
      });
    } catch (e) {}

    if (!result.success) {
      return res.status(502).json({
        success: false,
        count: 0,
        provider: result.provider,
        errorCode: result.errorCode,
        message: result.error || 'Email delivery failed. Please check server email configuration.',
      });
    }

    return res.json({
      success: true,
      count: result.count,
      provider: result.provider,
      message: `Daily bullion rate broadcast successfully delivered to ${result.count} subscriber(s).`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  subscribeNewsletter,
  getAllSubscribers,
  deleteSubscriber,
  broadcastDailyRates,
};
