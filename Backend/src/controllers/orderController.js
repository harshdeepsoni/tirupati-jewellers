const Order = require('../models/Order');
const Rate = require('../models/Rate');
const { calculateProductPrice } = require('../utils/priceHelper');
const { DEFAULT_RATES } = require('./rateController');

// Helper to generate unique order number
const generateOrderNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `TJ-ORD-${dateStr}-${randomSuffix}`;
};

// @desc    Create new COD Order
// @route   POST /api/orders
// @access  Public
const createOrder = async (req, res) => {
  try {
    const { customer, items, paymentMethod = 'COD' } = req.body;

    if (!customer || !customer.fullName || !customer.phone || !customer.address || !customer.pincode) {
      return res.status(400).json({
        success: false,
        message: 'Please provide complete delivery details (Full name, phone, address, and pincode are required).',
      });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your shopping bag is empty. Please add at least one jewellery piece.',
      });
    }

    // Fetch active gold/silver rates to lock price at order placement
    let rates = await Rate.findOne().sort({ createdAt: -1 });
    if (!rates) rates = DEFAULT_RATES;

    let calculatedSubtotal = 0;
    let calculatedGst = 0;

    const processedItems = items.map((item) => {
      const quantity = Math.max(1, parseInt(item.quantity) || 1);
      const pricing = calculateProductPrice(
        {
          metal: item.metal || 'Gold',
          purity: item.purity || '22K',
          weight: item.weight || 10,
          makingChargePercent: item.makingChargePercent || 12,
          additionalCharges: item.additionalCharges || 0,
          fixedPrice: item.fixedPrice || null,
        },
        rates
      );

      const unitPrice = pricing.totalPrice;
      const itemTotal = unitPrice * quantity;
      
      calculatedSubtotal += pricing.subtotal * quantity;
      calculatedGst += pricing.gstAmount * quantity;

      return {
        productId: item.id || item.productId || item.sku || 'TJ-ITEM',
        name: item.name,
        metal: item.metal || 'Gold',
        purity: item.purity || '22K',
        weight: item.weight || 10,
        quantity,
        ratePerGramAtOrder: pricing.ratePerGram,
        unitPrice,
        totalPrice: itemTotal,
        image: item.image || item.images?.[0] || '',
      };
    });

    const subtotal = calculatedSubtotal;
    const gstAmount = calculatedGst;
    const totalAmount = subtotal + gstAmount; // Free insured express shipping

    const orderNumber = generateOrderNumber();

    const order = await Order.create({
      userId: req.user?._id || null,
      orderNumber,
      customer: {
        fullName: customer.fullName.trim(),
        phone: customer.phone.trim(),
        alternatePhone: customer.alternatePhone?.trim() || '',
        email: customer.email?.trim() || '',
        address: customer.address.trim(),
        city: customer.city?.trim() || 'Behror',
        state: customer.state?.trim() || 'Rajasthan',
        pincode: customer.pincode.trim(),
        notes: customer.notes || '',
      },
      items: processedItems,
      itemCount: processedItems.reduce((acc, it) => acc + it.quantity, 0),
      subtotal,
      gstPercent: 3,
      gstAmount,
      shippingFee: 0, // Free insured shipping
      totalAmount,
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      orderStatus: 'Pending Verification',
      history: [
        {
          status: 'Pending Verification',
          note: 'COD Order placed online. Awaiting showroom confirmation call/WhatsApp.',
          updatedAt: new Date(),
        },
      ],
    });

    // Create WhatsApp pre-filled confirmation text
    const whatsappText = encodeURIComponent(
      `Hello Tirupati Jewellers,\n\nI have placed a Cash on Delivery order on your website:\n• Order Number: ${orderNumber}\n• Customer: ${customer.fullName}\n• Phone: ${customer.phone}\n• Items: ${processedItems.length} jewellery piece(s)\n• Total Amount: ₹${totalAmount.toLocaleString('en-IN')}\n• Delivery Address: ${customer.address}, ${customer.city || ''} (${customer.pincode})\n\nPlease confirm my order.`
    );

    res.status(201).json({
      success: true,
      message: 'Cash on Delivery order placed successfully. Our team will verify your order shortly.',
      orderNumber,
      order,
      whatsappConfirmationUrl: `https://wa.me/919784332223?text=${whatsappText}`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Helper to mask sensitive customer PII for public tracking
const maskName = (name) => {
  if (!name || typeof name !== 'string') return '';
  const parts = name.trim().split(/\s+/);
  return parts
    .map((part) => (part.length <= 2 ? part[0] + '*' : part[0] + '*'.repeat(part.length - 2) + part[part.length - 1]))
    .join(' ');
};

const maskPhone = (phone) => {
  if (!phone || typeof phone !== 'string') return '';
  const clean = phone.replace(/\D/g, '');
  if (clean.length < 4) return '****';
  return clean.slice(0, 2) + '*'.repeat(clean.length - 4) + clean.slice(-2);
};

// @desc    Track order by Order Number (Public with PII Masking)
// @route   GET /api/orders/track/:query (or POST with { orderNumber, phone })
// @access  Public
const trackOrder = async (req, res) => {
  try {
    const rawQuery = req.params.query || req.body.orderNumber;
    const phoneAuth = (req.query.phone || req.body.phone || '').trim().replace(/\D/g, '');

    if (!rawQuery || typeof rawQuery !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Valid Order Number is required for tracking.',
      });
    }

    const orderNumber = rawQuery.trim().toUpperCase();

    // STRICT IDOR DEFENSE: Disallow phone-only enumeration. Always require exact Order Number.
    const order = await Order.findOne({ orderNumber });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'No order found with the provided Order Number.',
      });
    }

    // If caller provided customer phone for verification, verify match
    const orderCleanPhone = (order.customer.phone || '').replace(/\D/g, '');
    const isVerifiedPhone = phoneAuth && (orderCleanPhone === phoneAuth || orderCleanPhone.endsWith(phoneAuth));

    // Return sanitized tracking details with PII masking unless full verification matches
    const sanitizedOrder = {
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      itemCount: order.itemCount || (order.items ? order.items.length : 0),
      totalAmount: order.totalAmount,
      history: order.history || [],
      customer: {
        fullName: isVerifiedPhone ? order.customer.fullName : maskName(order.customer.fullName),
        city: order.customer.city,
        state: order.customer.state,
        pincode: order.customer.pincode ? `****${String(order.customer.pincode).slice(-2)}` : '',
        phone: maskPhone(order.customer.phone), // Always masked in public tracking
        // Full street address is never exposed in public tracking under any circumstances
        deliveryLocation: `${order.customer.city || ''}, ${order.customer.state || ''}`,
      },
      items: order.items.map((item) => ({
        name: item.name,
        metal: item.metal,
        purity: item.purity,
        weight: item.weight,
        quantity: item.quantity,
        image: item.image,
      })),
    };

    res.json({
      success: true,
      verified: Boolean(isVerifiedPhone),
      order: sanitizedOrder,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve order tracking information.',
    });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Protected (Admin)
