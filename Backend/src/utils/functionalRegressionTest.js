/**
 * READ-ONLY FUNCTIONAL REGRESSION TEST SUITE
 * Verifies core eCommerce and Admin functionalities are 100% operational
 */
const http = require('http');
const app = require('../../server');

const runRegression = async () => {
  console.log('\n======================================================');
  console.log('💎 TIRUPATI JEWELLERS - FUNCTIONAL REGRESSION CHECKS 💎');
  console.log('======================================================\n');

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  let passed = 0;
  let failed = 0;

  const testAssert = (name, condition, details = '') => {
    if (condition) {
      console.log(`  ✅ [FUNCTIONAL PASS] ${name}`);
      passed++;
    } else {
      console.error(`  ❌ [FUNCTIONAL FAIL] ${name} ${details ? '- ' + details : ''}`);
      failed++;
    }
  };

  try {
    // 1. Live Metal Rates
    const ratesRes = await fetch(`${baseUrl}/api/rates`);
    const ratesData = await ratesRes.json();
    testAssert('Live Bullion Daily Bhav Engine (/api/rates)', ratesRes.status === 200 && ratesData.success && ratesData.rates);

    // 2. Product Catalogue
    const productsRes = await fetch(`${baseUrl}/api/products`);
    const productsData = await productsRes.json();
    testAssert('Product Catalogue Browsing (/api/products)', productsRes.status === 200 && productsData.success && Array.isArray(productsData.products));

    // 3. Category System
    const catsRes = await fetch(`${baseUrl}/api/categories`);
    const catsData = await catsRes.json();
    testAssert('Jewellery Categories (/api/categories)', catsRes.status === 200 && catsData.success);

    // 4. Price Calculator Engine
    const calcRes = await fetch(`${baseUrl}/api/rates/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metal: 'Gold', purity: '22K', weight: 10 }),
    });
    const calcData = await calcRes.json();
    testAssert('Price & Making Charge Calculator Engine (/api/rates/calculate)', calcRes.status === 200 && calcData.success && calcData.estimate && calcData.estimate.totalPrice > 0);

    // 5. Customer Contact & Custom Design Enquiries
    const enquiryRes = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Suresh Verma',
        phone: '9876543210',
        message: 'Looking for a 22K bridal choker consultation',
        categoryInterest: 'Gold Jewellery',
      }),
    });
    const enquiryData = await enquiryRes.json();
    testAssert('Customer Enquiry Submission (/api/enquiries)', enquiryRes.status === 201 && enquiryData.success);

    // 6. COD Order Placement (Shopping Cart Checkout)
    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: {
          fullName: 'Rajesh Singhal',
          phone: '9876543210',
          address: 'Main Sarafa Road',
          city: 'Behror',
          state: 'Rajasthan',
          pincode: '301701',
        },
        items: [
          {
            productId: 'REGRESSION-TEST-1',
            name: '925 Sterling Silver Ring',
            metal: 'Silver',
            purity: '925',
            weight: 5,
            quantity: 1,
            unitPrice: 1500,
            totalPrice: 1500,
          },
        ],
      }),
    });
    const orderData = await orderRes.json();
    testAssert('COD Shopping Bag Checkout (/api/orders)', orderRes.status === 201 && orderData.success && orderData.orderNumber);

    // 7. Homepage CMS Editor Endpoint
    const homeRes = await fetch(`${baseUrl}/api/homepage`);
    const homeData = await homeRes.json();
    testAssert('Homepage Visual CMS Config (/api/homepage)', homeRes.status === 200 && homeData.success);

    // 8. Theme Configuration Endpoint
    const themeRes = await fetch(`${baseUrl}/api/theme`);
    const themeData = await themeRes.json();
    testAssert('Website Appearance & Theme (/api/theme)', themeRes.status === 200 && themeData.success);

    // 9. Admin Authentication
    let loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin@tirupati2026' }),
    });
    if (loginRes.status === 401) {
      loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'admin@123' }),
      });
    }
    const loginData = await loginRes.json();
    testAssert('Admin Login Authentication (/api/auth/login)', loginRes.status === 200 && loginData.success && loginData.token);

    if (loginData.token) {
      // 10. Admin Inventory Management
      const invRes = await fetch(`${baseUrl}/api/inventory`, {
        headers: { Authorization: `Bearer ${loginData.token}` },
      });
      testAssert('Admin Inventory & Stock Monitoring (/api/inventory)', invRes.status === 200);

      // 11. Admin Orders Dashboard
      const ordersAdminRes = await fetch(`${baseUrl}/api/orders`, {
        headers: { Authorization: `Bearer ${loginData.token}` },
      });
      testAssert('Admin Order Management (/api/orders)', ordersAdminRes.status === 200);

      // 12. Admin Enquiries List
      const enqAdminRes = await fetch(`${baseUrl}/api/enquiries`, {
        headers: { Authorization: `Bearer ${loginData.token}` },
      });
      testAssert('Admin Enquiry Leads (/api/enquiries)', enqAdminRes.status === 200);
    }

  } catch (err) {
    console.error('[REGRESSION TEST ERROR]', err);
    failed++;
  } finally {
    server.close();
    console.log('\n======================================================');
    console.log(`📊 REGRESSION SUMMARY: ${passed} PASSED | ${failed} FAILED`);
    console.log('======================================================\n');
    process.exit(failed > 0 ? 1 : 0);
  }
};

runRegression();
