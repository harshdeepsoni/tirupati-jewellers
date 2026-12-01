const Rate = require('../models/Rate');
const { calculateProductPrice } = require('../utils/priceHelper');
const { logActivity } = require('../utils/activityLogger');
const { notifySubscribersDailyRates } = require('../utils/notificationService');

const DEFAULT_RATES = {
  gold: {
    '24K': {
      purity: '99.9% Pure Gold',
      ratePerGram: 7850,
      change: '+0.45%',
      isPositive: true,
      description: 'Standard bullion rate for fine gold',
    },
    '22K': {
      purity: '91.6% Hallmark Gold',
      ratePerGram: 7210,
      change: '+0.38%',
      isPositive: true,
      description: 'Standard jewellery making gold (916 BIS Hallmark)',
    },
    '18K': {
      purity: '75.0% Diamond Jewellery Gold',
      ratePerGram: 5910,
      change: '+0.32%',
      isPositive: true,
      description: 'Popular for contemporary & studded jewellery',
    },
  },
  silver: {
    '999': {
      purity: '99.9% Fine Silver',
      ratePerGram: 94.5,
      ratePerKg: 94500,
      change: '-0.20%',
      isPositive: false,
      description: 'Pure silver coins, bars, and sacred idols',
    },
    '925': {
      purity: '92.5% Sterling Silver',
      ratePerGram: 87.5,
      ratePerKg: 87500,
      change: '+0.15%',
      isPositive: true,
      description: 'Hallmarked sterling silver ornaments & modern accessories',
    },
  },
  makingCharges: {
    gold: 12,
    silver: 15,
  },
  lastUpdatedText: 'Today, 10:30 AM IST',
  updatedBy: 'Tirupati Jewellers Head Karigar',
  disclaimer: 'Official Showroom Bhav - Tirupati Jewellers, Behror.',
};

// @desc    Get live gold and silver rates
// @route   GET /api/rates
// @access  Public
const getRates = async (req, res) => {
  try {
    let rateDoc = await Rate.findOne().sort({ createdAt: -1 });

    // If no rates exist in DB yet, create initial document
    if (!rateDoc) {
      rateDoc = await Rate.create(DEFAULT_RATES);
    } else if (!rateDoc.makingCharges || !rateDoc.makingCharges.gold) {
      rateDoc.set('makingCharges', { gold: 12, silver: 15 });
      await rateDoc.save().catch(() => {});
    }

    res.json({
      success: true,
      rates: rateDoc,
    });
  } catch (error) {
    // If DB is offline, return fallback default rates
    res.json({
      success: true,
      rates: DEFAULT_RATES,
      isFallback: true,
      notice: 'Serving cached rates',
    });
  }
};

// @desc    Update gold or silver rates (Admin)
// @route   PUT /api/rates
// @access  Protected (Admin)
const updateRates = async (req, res) => {
  try {
    const { gold, silver, lastUpdatedText, disclaimer } = req.body;

    let rateDoc = await Rate.findOne().sort({ createdAt: -1 });

    if (!rateDoc) {
      rateDoc = new Rate(DEFAULT_RATES);
    }

    if (gold) {
      ['24K', '22K', '18K'].forEach((k) => {
        if (gold[k]) {
          const current = (rateDoc.gold && rateDoc.gold[k] && typeof rateDoc.gold[k].toObject === 'function')
            ? rateDoc.gold[k].toObject()
            : (rateDoc.gold ? rateDoc.gold[k] : {}) || {};
          rateDoc.set(`gold.${k}`, { ...current, ...gold[k] });
        }
      });
    }

    if (silver) {
      ['999', '925'].forEach((k) => {
        if (silver[k]) {
          const current = (rateDoc.silver && rateDoc.silver[k] && typeof rateDoc.silver[k].toObject === 'function')
            ? rateDoc.silver[k].toObject()
            : (rateDoc.silver ? rateDoc.silver[k] : {}) || {};
          rateDoc.set(`silver.${k}`, { ...current, ...silver[k] });
        }
      });
    }

    if (req.body.makingCharges) {
      rateDoc.set('makingCharges', {
        gold: parseFloat(req.body.makingCharges.gold) ?? (rateDoc.makingCharges?.gold || 12),
        silver: parseFloat(req.body.makingCharges.silver) ?? (rateDoc.makingCharges?.silver || 15),
      });
    }

    if (lastUpdatedText) rateDoc.lastUpdatedText = lastUpdatedText;
    else {
      const now = new Date();
      rateDoc.lastUpdatedText = `Updated ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}, ${now.toLocaleDateString('en-IN')}`;
    }

    if (disclaimer) rateDoc.disclaimer = disclaimer;
    rateDoc.updatedBy = req.admin?.name || 'Admin';

    await rateDoc.save();

    // Notify subscribed customers with a bounded wait so rate save never hangs
    const emailResult = await Promise.race([
      notifySubscribersDailyRates(rateDoc).catch((err) => ({ success: false, count: 0, error: err.message })),
      new Promise((resolve) => setTimeout(() => resolve({ success: false, timedOut: true, count: 0 }), 7000)),
    ]);

    try {
      await logActivity(req, 'RATE_UPDATE', 'Daily Bullion Benchmark', {
        gold24k: rateDoc.gold?.['24K']?.ratePerGram,
        gold22k: rateDoc.gold?.['22K']?.ratePerGram,
        silver999: rateDoc.silver?.['999']?.ratePerGram,
        updatedBy: rateDoc.updatedBy,
        emailSent: emailResult?.count || 0,
        emailError: emailResult?.error || null,
      });
    } catch (e) {}

    res.json({
      success: true,
      message: emailResult?.success
        ? `Showroom gold & silver rates updated & email sent to ${emailResult.count} subscriber(s).`
        : 'Showroom gold & silver rates updated successfully.',
      rates: rateDoc,
      emailBroadcast: emailResult,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Calculate dynamic jewellery price
// @route   POST /api/rates/calculate
// @access  Public
const calculatePrice = async (req, res) => {
  try {
    const { metal = 'Gold', purity = '22K', weight = 10, makingChargePercent = 12, additionalCharges = 0 } = req.body;

    let rateDoc = await Rate.findOne().sort({ createdAt: -1 });
    const rates = rateDoc || DEFAULT_RATES;

    const result = calculateProductPrice(
      { metal, purity, weight, makingChargePercent, additionalCharges },
      rates
    );

    res.json({
      success: true,
      estimate: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getRates,
  updateRates,
  calculatePrice,
  DEFAULT_RATES,
};
