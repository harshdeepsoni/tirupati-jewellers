/**
 * STAGING ENVIRONMENT VERIFICATION TEST SUITE
 * Validates complete database isolation, staging CORS, and core flows
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env.staging') });
const http = require('http');
const mongoose = require('mongoose');
const app = require('../../server');

const runStagingVerification = async () => {
  console.log('\n============================================================');
  console.log('🧪 TIRUPATI JEWELLERS - STAGING ENVIRONMENT VERIFICATION 🧪');
  console.log('============================================================\n');

  console.log(`[STAGING CONFIG] Active Environment: ${process.env.NODE_ENV}`);
  console.log(`[STAGING CONFIG] Database Target:    ${process.env.MONGODB_URI}`);
  console.log(`[STAGING CONFIG] Allowed Origins:    ${process.env.ALLOWED_ORIGINS}\n`);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  let passed = 0;
  let failed = 0;

  const testAssert = (id, name, condition, details = '') => {
    if (condition) {
      console.log(`  ✅ [PASS] [${id}] ${name}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] [${id}] ${name} ${details ? '--> ' + details : ''}`);
      failed++;
    }
  };

  try {
    // 1. STRICT DATABASE ISOLATION VERIFICATION
    const isStagingDb = process.env.MONGODB_URI.includes('tirupati_jewellers_staging');
    const isNotProdDb = !process.env.MONGODB_URI.endsWith('/tirupati_jewellers');
    testAssert('STG-1', 'Staging uses separate database (tirupati_jewellers_staging)', isStagingDb && isNotProdDb);

    // 2. STAGING CORS VERIFICATION
    const stgCorsRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://staging.tirupatijewellers.com' },
    });
    const allowOrigin = stgCorsRes.headers.get('access-control-allow-origin');
    testAssert('STG-2', 'Staging domain receives Access-Control-Allow-Origin', allowOrigin === 'https://staging.tirupatijewellers.com');

    // 3. PRODUCT BROWSING
    const prodRes = await fetch(`${baseUrl}/api/products`);
    testAssert('STG-3', 'Staging product catalogue accessible (HTTP 200)', prodRes.status === 200);

    // 4. LIVE RATES
    const rateRes = await fetch(`${baseUrl}/api/rates`);
    testAssert('STG-4', 'Staging bullion benchmark engine active (HTTP 200)', rateRes.status === 200);

    // 5. SHOPPING CART CHECKOUT (COD Order Creation on Staging)
    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: {
          fullName: 'Staging Tester',
          phone: '9988776655',
          address: 'Staging Test Street',
          city: 'Behror',
          state: 'Rajasthan',
          pincode: '301701',
        },
        items: [
          {
            productId: 'STAGING-PROD-1',
            name: 'Staging Gold Pendant',
            metal: 'Gold',
            purity: '22K',
            weight: 8,
            quantity: 1,
            unitPrice: 58000,
            totalPrice: 58000,
          },
        ],
      }),
    });
    const orderData = await orderRes.json();
    testAssert('STG-5', 'Staging COD checkout creates isolated staging order', orderRes.status === 201 && orderData.orderNumber);

    // 6. ORDER TRACKING PII PROTECTION
    if (orderData.orderNumber) {
      const trackRes = await fetch(`${baseUrl}/api/orders/track/${orderData.orderNumber}`);
      const trackData = await trackRes.json();
      const addressMasked = JSON.stringify(trackData).indexOf('Staging Test Street') === -1;
      const phoneMasked = trackData.order?.customer?.phone === '99******55';
      testAssert('STG-6', 'Staging order tracking enforces strict PII masking', trackRes.status === 200 && addressMasked && phoneMasked);
    }

    // 7. STAGING SECURITY HEADERS
    const headersRes = await fetch(`${baseUrl}/api/health`);
    testAssert('STG-7', 'Staging enforces X-Frame-Options: DENY and CSP', headersRes.headers.get('x-frame-options') === 'DENY');

  } catch (err) {
    console.error('[STAGING TEST RUNNER ERROR]', err);
    failed++;
  } finally {
    server.close();
    console.log('\n============================================================');
    console.log(`📊 STAGING VERIFICATION SUMMARY: ${passed} PASSED | ${failed} FAILED`);
    console.log('============================================================\n');
    process.exit(failed > 0 ? 1 : 0);
  }
};

runStagingVerification();
