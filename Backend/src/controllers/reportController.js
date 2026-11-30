const Product = require('../models/Product');
const Order = require('../models/Order');
const Enquiry = require('../models/Enquiry');
const Rate = require('../models/Rate');
const ActivityLog = require('../models/ActivityLog');

// Helper to convert objects to CSV string
const convertToCSV = (headers, rows) => {
  const headerLine = headers.map((h) => `"${h.label}"`).join(',');
  const dataLines = rows.map((row) =>
    headers
      .map((h) => {
        let val = row[h.key];
        if (val === undefined || val === null) val = '';
        if (typeof val === 'object') val = JSON.stringify(val);
        return `"${String(val).replace(/"/g, '""')}"`;
      })
      .join(',')
  );
  return [headerLine, ...dataLines].join('\n');
};

// @desc    Download CSV reports
// @route   GET /api/reports/download/:type
// @access  Protected (Admin)
const downloadReport = async (req, res) => {
  try {
    const { type } = req.params;
    let csvData = '';
    let filename = `report_${type}_${Date.now()}.csv`;

    switch (type) {
      case 'products': {
        const products = await Product.find().sort({ createdAt: -1 });
        const headers = [
          { key: 'sku', label: 'SKU' },
          { key: 'name', label: 'Product Name' },
          { key: 'metal', label: 'Metal' },
          { key: 'purity', label: 'Purity' },
          { key: 'category', label: 'Category' },
          { key: 'weight', label: 'Weight (g)' },
          { key: 'makingChargePercent', label: 'Making %' },
          { key: 'stockQuantity', label: 'Stock Qty' },
          { key: 'inStock', label: 'In Stock' },
          { key: 'status', label: 'Status' },
          { key: 'viewsCount', label: 'Views' },
        ];
        csvData = convertToCSV(headers, products);
        filename = `tirupati_products_${new Date().toISOString().slice(0, 10)}.csv`;
        break;
      }

      case 'inventory': {
        const items = await Product.find().sort({ stockQuantity: 1 });
        const headers = [
          { key: 'sku', label: 'SKU' },
          { key: 'name', label: 'Product Name' },
          { key: 'category', label: 'Category' },
          { key: 'weight', label: 'Gross Weight' },
          { key: 'stockQuantity', label: 'Current Units' },
          { key: 'minStockAlert', label: 'Min Alert Threshold' },
          { key: 'inStock', label: 'Availability' },
        ];
        csvData = convertToCSV(headers, items);
        filename = `tirupati_inventory_${new Date().toISOString().slice(0, 10)}.csv`;
        break;
      }

      case 'orders': {
        const orders = await Order.find().sort({ createdAt: -1 });
        const flatOrders = orders.map((o) => ({
          orderNumber: o.orderNumber,
          customerName: o.customer?.fullName,
          phone: o.customer?.phone,
          city: o.customer?.city,
          pincode: o.customer?.pincode,
          itemsCount: o.itemCount,
          totalAmount: o.totalAmount,
          paymentMethod: o.paymentMethod,
          orderStatus: o.orderStatus,
          createdAt: new Date(o.createdAt).toLocaleString('en-IN'),
        }));
        const headers = [
          { key: 'orderNumber', label: 'Order Number' },
          { key: 'customerName', label: 'Customer' },
          { key: 'phone', label: 'Phone' },
          { key: 'city', label: 'City' },
          { key: 'pincode', label: 'Pincode' },
          { key: 'itemsCount', label: 'Items' },
          { key: 'totalAmount', label: 'Total (INR)' },
          { key: 'paymentMethod', label: 'Payment' },
          { key: 'orderStatus', label: 'Status' },
          { key: 'createdAt', label: 'Date' },
        ];
        csvData = convertToCSV(headers, flatOrders);
        filename = `tirupati_orders_${new Date().toISOString().slice(0, 10)}.csv`;
        break;
      }

      case 'enquiries': {
        const enquiries = await Enquiry.find().sort({ createdAt: -1 });
        const flatEnquiries = enquiries.map((e) => ({
          type: e.type,
          name: e.name,
          phone: e.phone,
          category: e.categoryInterest,
          message: e.message,
          status: e.status,
          date: new Date(e.createdAt).toLocaleString('en-IN'),
        }));
        const headers = [
          { key: 'type', label: 'Enquiry Type' },
          { key: 'name', label: 'Customer Name' },
          { key: 'phone', label: 'Phone' },
          { key: 'category', label: 'Interest' },
          { key: 'message', label: 'Customer Message' },
          { key: 'status', label: 'Status' },
          { key: 'date', label: 'Received At' },
        ];
        csvData = convertToCSV(headers, flatEnquiries);
        filename = `tirupati_enquiries_${new Date().toISOString().slice(0, 10)}.csv`;
        break;
      }

      case 'rates_history': {
        const rateDoc = await Rate.findOne().sort({ createdAt: -1 });
        const history = rateDoc?.history || [];
        const flatHistory = history.map((h) => ({
          metal: h.metal,
          purity: h.purity,
          ratePerGram: h.ratePerGram,
          changedBy: h.changedBy,
          source: h.source,
          date: new Date(h.timestamp).toLocaleString('en-IN'),
        }));
        const headers = [
          { key: 'metal', label: 'Metal' },
          { key: 'purity', label: 'Purity' },
          { key: 'ratePerGram', label: 'Rate/g (INR)' },
          { key: 'changedBy', label: 'Updated By' },
          { key: 'source', label: 'Source' },
          { key: 'date', label: 'Timestamp' },
        ];
        csvData = convertToCSV(headers, flatHistory);
        filename = `tirupati_rate_history_${new Date().toISOString().slice(0, 10)}.csv`;
        break;
      }

      default:
        return res.status(400).json({ success: false, message: `Unknown report type: ${type}` });
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvData);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { downloadReport };
