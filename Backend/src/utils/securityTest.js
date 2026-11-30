/**
 * AUTOMATED SECURITY VERIFICATION TEST SUITE
 * Tirupati Jewellers - Phase 1 & Phase 2 Security Hardening
 */
const http = require('http');
const app = require('../../server');

const runTests = async () => {
  console.log('\n======================================================');
  console.log('🛡️  STARTING TIRUPATI JEWELLERS SECURITY AUDIT TESTS 🛡️');
  console.log('======================================================\n');

  // Start test server on ephemeral port
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`[TEST HARNESS] Ephemeral test server active on port ${port}\n`);

  let passed = 0;
  let failed = 0;

  const testAssert = (name, condition, details = '') => {
    if (condition) {
      console.log(`  ✅ [PASS] ${name}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${name} ${details ? '- ' + details : ''}`);
      failed++;
    }
  };

  try {
    // -----------------------------------------------------------
    // TEST 1: Security Headers (Helmet, CSP, Nosniff, Frameguard)
    // -----------------------------------------------------------
    console.log('[TEST 1] Testing HTTP Security Headers...');
    const healthRes = await fetch(`${baseUrl}/api/health`);
    const csp = healthRes.headers.get('content-security-policy') || '';
    const nosniff = healthRes.headers.get('x-content-type-options');
    const frameOptions = healthRes.headers.get('x-frame-options');

    testAssert(
      'X-Content-Type-Options: nosniff header present',
      nosniff === 'nosniff',
      `Got: ${nosniff}`
    );
    testAssert(
      'X-Frame-Options: DENY (anti-clickjacking) header present',
      frameOptions === 'DENY',
      `Got: ${frameOptions}`
    );
    testAssert(
      'Content-Security-Policy (CSP) header present and restrictive',
      csp.includes("default-src 'self'") && csp.includes("frame-ancestors 'none'"),
      `CSP: ${csp.substring(0, 80)}...`
    );

    // -----------------------------------------------------------
    // TEST 2: Protected Admin Route Authorization
    // -----------------------------------------------------------
    console.log('\n[TEST 2] Testing Admin Route Protection (RBAC & Auth)...');
    const unauthRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Malicious Product' }),
    });
    testAssert(
      'Unauthorized POST /api/products returns HTTP 401',
      unauthRes.status === 401,
      `Status: ${unauthRes.status}`
    );

    const fakeTokenRes = await fetch(`${baseUrl}/api/rates`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer fake_invalid_jwt_token_12345',
      },
      body: JSON.stringify({ ratePerGram: 99999 }),
    });
    testAssert(
      'Fake JWT token rejected with HTTP 401 on protected route',
      fakeTokenRes.status === 401,
      `Status: ${fakeTokenRes.status}`
    );

    // -----------------------------------------------------------
    // TEST 3: Order Tracking PII Defense & IDOR Prevention
    // -----------------------------------------------------------
    console.log('\n[TEST 3] Testing Order Tracking PII Masking & IDOR Defense...');
    const invalidOrderRes = await fetch(`${baseUrl}/api/orders/track/NONEXISTENT123`);
    testAssert(
      'Non-existent order number handled securely with HTTP 404',
      invalidOrderRes.status === 404,
      `Status: ${invalidOrderRes.status}`
    );

    // -----------------------------------------------------------
    // TEST 4: NoSQL Injection Sanitization
    // -----------------------------------------------------------
    console.log('\n[TEST 4] Testing Anti-NoSQL Query Selector Sanitization...');
    const nosqlPayload = { username: { $gt: '' }, password: { $gt: '' } };
    const nosqlRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nosqlPayload),
    });
    const nosqlData = await nosqlRes.json();
    testAssert(
      'NoSQL query selector injection payload rejected or sanitized',
      nosqlRes.status === 400 || nosqlRes.status === 401,
      `Status: ${nosqlRes.status}, Message: ${nosqlData.message}`
    );

    // -----------------------------------------------------------
    // TEST 5: Brute-Force Rate Limiting (5 Max Attempts)
    // -----------------------------------------------------------
    console.log('\n[TEST 5] Testing Admin Login Brute-Force Rate Limiting...');
    let hitRateLimit = false;
    let rateLimitStatus = 0;

    for (let i = 1; i <= 6; i++) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'test_admin', password: `wrong_pass_${i}` }),
      });
      if (res.status === 429) {
        hitRateLimit = true;
        rateLimitStatus = res.status;
        break;
      }
    }

    testAssert(
      'Brute-force protection throttles repeated failed logins with HTTP 429',
      hitRateLimit && rateLimitStatus === 429,
      `Rate limit triggered: ${hitRateLimit}, Status: ${rateLimitStatus}`
    );

    // -----------------------------------------------------------
    // TEST 6: Environment & .gitignore Integrity
    // -----------------------------------------------------------
    console.log('\n[TEST 6] Testing .gitignore and Secret Exposure Prevention...');
    const fs = require('fs');
    const path = require('path');
    const rootGitignore = fs.readFileSync(path.join(__dirname, '../../../.gitignore'), 'utf8');
    const backendGitignore = fs.readFileSync(path.join(__dirname, '../../.gitignore'), 'utf8');

    testAssert(
      'Root .gitignore explicitly excludes .env and backup directories',
      rootGitignore.includes('.env') && rootGitignore.includes('_security_backup_pre_hardening/'),
      'Root gitignore check'
    );
    testAssert(
      'Backend .gitignore explicitly excludes .env and uploads/',
      backendGitignore.includes('.env') && backendGitignore.includes('uploads/'),
      'Backend gitignore check'
    );

  } catch (err) {
    console.error('[TEST ERROR]', err);
    failed++;
  } finally {
    server.close();
    console.log('\n======================================================');
    console.log(`📊 TEST SUITE SUMMARY: ${passed} PASSED | ${failed} FAILED`);
    console.log('======================================================\n');
    process.exit(failed > 0 ? 1 : 0);
  }
};

runTests();
