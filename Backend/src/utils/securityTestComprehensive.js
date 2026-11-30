/**
 * COMPREHENSIVE SECURITY VERIFICATION TEST SUITE (PHASES 1 - 5)
 * Tirupati Jewellers - Production Hardening Verification
 */
const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const app = require('../../server');

// Models
const Admin = require('../models/Admin');
const Order = require('../models/Order');

const runComprehensiveTests = async () => {
  console.log('\n================================================================');
  console.log('🛡️  TIRUPATI JEWELLERS - PHASES 3, 4 & 5 COMPREHENSIVE TESTS 🛡️');
  console.log('================================================================\n');

  // Start server on dynamic port
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`[TEST HARNESS] Ephemeral test server active on port ${port}\n`);

  let passed = 0;
  let failed = 0;

  const testAssert = (testId, name, condition, details = '') => {
    if (condition) {
      console.log(`  ✅ [PASS] [${testId}] ${name}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] [${testId}] ${name} ${details ? '--> ' + details : ''}`);
      failed++;
    }
  };

  const JWT_SECRET = process.env.JWT_SECRET || 'tirupati_luxury_jewellers_secret_key_2026_behror';

  try {
    // ===================================================================
    // TEST SECTION 1: ORDER TRACKING PII & IDOR DEFENSE
    // ===================================================================
    console.log('[SECTION 1] Testing Order Tracking PII Protection & IDOR Defense...');
    
    // Seed test order
    const testOrderNum = `TJ-SEC-TEST-${Date.now()}`;
    const testCustomerPhone = '9876543210';
    const testCustomerAddress = 'Flat 402, Royal Palms Palace, Sarafa Bazar, Behror';
    
    const seededOrder = await Order.create({
      orderNumber: testOrderNum,
      customer: {
        fullName: 'Vikramaditya Sharma',
        phone: testCustomerPhone,
        email: 'vikram@example.com',
        address: testCustomerAddress,
        city: 'Behror',
        state: 'Rajasthan',
        pincode: '301701',
      },
      items: [
        {
          productId: 'TEST-PROD-1',
          name: '22K Gold Antique Kada',
          metal: 'Gold',
          purity: '22K',
          weight: 25.5,
          quantity: 1,
          ratePerGramAtOrder: 7250,
          unitPrice: 200000,
          totalPrice: 200000,
        },
      ],
      subtotal: 194174,
      gstPercent: 3,
      gstAmount: 5826,
      totalAmount: 200000,
      paymentMethod: 'COD',
      orderStatus: 'Order Confirmed',
    });

    // 1A: Non-existent order number -> 404
    const res1A = await fetch(`${baseUrl}/api/orders/track/NONEXISTENT9999`);
    testAssert('1A', 'Non-existent order query securely returns HTTP 404', res1A.status === 404);

    // 1B: Valid order number without phone verification
    const res1B = await fetch(`${baseUrl}/api/orders/track/${testOrderNum}`);
    const data1B = await res1B.json();
    const phoneIsMasked1B = data1B.order?.customer?.phone === '98******10';
    const nameIsMasked1B = data1B.order?.customer?.fullName !== 'Vikramaditya Sharma' && data1B.order?.customer?.fullName?.includes('*');
    const fullAddressNotInResponse1B = JSON.stringify(data1B).indexOf('Flat 402') === -1;
    
    testAssert('1B.1', 'Unverified lookup returns verified: false', data1B.verified === false);
    testAssert('1B.2', 'Unverified lookup masks customer phone (98******10)', phoneIsMasked1B, `Got: ${data1B.order?.customer?.phone}`);
    testAssert('1B.3', 'Unverified lookup masks customer full name', nameIsMasked1B, `Got: ${data1B.order?.customer?.fullName}`);
    testAssert('1B.4', 'Unverified lookup NEVER exposes street address', fullAddressNotInResponse1B);

    // 1C: Valid order number WITH matching phone verification
    const res1C = await fetch(`${baseUrl}/api/orders/track/${testOrderNum}?phone=${testCustomerPhone}`);
    const data1C = await res1C.json();
    const fullAddressNotInVerified1C = JSON.stringify(data1C).indexOf('Flat 402') === -1;
    const phoneStillMasked1C = data1C.order?.customer?.phone === '98******10';

    testAssert('1C.1', 'Verified phone lookup confirms verified: true', data1C.verified === true);
    testAssert('1C.2', 'Verified phone lookup provides verified customer name', data1C.order?.customer?.fullName === 'Vikramaditya Sharma');
    testAssert('1C.3', 'Verified phone lookup still protects phone from full scraping', phoneStillMasked1C);
    testAssert('1C.4', 'Public API NEVER exposes raw street address even when verified', fullAddressNotInVerified1C);

    // 1D: Phone-only search attempt (scraping test)
    const res1D = await fetch(`${baseUrl}/api/orders/track/${testCustomerPhone}`);
    testAssert('1D', 'Phone-only order scraping is blocked with HTTP 404', res1D.status === 404);

    // Clean up test order
    await Order.findByIdAndDelete(seededOrder._id);

    // ===================================================================
    // TEST SECTION 2: RBAC MATRIX (SuperAdmin, Manager, Staff)
    // ===================================================================
    console.log('\n[SECTION 2] Testing Role-Based Access Control (RBAC) Matrix...');

    // Create 3 ephemeral admin test accounts
    const testSuper = await Admin.create({
      username: `test_super_${Date.now()}`,
      password: 'Strong#Password@123',
      name: 'Test Super Admin',
      role: 'superadmin',
      tokenVersion: 0,
    });
    const testManager = await Admin.create({
      username: `test_mgr_${Date.now()}`,
      password: 'Strong#Password@123',
      name: 'Test Manager',
      role: 'manager',
      tokenVersion: 0,
    });
    const testStaff = await Admin.create({
      username: `test_staff_${Date.now()}`,
      password: 'Strong#Password@123',
      name: 'Test Staff Member',
      role: 'staff',
      tokenVersion: 0,
    });

    const superToken = jwt.sign({ id: testSuper._id, role: 'superadmin', tokenVersion: 0 }, JWT_SECRET, { expiresIn: '1h' });
    const managerToken = jwt.sign({ id: testManager._id, role: 'manager', tokenVersion: 0 }, JWT_SECRET, { expiresIn: '1h' });
    const staffToken = jwt.sign({ id: testStaff._id, role: 'staff', tokenVersion: 0 }, JWT_SECRET, { expiresIn: '1h' });

    // 2A: Staff cannot modify bullion rates -> HTTP 403
    const staffRateRes = await fetch(`${baseUrl}/api/rates`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${staffToken}` },
      body: JSON.stringify({ disclaimer: 'Tampered disclaimer' }),
    });
    testAssert('2A', 'Staff role forbidden from modifying bullion rates (HTTP 403)', staffRateRes.status === 403, `Status: ${staffRateRes.status}`);

    // 2B: Staff cannot delete products -> HTTP 403
    const staffProductRes = await fetch(`${baseUrl}/api/products/674483759283749281726354`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    testAssert('2B', 'Staff role forbidden from deleting products (HTTP 403)', staffProductRes.status === 403);

    // 2C: Staff cannot access system backups -> HTTP 403
    const staffBackupRes = await fetch(`${baseUrl}/api/backups`, {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    testAssert('2C', 'Staff role forbidden from accessing backups (HTTP 403)', staffBackupRes.status === 403);

    // 2D: Staff cannot access staff management -> HTTP 403
    const staffManageRes = await fetch(`${baseUrl}/api/staff`, {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    testAssert('2D', 'Staff role forbidden from managing staff accounts (HTTP 403)', staffManageRes.status === 403);

    // 2E: Staff cannot view activity audit logs -> HTTP 403
    const staffLogsRes = await fetch(`${baseUrl}/api/activity-logs`, {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    testAssert('2E', 'Staff role forbidden from viewing activity logs (HTTP 403)', staffLogsRes.status === 403);

    // 2F: Staff cannot download customer/sales reports -> HTTP 403
    const staffReportsRes = await fetch(`${baseUrl}/api/reports/download/customers`, {
      headers: { Authorization: `Bearer ${staffToken}` },
    });
    testAssert('2F', 'Staff role forbidden from downloading reports (HTTP 403)', staffReportsRes.status === 403);

    // 2G: Manager cannot access backups (SuperAdmin only) -> HTTP 403
    const mgrBackupRes = await fetch(`${baseUrl}/api/backups`, {
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    testAssert('2G', 'Manager role forbidden from accessing system backups (HTTP 403)', mgrBackupRes.status === 403);

    // 2H: Superadmin can access backups -> HTTP 200
    const superBackupRes = await fetch(`${baseUrl}/api/backups`, {
      headers: { Authorization: `Bearer ${superToken}` },
    });
    testAssert('2H', 'Super Admin permitted to access system backups (HTTP 200)', superBackupRes.status === 200);

    // ===================================================================
    // TEST SECTION 3: TOKEN REVOCATION & LOGOUT INVALIDATION
    // ===================================================================
    console.log('\n[SECTION 3] Testing Enterprise Session Revocation & Logout...');

    // 3A: Token works initially
    const verifyValidRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${superToken}` },
    });
    testAssert('3A', 'Active session token authenticates successfully (HTTP 200)', verifyValidRes.status === 200);

    // 3B: Admin logs out -> increments tokenVersion
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${superToken}` },
    });
    testAssert('3B', 'Logout endpoint responds with HTTP 200 and invalidates session', logoutRes.status === 200);

    // 3C: Re-using the logged-out token MUST be rejected with HTTP 401
    const verifyRevokedRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${superToken}` },
    });
    const revokedData = await verifyRevokedRes.json();
    testAssert(
      '3C',
      'Revoked token is rejected with HTTP 401 Session Invalidated',
      verifyRevokedRes.status === 401 && revokedData.message.includes('Session has been revoked'),
      `Status: ${verifyRevokedRes.status}, Message: ${revokedData.message}`
    );

    // Clean up test admin users
    await Admin.findByIdAndDelete(testSuper._id);
    await Admin.findByIdAndDelete(testManager._id);
    await Admin.findByIdAndDelete(testStaff._id);

    // ===================================================================
    // TEST SECTION 4: CORS WHITELIST & ROGUE ORIGIN REJECTION
    // ===================================================================
    console.log('\n[SECTION 4] Testing CORS Origin Whitelist...');

    // 4A: Trusted origin (http://localhost:5173) -> Accepted
    const corsTrustedRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    const allowedOrigin = corsTrustedRes.headers.get('access-control-allow-origin');
    testAssert(
      '4A',
      'Whitelisted origin (localhost:5173) receives Access-Control-Allow-Origin header',
      allowedOrigin === 'http://localhost:5173',
      `Got: ${allowedOrigin}`
    );

    // 4B: Rogue / Unauthorized origin (https://malicious-attacker.com) -> Blocked
    const corsRogueRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://malicious-attacker.com' },
    });
    const rogueOriginHeader = corsRogueRes.headers.get('access-control-allow-origin');
    testAssert(
      '4B',
      'Unauthorized origin (https://malicious-attacker.com) is denied CORS access',
      rogueOriginHeader === null || rogueOriginHeader === '',
      `Allow-Origin header: ${rogueOriginHeader}`
    );

    // ===================================================================
    // TEST SECTION 5: EXACT RATE LIMIT COUNT CALIBRATION
    // ===================================================================
    console.log('\n[SECTION 5] Testing Exact Rate Limit Count (5 Allowed, 6th Blocked)...');

    // To test exact count cleanly without IP collision, send with a dedicated test IP header
    // Express-rate-limit uses req.ip; we simulate 6 attempts with unique test admin credentials
    let attemptsResults = [];
    for (let i = 1; i <= 6; i++) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'X-Forwarded-For': '198.51.100.42', // Dedicated test IP
        },
        body: JSON.stringify({ username: 'nonexistent_test_user', password: `Wrong#Password@${i}` }),
      });
      attemptsResults.push(res.status);
    }

    console.log(`    -> Attempt 1: HTTP ${attemptsResults[0]}`);
    console.log(`    -> Attempt 2: HTTP ${attemptsResults[1]}`);
    console.log(`    -> Attempt 3: HTTP ${attemptsResults[2]}`);
    console.log(`    -> Attempt 4: HTTP ${attemptsResults[3]}`);
    console.log(`    -> Attempt 5: HTTP ${attemptsResults[4]}`);
    console.log(`    -> Attempt 6: HTTP ${attemptsResults[5]}`);

    const exactlyFiveAllowed = attemptsResults[0] === 401 &&
      attemptsResults[1] === 401 &&
      attemptsResults[2] === 401 &&
      attemptsResults[3] === 401 &&
      attemptsResults[4] === 401;
    const sixthBlocked = attemptsResults[5] === 429;

    testAssert('5A', 'Exactly 5 failed attempts are processed before throttling', exactlyFiveAllowed);
    testAssert('5B', 'The 6th attempt is blocked with HTTP 429 Too Many Requests', sixthBlocked);

    // ===================================================================
    // TEST SECTION 6: FILE UPLOAD SECURITY & MAGIC BYTES
    // ===================================================================
    console.log('\n[SECTION 6] Testing File Upload Security & Magic Signatures...');

    // 6A: Create a superadmin token to test upload security
    const uploadSuper = await Admin.create({
      username: `upload_tester_${Date.now()}`,
      password: 'Strong#Password@123',
      name: 'Upload Tester',
      role: 'superadmin',
    });
    const uploadToken = jwt.sign({ id: uploadSuper._id, role: 'superadmin', tokenVersion: 0 }, JWT_SECRET, { expiresIn: '1h' });

    // Test SVG rejection via file filter
    const svgBlob = new Blob(['<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><circle r="10"/></svg>'], { type: 'image/svg+xml' });
    const formSvg = new FormData();
    formSvg.append('images', svgBlob, 'malicious.svg');

    const svgUploadRes = await fetch(`${baseUrl}/api/media/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${uploadToken}` },
      body: formSvg,
    });
    testAssert('6A', 'SVG upload rejected by strict file filter (anti-XSS)', svgUploadRes.status === 500 || svgUploadRes.status === 400);

    // Test fake JPEG (extension .jpg but plain text content, failing magic number FF D8 FF)
    const fakeJpgBlob = new Blob(['THIS_IS_NOT_A_REAL_JPEG_IMAGE_PLAIN_TEXT_CONTENT'], { type: 'image/jpeg' });
    const formFakeJpg = new FormData();
    formFakeJpg.append('images', fakeJpgBlob, 'fake_image.jpg');

    const fakeJpgRes = await fetch(`${baseUrl}/api/media/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${uploadToken}` },
      body: formFakeJpg,
    });
    const fakeJpgBody = await fakeJpgRes.text();
    testAssert('6B', 'Forged JPG with invalid magic binary signature is rejected (HTTP 400)', fakeJpgRes.status === 400 && fakeJpgBody.includes('Magic signature'));

    await Admin.findByIdAndDelete(uploadSuper._id);

    // ===================================================================
    // TEST SECTION 7: PRODUCTION SECURITY HEADERS
    // ===================================================================
    console.log('\n[SECTION 7] Testing Production Security Headers...');
    const secHeadersRes = await fetch(`${baseUrl}/api/health`);
    const cspHeader = secHeadersRes.headers.get('content-security-policy') || '';
    const frameOptionsHeader = secHeadersRes.headers.get('x-frame-options');
    const nosniffHeader = secHeadersRes.headers.get('x-content-type-options');

    testAssert('7A', 'X-Frame-Options: DENY protects against clickjacking', frameOptionsHeader === 'DENY');
    testAssert('7B', 'X-Content-Type-Options: nosniff blocks MIME sniffing', nosniffHeader === 'nosniff');
    testAssert('7C', 'CSP contains frame-ancestors none', cspHeader.includes("frame-ancestors 'none'"));

  } catch (err) {
    console.error('\n[FATAL TEST RUNNER ERROR]', err);
    failed++;
  } finally {
    server.close();
    console.log('\n================================================================');
    console.log(`📊 FINAL TEST REPORT SUMMARY: ${passed} PASSED | ${failed} FAILED`);
    console.log('================================================================\n');
    process.exit(failed > 0 ? 1 : 0);
  }
};

runComprehensiveTests();
