const AnalyticsEvent = require('../models/AnalyticsEvent');
const SearchLog = require('../models/SearchLog');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Enquiry = require('../models/Enquiry');
const ActivityLog = require('../models/ActivityLog');

// Helper to calculate date range
const getDateRangeFilter = (filterKey, customStart, customEnd) => {
  const now = new Date();
  let startDate = new Date();

  switch (filterKey) {
    case 'today':
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'yesterday': {
      startDate.setDate(now.getDate() - 1);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(startDate);
      endDate.setHours(23, 59, 59, 999);
      return { $gte: startDate, $lte: endDate };
    }
    case '7d':
      startDate.setDate(now.getDate() - 7);
      break;
    case '30d':
      startDate.setDate(now.getDate() - 30);
      break;
    case '90d':
      startDate.setDate(now.getDate() - 90);
      break;
    case 'custom':
      if (customStart && customEnd) {
        return { $gte: new Date(customStart), $lte: new Date(customEnd) };
      }
      startDate.setDate(now.getDate() - 30);
      break;
    default:
      startDate.setDate(now.getDate() - 30);
  }

  return { $gte: startDate, $lte: now };
};

// @desc    Track public analytics event (privacy respecting)
// @route   POST /api/analytics/track
// @access  Public
const trackEvent = async (req, res) => {
  try {
    const { type, path, productId, productName, categorySlug, visitorId, deviceType } = req.body;

    if (!type || !visitorId) {
      return res.status(400).json({ success: false, message: 'Type and visitorId required' });
    }

    // Ignore admin browsing so it does not pollute real customer traffic data
    if (path && path.startsWith('/admin')) {
      return res.status(200).json({ success: true, message: 'Admin visit excluded from public analytics' });
    }

    const event = await AnalyticsEvent.create({
      type,
      path: path || '/',
      productId: productId || '',
      productName: productName || '',
      categorySlug: categorySlug || '',
      visitorId,
      deviceType: deviceType || 'desktop',
      browser: req.headers['user-agent'] ? req.headers['user-agent'].slice(0, 60) : 'Unknown',
      referrer: req.headers['referer'] || '',
      timestamp: new Date(),
    });

    // If product view, increment product viewsCount
    if (type === 'product_view' && productId) {
      await Product.findOneAndUpdate(
        { $or: [{ sku: productId }, { _id: productId.match(/^[0-9a-fA-F]{24}$/) ? productId : null }] },
        { $inc: { viewsCount: 1 } }
      );
    }

    res.status(201).json({ success: true, eventId: event._id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Track search keyword query
// @route   POST /api/analytics/search-log
// @access  Public
const trackSearch = async (req, res) => {
  try {
    const { query, resultsCount, visitorId, clickedProductSku } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({ success: false, message: 'Query required' });
    }

    await SearchLog.create({
      query: query.trim().toLowerCase(),
      resultsCount: parseInt(resultsCount) || 0,
      visitorId: visitorId || '',
      clickedProductSku: clickedProductSku || '',
      timestamp: new Date(),
    });

    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard overview analytics with date filters
// @route   GET /api/analytics/dashboard
// @access  Protected (Admin)
const getDashboardAnalytics = async (req, res) => {
  try {
    const { dateFilter = '30d', customStart, customEnd } = req.query;
    const timeRange = getDateRangeFilter(dateFilter, customStart, customEnd);

    // 1. Visitor Stats (Excluding any admin paths)
    const eventQuery = { 
      timestamp: timeRange,
      path: { $not: /^\/admin/i }
    };
    const totalEvents = await AnalyticsEvent.countDocuments(eventQuery);
    const pageViews = await AnalyticsEvent.countDocuments({ ...eventQuery, type: 'page_view' });
    const productViews = await AnalyticsEvent.countDocuments({ ...eventQuery, type: 'product_view' });
    const whatsappClicks = await AnalyticsEvent.countDocuments({ ...eventQuery, type: 'whatsapp_click' });

    // Unique visitors
    const uniqueVisitorsAgg = await AnalyticsEvent.distinct('visitorId', eventQuery);
    const uniqueVisitors = uniqueVisitorsAgg.length;

    // Device breakdown
    const devicesAgg = await AnalyticsEvent.aggregate([
      { $match: eventQuery },
      { $group: { _id: '$deviceType', count: { $sum: 1 } } },
    ]);
    const devices = {};
    devicesAgg.forEach((d) => {
      devices[d._id || 'desktop'] = d.count;
    });

    // 2. Product Stats
    const totalProducts = await Product.countDocuments();
    const publishedProducts = await Product.countDocuments({ status: 'published' });
    const draftProducts = await Product.countDocuments({ status: 'draft' });
    const outOfStockProducts = await Product.countDocuments({ inStock: false });

    // Top viewed products & all product views tracker
    const topProducts = await Product.find()
      .sort({ viewsCount: -1 })
      .limit(6)
      .select('sku name metal purity weight viewsCount thumbnailImage images stockQuantity');

    const allProductViews = await Product.find()
      .sort({ viewsCount: -1 })
      .select('sku name metal category purity weight viewsCount thumbnailImage images fixedPrice estimatedPrice inStock');

    // Recent visitor events ("kis kis ne visit kiya site ko")
    const recentVisitors = await AnalyticsEvent.find()
      .sort({ timestamp: -1 })
      .limit(50)
      .select('type path productName categorySlug visitorId deviceType browser timestamp');

    // 3. Enquiries & Orders in Range
    const totalEnquiries = await Enquiry.countDocuments({ createdAt: timeRange });
    const totalOrders = await Order.countDocuments({ createdAt: timeRange });
    const pendingOrders = await Order.countDocuments({ orderStatus: 'Pending Verification' });

    // Recent Enquiries
    const recentEnquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(5);

    // Recent Activities
    const recentActivities = await ActivityLog.find().sort({ timestamp: -1 }).limit(8);

    // 4. Daily Trends for Charts
    const dailyEventsAgg = await AnalyticsEvent.aggregate([
      { $match: eventQuery },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          views: { $sum: 1 },
          uniqueVisitors: { $addToSet: '$visitorId' },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: '$_id',
          views: 1,
          uniqueVisitors: { $size: '$uniqueVisitors' },
        },
      },
    ]);

    res.json({
      success: true,
      timeRange: { dateFilter, start: timeRange.$gte, end: timeRange.$lte },
      metrics: {
        totalVisitors: totalEvents,
        uniqueVisitors,
        totalPageViews: pageViews,
        totalProductViews: productViews,
        totalWhatsAppClicks: whatsappClicks,
        totalEnquiries,
        totalOrders,
        pendingOrders,
        products: {
          total: totalProducts,
          published: publishedProducts,
          draft: draftProducts,
          outOfStock: outOfStockProducts,
        },
      },
      devices,
      charts: {
        dailyTrends: dailyEventsAgg,
      },
      topProducts,
      allProductViews,
      recentVisitors,
      recentEnquiries,
      recentActivities,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get search analytics & keywords
// @route   GET /api/analytics/search
// @access  Protected (Admin)
const getSearchAnalytics = async (req, res) => {
  try {
    const { dateFilter = '30d', customStart, customEnd } = req.query;
    const timeRange = getDateRangeFilter(dateFilter, customStart, customEnd);

    const matchQuery = { timestamp: timeRange };

    const topKeywords = await SearchLog.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$query',
          count: { $sum: 1 },
          lastSearched: { $max: '$timestamp' },
          avgResults: { $avg: '$resultsCount' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 25 },
    ]);

    const zeroResultSearches = await SearchLog.aggregate([
      { $match: { ...matchQuery, resultsCount: 0 } },
      {
        $group: {
          _id: '$query',
          count: { $sum: 1 },
          lastSearched: { $max: '$timestamp' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 15 },
    ]);

    const totalSearches = await SearchLog.countDocuments(matchQuery);

    res.json({
      success: true,
      totalSearches,
      topKeywords,
      zeroResultSearches,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  trackEvent,
  trackSearch,
  getDashboardAnalytics,
  getSearchAnalytics,
};