const getAllOrders = async (req, res) => {
  try {
    const { status, paymentStatus, search, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status && status !== 'all') query.orderStatus = status;
    if (paymentStatus && paymentStatus !== 'all') query.paymentStatus = paymentStatus;

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'customer.fullName': { $regex: search, $options: 'i' } },
        { 'customer.phone': { $regex: search, $options: 'i' } },
        { 'customer.city': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const totalCount = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update order status or add admin note (Admin)
// @route   PUT /api/orders/:id/status
// @access  Protected (Admin)
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus, adminNotes, statusNote } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (orderStatus) {
      order.orderStatus = orderStatus;
      if (orderStatus === 'Order Confirmed') {
        order.verifiedByAdmin = true;
      }
      order.history.push({
        status: orderStatus,
        note: statusNote || `Status changed to ${orderStatus} by ${req.admin?.name || 'Admin'}`,
        updatedAt: new Date(),
      });
    }

    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (adminNotes !== undefined) order.adminNotes = adminNotes;

    await order.save();

    res.json({
      success: true,
      message: 'Order updated successfully.',
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get dashboard summary statistics (Admin)
// @route   GET /api/orders/stats/summary
// @access  Protected (Admin)
const getOrderStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ orderStatus: 'Pending Verification' });
    const confirmedOrders = await Order.countDocuments({ orderStatus: 'Order Confirmed' });
    const deliveredOrders = await Order.countDocuments({ orderStatus: 'Delivered' });

    // Revenue calculation
    const revenueAgg = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    res.json({
      success: true,
      stats: {
        totalOrders,
        pendingOrders,
        confirmedOrders,
        deliveredOrders,
        totalRevenue,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get orders placed by currently logged-in customer
// @route   GET /api/orders/my-orders
// @access  Protected (Customer)
const getMyOrders = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Please log in to view your orders.' });
    }

    const query = {
      $or: [
        { userId: user._id },
        ...(user.email ? [{ 'customer.email': user.email.toLowerCase() }] : []),
        ...(user.phone ? [{ 'customer.phone': user.phone }] : []),
      ],
    };

    const orders = await Order.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve orders.',
    });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  trackOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
};
