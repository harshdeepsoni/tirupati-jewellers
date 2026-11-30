const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

async function clean() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tirupati_jewellers';
  console.log('Connecting to:', uri);
  await mongoose.connect(uri);

  // 1. Remove all fake/sample products from database
  const delProducts = await mongoose.connection.db.collection('products').deleteMany({});
  console.log(`Deleted all products: ${delProducts.deletedCount}`);

  // 2. Remove fake enquiries
  const delEnquiries = await mongoose.connection.db.collection('enquiries').deleteMany({});
  console.log(`Deleted enquiries: ${delEnquiries.deletedCount}`);

  // 3. Remove fake sample orders
  const delOrders = await mongoose.connection.db.collection('orders').deleteMany({});
  console.log(`Deleted orders: ${delOrders.deletedCount}`);

  // 4. Remove fake reviews
  const delReviews = await mongoose.connection.db.collection('reviews').deleteMany({});
  console.log(`Deleted reviews: ${delReviews.deletedCount}`);

  // 5. Reset analytics events
  const delEvents = await mongoose.connection.db.collection('analyticsevents').deleteMany({});
  console.log(`Reset analytics events: ${delEvents.deletedCount}`);

  // 6. Clean activity logs
  const delLogs = await mongoose.connection.db.collection('activitylogs').deleteMany({});
  console.log(`Cleared activity logs: ${delLogs.deletedCount}`);

  console.log('\n[SUCCESS] Entire store catalogue and data cleared! Ready for real items only.');
  process.exit(0);
}

clean().catch((err) => {
  console.error(err);
  process.exit(1);
});
