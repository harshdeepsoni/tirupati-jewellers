const nodemailer = require('nodemailer');
const path = require('path');
const Subscriber = require('../models/Subscriber');
const Media = require('../models/Media');

// Configure Email Transporter (Direct SMTP fallback for local dev or paid servers)
const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (user && pass) {
    if ((host && host.includes('gmail')) || (user && user.includes('gmail.com'))) {
      return nodemailer.createTransport({
        service: 'gmail',
        pool: true,
        maxConnections: 5,
        maxMessages: 100,
        auth: { user, pass },
        tls: { rejectUnauthorized: false },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 10000,
      });
    }

    return nodemailer.createTransport({
      host: host || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: parseInt(process.env.SMTP_PORT) === 465,
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
      auth: { user, pass },
      tls: {
        rejectUnauthorized: false,
      },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    });
  }
  return null;
};

const getRelayUrl = () => {
  if (process.env.MAIL_RELAY_URL) return process.env.MAIL_RELAY_URL.trim();
  const baseClient = (process.env.CLIENT_URL || 'https://www.tirupatijewellers.online').replace(/\/+$/, '');
  const normalizedBase =
    baseClient === 'https://tirupatijewellers.online'
      ? 'https://www.tirupatijewellers.online'
      : baseClient;
  return `${normalizedBase}/api/send-mail`;
};

/**
 * Unified HTTPS-first Email Dispatcher:
 * Render Free Tier blocks outbound SMTP ports 25/465/587, so we check HTTPS (port 443)
 * providers first before falling back to direct SMTP.
 */
const dispatchEmails = async (messages, defaultFromName = 'Tirupati Jewellers, Behror') => {
  if (!messages || messages.length === 0) {
    return { success: true, sent: 0, failed: 0, provider: 'none' };
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const defaultReplyTo = process.env.SMTP_REPLY_TO || process.env.STORE_EMAIL || smtpUser || 'tirupatijewellers45@gmail.com';

  // 1. Brevo HTTP API (Port 443 - Free 300/day, works on Render Free Tier)
  if (process.env.BREVO_API_KEY) {
    const senderEmail = process.env.BREVO_SENDER_EMAIL || smtpUser || process.env.STORE_EMAIL || 'tirupatijewellers45@gmail.com';
    const results = await Promise.allSettled(
      messages.map(async (msg) => {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-key': process.env.BREVO_API_KEY.trim(),
          },
          body: JSON.stringify({
            sender: { name: defaultFromName, email: senderEmail },
            to: [{ email: msg.to }],
            replyTo: { email: msg.replyTo || defaultReplyTo },
            subject: msg.subject,
            htmlContent: msg.html,
            textContent: msg.text || undefined,
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`Brevo ${res.status}: ${errText}`);
        }
        return true;
      })
    );
    const sent = results.filter((r) => r.status === 'fulfilled').length;
    const firstErr = results.find((r) => r.status === 'rejected')?.reason?.message;
    console.log(`[NotificationService/Brevo] ${sent}/${messages.length} sent.${firstErr ? ' First error: ' + firstErr : ''}`);
    return {
      success: sent > 0,
      sent,
      failed: messages.length - sent,
      provider: 'brevo',
      error: sent === 0 ? firstErr : undefined,
    };
  }

  // 2. Resend HTTP API (Port 443 - Works on Render Free Tier)
  if (process.env.RESEND_API_KEY) {
    const fromHeader = process.env.RESEND_FROM || `${defaultFromName} <onboarding@resend.dev>`;
    const results = await Promise.allSettled(
      messages.map(async (msg) => {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
          },
          body: JSON.stringify({
            from: fromHeader,
            to: [msg.to],
            reply_to: msg.replyTo || defaultReplyTo,
            subject: msg.subject,
            html: msg.html,
            text: msg.text || undefined,
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`Resend ${res.status}: ${errText}`);
        }
        return true;
      })
    );
    const sent = results.filter((r) => r.status === 'fulfilled').length;
    const firstErr = results.find((r) => r.status === 'rejected')?.reason?.message;
    console.log(`[NotificationService/Resend] ${sent}/${messages.length} sent.${firstErr ? ' First error: ' + firstErr : ''}`);
    return {
      success: sent > 0,
      sent,
      failed: messages.length - sent,
      provider: 'resend',
      error: sent === 0 ? firstErr : undefined,
    };
  }

  // 3. Google Apps Script Web App Webhook (Port 443 - Uses user's own Gmail directly)
  if (process.env.GOOGLE_SCRIPT_MAIL_URL) {
    try {
      const res = await fetch(process.env.GOOGLE_SCRIPT_MAIL_URL.trim(), {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          secret: process.env.GOOGLE_SCRIPT_MAIL_SECRET || '',
          fromName: defaultFromName,
          replyTo: defaultReplyTo,
          messages: messages.map((m) => ({
            to: m.to,
            subject: m.subject,
            html: m.html,
            text: m.text || '',
          })),
        }),
        signal: AbortSignal.timeout(12000),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success !== false) {
        const sent = typeof json.sent === 'number' ? json.sent : messages.length;
        console.log(`[NotificationService/GoogleScript] ${sent}/${messages.length} sent.`);
        return { success: sent > 0, sent, failed: messages.length - sent, provider: 'google_script' };
      }
      return {
        success: false,
        sent: 0,
        failed: messages.length,
        provider: 'google_script',
        error: json.message || `Google Script relay failed (${res.status})`,
      };
    } catch (err) {
      console.error('[NotificationService/GoogleScript Error]:', err.message);
      return { success: false, sent: 0, failed: messages.length, provider: 'google_script', error: err.message };
    }
  }

  // 4. Vercel Serverless Mail Relay (Port 443 Render -> Vercel -> Gmail SMTP 465)
  if (process.env.MAIL_RELAY_SECRET) {
    try {
      const relayUrl = getRelayUrl();
      const res = await fetch(relayUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'application/json',
          'x-relay-secret': process.env.MAIL_RELAY_SECRET.trim(),
        },
        body: JSON.stringify({
          smtp: smtpUser && smtpPass ? {
            user: smtpUser,
            pass: smtpPass,
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || '465',
          } : undefined,
          messages: messages.map((m) => ({
            from: `"${defaultFromName}" <${smtpUser || 'tirupatijewellers45@gmail.com'}>`,
            to: m.to,
            replyTo: m.replyTo || defaultReplyTo,
            subject: m.subject,
            text: m.text,
            html: m.html,
            headers: m.headers,
            attachments: m.attachments,
          })),
        }),
        signal: AbortSignal.timeout(15000),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        console.log(`[NotificationService/VercelRelay] ${json.sent}/${messages.length} sent via ${relayUrl}.`);
        return { success: true, sent: json.sent || messages.length, failed: json.failed || 0, provider: 'vercel_relay' };
      }
      return {
        success: false,
        sent: 0,
        failed: messages.length,
        provider: 'vercel_relay',
        error: json.message || `Vercel relay responded ${res.status}`,
      };
    } catch (err) {
      console.error('[NotificationService/VercelRelay Error]:', err.message);
      return { success: false, sent: 0, failed: messages.length, provider: 'vercel_relay', error: err.message };
    }
  }

  // 5. Direct Nodemailer SMTP (Works locally or on paid servers; Render Free Tier blocks ports 465/587)
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[SIMULATED EMAIL] No email credentials configured. Intended recipients: ${messages.map((m) => m.to).join(', ')}`);
    return {
      success: false,
      sent: 0,
      failed: messages.length,
      provider: 'none',
      error: 'Email service is not configured. Add BREVO_API_KEY, RESEND_API_KEY, or MAIL_RELAY_SECRET in Render Environment Variables.',
    };
  }

  const results = await Promise.allSettled(
    messages.map((msg) =>
      transporter.sendMail({
        from: `"${defaultFromName}" <${smtpUser}>`,
        replyTo: msg.replyTo || defaultReplyTo,
        to: msg.to,
        subject: msg.subject,
        text: msg.text || undefined,
        html: msg.html,
        headers: msg.headers || undefined,
        attachments: msg.attachments || undefined,
      })
    )
  );

  try { transporter.close(); } catch (e) {}

  const sent = results.filter((r) => r.status === 'fulfilled').length;
  const firstErr = results.find((r) => r.status === 'rejected')?.reason?.message || '';
  console.log(`[NotificationService/SMTP] ${sent}/${messages.length} sent.${firstErr ? ' Error: ' + firstErr : ''}`);

  if (sent === 0) {
    const isBlockedPort = /timeout|ETIMEDOUT|ECONNREFUSED|ENETUNREACH/i.test(firstErr);
    return {
      success: false,
      sent: 0,
      failed: messages.length,
      provider: 'smtp',
      errorCode: isBlockedPort ? 'SMTP_BLOCKED' : 'SMTP_ERROR',
      error: isBlockedPort
        ? 'Render Free Tier blocks Gmail SMTP ports (465/587), causing email timeout. Please set MAIL_RELAY_SECRET (for Vercel relay) or BREVO_API_KEY in Render Environment Variables.'
        : firstErr || 'Failed to send email via SMTP.',
    };
  }

  return { success: true, sent, failed: messages.length - sent, provider: 'smtp' };
};

const formatINR = (val) => {
  return '₹' + Number(val || 0).toLocaleString('en-IN');
};

const formatUserAgent = (ua) => {
  if (!ua) return 'Web Browser';
  if (ua.includes('iPhone')) return 'iPhone (Safari / Web)';
  if (ua.includes('Android')) return 'Android Mobile';
  if (ua.includes('Windows')) return 'Windows PC';
  if (ua.includes('Macintosh')) return 'Apple Mac';
  if (ua.includes('Chrome')) return 'Chrome Browser';
  return 'Secure Web Browser';
};

/**
 * HTML Template for Customer Login Security Alert
 */
const generateLoginEmailHtml = (user, loginDetails, optStoreName, optStoreLoc, optClientUrl) => {
  const storeName = optStoreName || process.env.STORE_NAME || 'TIRUPATI JEWELLERS';
  const storeLocation = optStoreLoc || process.env.STORE_LOCATION || 'Azad Chowk, Main Market, Behror, Alwar, Rajasthan - 301701';
  const clientUrl = optClientUrl || process.env.CLIENT_URL || 'http://localhost:5173';

  const timeStr = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'medium',
  });

  const device = loginDetails?.userAgent ? formatUserAgent(loginDetails.userAgent) : 'Verified Web Device';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Security Alert: Account Login - ${storeName}</title>
  <style>
    body { margin: 0; padding: 0; background-color: #FAF7F0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #2D211C; }
    table { border-spacing: 0; }
    td { padding: 0; }
    img { border: 0; }
    .wrapper { width: 100%; table-layout: fixed; background-color: #FAF7F0; padding-top: 25px; padding-bottom: 40px; }
    .main { background-color: #FFFFFF; margin: 0 auto; width: 100%; max-width: 600px; border-spacing: 0; font-family: sans-serif; color: #2D211C; border-radius: 16px; overflow: hidden; border: 1px solid #E8DEC8; box-shadow: 0 4px 20px rgba(0,0,0,0.06); }
    .header { background-color: #193C32; padding: 32px 24px; text-align: center; }
    .gold-bar { height: 4px; background: linear-gradient(90deg, #9C7126 0%, #C49338 50%, #E5C378 100%); width: 100%; }
    .brand-title { color: #FAF7F0; font-size: 22px; font-weight: 700; letter-spacing: 2px; margin: 0; text-transform: uppercase; }
    .brand-subtitle { color: #C49338; font-size: 10px; font-weight: 600; letter-spacing: 2.5px; text-transform: uppercase; margin-top: 6px; }
    .body-content { padding: 32px 28px; text-align: left; }
    .alert-badge { display: inline-block; background-color: #F0E7D6; color: #193C32; border: 1px solid #DDD4C0; padding: 5px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 16px; }
    .greeting { font-size: 18px; font-weight: 600; color: #193C32; margin: 0 0 10px 0; }
    .lead-text { font-size: 13px; line-height: 1.6; color: #5A4F46; margin: 0 0 20px 0; }
    .details-box { background-color: #FAF7F0; border: 1px solid #EEE2C9; border-radius: 12px; padding: 18px 20px; margin-bottom: 24px; }
    .security-notice { background-color: #FFFDF9; border-left: 3px solid #C49338; padding: 14px 16px; margin-bottom: 24px; border-radius: 0 8px 8px 0; font-size: 12px; line-height: 1.5; color: #74685F; }
    .cta-button { display: inline-block; background-color: #193C32; color: #FFFFFF !important; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; text-align: center; }
    .footer { background-color: #1C1614; color: #A6978C; padding: 24px 20px; text-align: center; font-size: 11px; line-height: 1.6; }
    .footer-gold { color: #C49338; font-weight: 600; }
  </style>
</head>
<body>
  <div class="wrapper">
    <table role="presentation" width="100%">
      <tr>
        <td align="center">
          <table role="presentation" class="main">
            <tr>
              <td class="header">
                <h1 class="brand-title">${storeName}</h1>
                <div class="brand-subtitle">BIS 916 HALLMARK LUXURY • BEHROR</div>
              </td>
            </tr>
            <tr>
              <td class="gold-bar"></td>
            </tr>
            <tr>
              <td class="body-content">
                <span class="alert-badge">🔐 Security Notification</span>
                <h2 class="greeting">Namaste, ${user.name || 'Customer'}!</h2>
                <p class="lead-text">
                  A successful sign-in was just recorded on your Tirupati Jewellers account. Here are the activity details for your personal verification:
                </p>

                <div class="details-box">
                  <table width="100%" style="font-size: 12px;">
                    <tr>
                      <td style="padding: 6px 0; color: #8C7E72;">Customer Name:</td>
                      <td style="padding: 6px 0; font-weight: 600; color: #1C1614; text-align: right;">${user.name}</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; color: #8C7E72;">Account Email:</td>
                      <td style="padding: 6px 0; font-weight: 600; color: #1C1614; text-align: right;">${user.email}</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; color: #8C7E72;">Sign-In Timestamp:</td>
                      <td style="padding: 6px 0; font-weight: 600; color: #1C1614; text-align: right;">${timeStr} IST</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; color: #8C7E72;">Device / Browser:</td>
                      <td style="padding: 6px 0; font-weight: 600; color: #1C1614; text-align: right;">${device}</td>
                    </tr>
                  </table>
                </div>

                <div class="security-notice">
                  <strong>Recognize this activity?</strong><br>
                  If this was you, you can safely disregard this message. If you did not authorize this login, please immediately contact our showroom or change your password.
                </div>

                <div style="text-align: center; margin-top: 10px;">
                  <a href="${clientUrl}/account" class="cta-button">Go to My Account & Orders</a>
                </div>
              </td>
            </tr>
            <tr>
              <td class="footer">
                <span class="footer-gold">${storeName}</span> · Azad Chowk, Main Market, Behror, Alwar, Rajasthan - 301701<br>
                For karigari assistance or order questions, reach us on WhatsApp.<br>
                © ${new Date().getFullYear()} ${storeName}. All rights reserved.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </div>
</body>
</html>`;
};

const generateLoginEmailText = (user, loginDetails, optStoreName) => {
  const storeName = optStoreName || process.env.STORE_NAME || 'TIRUPATI JEWELLERS';
  const timeStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  return `${storeName} - Account Login Security Alert

Hello ${user.name},

A new login was recorded on your account:
• Account Name: ${user.name}
• Registered Email: ${user.email}
• Date & Time: ${timeStr} IST
• Device: ${loginDetails?.userAgent || 'Web Browser'}

If this was you, no action is required.
If you did not authorize this login, please contact our showroom at Azad Chowk, Main Market, Behror immediately.

Access your account & orders: ${process.env.CLIENT_URL || 'http://localhost:5173'}/account
`;
};

/**
 * 1. Dispatch Customer Login Security Alert
 */
const notifyCustomerLogin = async (user, loginDetails = {}) => {
  try {
    if (!user || !user.email) return { success: false, message: 'No customer email' };

    const storeName = process.env.STORE_NAME || 'TIRUPATI JEWELLERS';
    const emailSubject = `🔐 Security Alert: New Login to your ${storeName} Account`;
    const emailHtml = generateLoginEmailHtml(user, loginDetails);
    const emailText = generateLoginEmailText(user, loginDetails);

    const dispatchResult = await dispatchEmails(
      [
        {
          to: user.email,
          subject: emailSubject,
          text: emailText,
          html: emailHtml,
          headers: {
            'X-Entity-Ref-ID': `LOGIN-${user._id}-${Date.now()}`,
            Precedence: 'bulk',
          },
        },
      ],
      storeName
    );

    return { success: dispatchResult.success, provider: dispatchResult.provider, error: dispatchResult.error };
  } catch (error) {
    console.error('[NotificationService LoginAlert Error]:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * 2. Broadcast Today's Live Bullion Bhav to All Subscribed Customers
 */
const generateDailyRateEmailHtml = (rates, optStoreName, optStoreLoc, optClientUrl) => {
  const storeName = optStoreName || process.env.STORE_NAME || 'Tirupati Jewellers';
  const storeLocation = optStoreLoc || process.env.STORE_LOCATION || 'Azad Chowk, Main Market, Behror, Alwar, Rajasthan - 301701';
  const clientUrl = optClientUrl || process.env.CLIENT_URL || 'https://tirupatijewellers.online';
  const storePhone = process.env.STORE_PHONE || '9928321236';

  const gold24k = rates.gold?.['24K']?.ratePerGram ? rates.gold['24K'].ratePerGram * 10 : 78500;
  const gold22k = rates.gold?.['22K']?.ratePerGram ? rates.gold['22K'].ratePerGram * 10 : 72500;
  const gold18k = rates.gold?.['18K']?.ratePerGram ? rates.gold['18K'].ratePerGram * 10 : 59100;
  const silver999 = rates.silver?.['999']?.ratePerKg ? rates.silver['999'].ratePerKg : 94500;
  const silver925 = rates.silver?.['925']?.ratePerKg ? rates.silver['925'].ratePerKg : 87500;
  const makingGold = rates.makingCharges?.gold || 12;
  const makingSilver = rates.makingCharges?.silver || 15;
  const lastUpdated = rates.lastUpdatedText || 'Today, Live Market Benchmark';

  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const whatsappUrl = `https://wa.me/91${storePhone}?text=${encodeURIComponent("Namaste Tirupati Jewellers, I would like to enquire about today's live bullion rates and jewellery designs.")}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Today's Live Bullion Benchmark - ${storeName}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #FAF7F0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #2D211C; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F0; padding: 25px 12px 45px 12px;">
    <tr>
      <td align="center">
        <!-- Main Email Container -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #FFFFFF; border: 1px solid #E8DEC8; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.06);">
          
          <!-- 1. LUXURY ROYAL GREEN BRAND HEADER -->
          <tr>
            <td style="background-color: #193C32; padding: 34px 24px 26px 24px; text-align: center;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <div style="font-size: 24px; line-height: 1; margin-bottom: 8px;">👑</div>
                    <h1 style="margin: 0; font-family: 'Playfair Display', Georgia, serif; font-size: 26px; font-weight: 700; letter-spacing: 3px; color: #FAF7F0; text-transform: uppercase;">
                      ${storeName}
                    </h1>
                    <div style="margin-top: 6px; font-size: 10px; font-weight: 600; letter-spacing: 2.5px; color: #C49338; text-transform: uppercase;">
                      BIS 916 HALLMARK LUXURY • BEHROR (ALWAR)
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Gold Gradient Accent Divider -->
          <tr>
            <td style="height: 4px; background: linear-gradient(90deg, #9C7126 0%, #C49338 50%, #E5C378 100%);"></td>
          </tr>

          <!-- 2. BODY CONTENT -->
          <tr>
            <td style="padding: 32px 28px 24px 28px; background-color: #FFFFFF;">
              
              <!-- Badge: Live Showroom Benchmark -->
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom: 16px;">
                <tr>
                  <td style="background-color: #F0E7D6; border: 1px solid #DDD4C0; border-radius: 20px; padding: 5px 14px;">
                    <span style="font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #193C32;">
                      ✨ LIVE BULLION BENCHMARK • ${dateStr}
                    </span>
                  </td>
                </tr>
              </table>

              <!-- Salutation -->
              <h2 style="margin: 0 0 10px 0; font-family: 'Playfair Display', Georgia, serif; font-size: 21px; font-weight: 600; color: #193C32;">
                Today's Official Showroom Bullion Rates
              </h2>
              <p style="margin: 0 0 24px 0; font-size: 13px; line-height: 1.6; color: #5A4F46;">
                Below are today's verified gold rates per 10 grams (Tola standard) and silver rates per kilogram, handcrafted and published by master karigars at Tirupati Jewellers, Behror (${lastUpdated}):
              </p>

              <!-- 3. RATES CARDS TABLE -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                
                <!-- Gold 24K and Gold 22K (Row 1) -->
                <tr>
                  <td width="48%" valign="top" style="background-color: #FAF7F0; border: 1px solid #E8DEC8; border-radius: 12px; padding: 18px 14px; text-align: center;">
                    <div style="font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #74685F; text-transform: uppercase;">24K Pure Gold (99.9%)</div>
                    <div style="font-size: 24px; font-weight: 800; color: #193C32; margin: 8px 0 2px 0;">${formatINR(gold24k)}</div>
                    <div style="font-size: 11px; color: #74685F;">per 10 Grams (Tola)</div>
                    <div style="margin-top: 6px; font-size: 10px; color: #C49338; font-weight: 600;">Bullion Bars & Pure Vedhni</div>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" valign="top" style="background-color: #FFFDF9; border: 2px solid #C49338; border-radius: 12px; padding: 18px 14px; text-align: center;">
                    <div style="font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #C49338; text-transform: uppercase;">★ 22K Hallmark (916)</div>
                    <div style="font-size: 25px; font-weight: 800; color: #C49338; margin: 8px 0 2px 0;">${formatINR(gold22k)}</div>
                    <div style="font-size: 11px; color: #74685F;">per 10 Grams (Tola)</div>
                    <div style="margin-top: 6px; font-size: 10px; color: #193C32; font-weight: 700;">Standard Jewellery Making</div>
                  </td>
                </tr>

                <tr><td height="12" colspan="3"></td></tr>

                <!-- Gold 18K and Silver 999 (Row 2) -->
                <tr>
                  <td width="48%" valign="top" style="background-color: #FAF7F0; border: 1px solid #E8DEC8; border-radius: 12px; padding: 18px 14px; text-align: center;">
                    <div style="font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #74685F; text-transform: uppercase;">18K Studded Gold (75%)</div>
                    <div style="font-size: 24px; font-weight: 800; color: #193C32; margin: 8px 0 2px 0;">${formatINR(gold18k)}</div>
                    <div style="font-size: 11px; color: #74685F;">per 10 Grams (Tola)</div>
                    <div style="margin-top: 6px; font-size: 10px; color: #74685F;">Diamond & Modern Jewellery</div>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" valign="top" style="background-color: #FAF7F0; border: 1px solid #E8DEC8; border-radius: 12px; padding: 18px 14px; text-align: center;">
                    <div style="font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #74685F; text-transform: uppercase;">999 Fine Silver (Pure)</div>
                    <div style="font-size: 24px; font-weight: 800; color: #193C32; margin: 8px 0 2px 0;">${formatINR(silver999)}</div>
                    <div style="font-size: 11px; color: #74685F;">per 1 Kilogram (${formatINR(silver999 / 100)} / 10g)</div>
                    <div style="margin-top: 6px; font-size: 10px; color: #C49338; font-weight: 600;">Coins, Bars & Sacred Idols</div>
                  </td>
                </tr>

                <tr><td height="12" colspan="3"></td></tr>

                <!-- Silver 925 and Making Charges (Row 3) -->
                <tr>
                  <td width="48%" valign="top" style="background-color: #FAF7F0; border: 1px solid #E8DEC8; border-radius: 12px; padding: 18px 14px; text-align: center;">
                    <div style="font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #74685F; text-transform: uppercase;">925 Sterling Silver</div>
                    <div style="font-size: 24px; font-weight: 800; color: #193C32; margin: 8px 0 2px 0;">${formatINR(silver925)}</div>
                    <div style="font-size: 11px; color: #74685F;">per 1 Kilogram (${formatINR(silver925 / 100)} / 10g)</div>
                    <div style="margin-top: 6px; font-size: 10px; color: #74685F;">Payals, Kadas & Ornaments</div>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" valign="top" style="background-color: #FAF7F0; border: 1px solid #E8DEC8; border-radius: 12px; padding: 18px 14px; text-align: center;">
                    <div style="font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #74685F; text-transform: uppercase;">Making Charges (Karigari)</div>
                    <div style="font-size: 22px; font-weight: 800; color: #193C32; margin: 8px 0 2px 0;">${makingGold}% <span style="font-size: 14px; font-weight: 400; color: #74685F;">/</span> ${makingSilver}%</div>
                    <div style="font-size: 11px; color: #74685F;">Gold ${makingGold}% • Silver ${makingSilver}%</div>
                    <div style="margin-top: 6px; font-size: 10px; color: #193C32; font-weight: 600;">Handcrafted Rajasthani Art</div>
                  </td>
                </tr>

              </table>

              <!-- 4. TRUST & AUTHENTICITY ASSURANCE -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F0; border: 1px solid #E8DEC8; border-radius: 12px; padding: 18px; margin-bottom: 26px;">
                <tr>
                  <td>
                    <div style="font-size: 12px; font-weight: 700; color: #193C32; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">
                      🛡️ Tirupati Jewellers Hallmark Guarantee
                    </div>
                    <div style="font-size: 12px; line-height: 1.7; color: #5A4F46;">
                      ✓ <strong>100% BIS 916 Hallmark</strong> with certified laser HUID authentication<br>
                      ✓ <strong>Precision Electronic Digital Scales</strong> for total weight transparency<br>
                      ✓ <strong>Lifetime Karigari & Complimentary Polishing</strong> at our Behror showroom
                    </div>
                  </td>
                </tr>
              </table>

              <!-- 5. CALL TO ACTION BUTTONS -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 12px;">
                <tr>
                  <td align="center" style="padding-bottom: 12px;">
                    <a href="${clientUrl}/gold" target="_blank" style="display: block; width: 100%; max-width: 320px; background-color: #193C32; color: #FAF7F0 !important; text-decoration: none; padding: 14px 24px; border-radius: 8px; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; text-align: center; box-sizing: border-box; box-shadow: 0 4px 12px rgba(25,60,50,0.25);">
                      ✨ Explore Jewellery Collections
                    </a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <a href="${whatsappUrl}" target="_blank" style="display: block; width: 100%; max-width: 320px; background-color: #25D366; color: #FFFFFF !important; text-decoration: none; padding: 13px 24px; border-radius: 8px; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; text-align: center; box-sizing: border-box;">
                      💬 Enquire or Book on WhatsApp
                    </a>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- 6. FOOTER -->
          <tr>
            <td style="background-color: #1C1614; color: #A6978C; padding: 26px 20px; text-align: center; font-size: 11px; line-height: 1.6;">
              <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 14px; color: #FAF7F0; font-weight: 600; letter-spacing: 1px; margin-bottom: 4px;">
                ${storeName}
              </div>
              <div style="color: #C49338; font-weight: 600; margin-bottom: 6px;">
                ${storeLocation}
              </div>
              <div style="color: #74685F;">
                Phone / WhatsApp: +91 ${storePhone} • Email: tirupatijewellers45@gmail.com
              </div>
              <div style="margin-top: 12px; padding-top: 10px; border-top: 1px solid #2C1E19; color: #5A473E; font-size: 10px;">
                You are receiving this official daily bullion rate broadcast because you subscribed on tirupatijewellers.online
              </div>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
};

/**
 * 3. HTML Template for New Product Arrival (Inline Table Styling + Embedded Photo Support)
 */
const generateNewProductEmailHtml = (product, optStoreName, optStoreLoc, optClientUrl, optImgSrc) => {
  const storeName = optStoreName || process.env.STORE_NAME || 'Tirupati Jewellers';
  const storeLocation = optStoreLoc || process.env.STORE_LOCATION || 'Azad Chowk, Main Market, Behror, Alwar, Rajasthan - 301701';
  const clientUrl = (optClientUrl || process.env.CLIENT_URL || 'https://www.tirupatijewellers.online').replace(/\/+$/, '');
  const storePhone = process.env.STORE_PHONE || '9928321236';

  const productUrl = `${clientUrl}/product/${product.sku || product._id || product.slug || ''}`;
  const rawThumb = optImgSrc || product.thumbnailImage || (product.images && product.images[0]) || '';
  const productThumb = rawThumb && rawThumb.startsWith('/uploads/')
    ? `${process.env.RENDER_EXTERNAL_URL || 'https://tirupati-jewellers.onrender.com'}${rawThumb}`
    : rawThumb;

  const displayPrice = product.fixedPrice || product.estimatedPrice || product.calculatedPrice || 0;
  const whatsappUrl = `https://wa.me/91${storePhone}?text=${encodeURIComponent(`Namaste Tirupati Jewellers, I saw your new arrival "${product.name}" (${product.sku || ''}) and would like to enquire about it.`)}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Arrival: ${product.name} - ${storeName}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #FAF7F0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #2D211C; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F0; padding: 25px 12px 45px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #FFFFFF; border: 1px solid #E8DEC8; border-radius: 16px; overflow: hidden; box-shadow: 0 6px 24px rgba(0,0,0,0.06);">
          <tr>
            <td align="center" style="background-color: #193C32; padding: 30px 24px 24px 24px;">
              <h1 style="margin: 0; font-family: 'Playfair Display', Georgia, serif; font-size: 24px; font-weight: 700; letter-spacing: 3px; color: #FAF7F0; text-transform: uppercase;">
                ${storeName}
              </h1>
              <div style="margin-top: 6px; font-size: 10px; font-weight: 700; letter-spacing: 2.5px; color: #C49338; text-transform: uppercase;">
                BIS 916 HALLMARK LUXURY • BEHROR
              </div>
            </td>
          </tr>
          <tr>
            <td height="4" style="background: linear-gradient(90deg, #9C7126 0%, #C49338 50%, #E5C378 100%); font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding: 32px 24px 28px 24px; text-align: center;">
              <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin: 0 auto 14px auto;">
                <tr>
                  <td style="background-color: #F0E7D6; border: 1px solid #DDD4C0; border-radius: 20px; padding: 5px 14px;">
                    <span style="font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #193C32;">
                      ✨ JUST ARRIVED IN SHOWROOM
                    </span>
                  </td>
                </tr>
              </table>

              <h2 style="margin: 0 0 18px 0; font-family: 'Playfair Display', Georgia, serif; font-size: 24px; font-weight: 600; color: #193C32; line-height: 1.3;">
                ${product.name}
              </h2>

              ${productThumb ? `
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 0 auto 20px auto;">
                <tr>
                  <td align="center">
                    <a href="${productUrl}" target="_blank" style="display: inline-block; text-decoration: none;">
                      <img src="${productThumb}" alt="${product.name}" width="380" border="0" style="display: block; width: 100%; max-width: 380px; height: auto; max-height: 360px; border-radius: 12px; border: 1px solid #E8DEC8; margin: 0 auto;" />
                    </a>
                  </td>
                </tr>
              </table>
              ` : ''}

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 440px; margin: 0 auto 20px auto; background-color: #FAF7F0; border: 1px solid #E8DEC8; border-radius: 12px; text-align: left;">
                <tr>
                  <td style="padding: 16px 20px; font-size: 13px; line-height: 1.8; color: #5A4F46;">
                    ${displayPrice > 0 ? `<div style="margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid #E8DEC8; font-size: 16px; color: #193C32;"><strong>Showroom Rate:</strong> <span style="font-weight: 800; color: #9C7126;">${formatINR(displayPrice)}</span></div>` : ''}
                    <div><strong>SKU Code:</strong> <span style="color: #2D211C;">${product.sku || 'N/A'}</span></div>
                    <div><strong>Metal & Purity:</strong> <span style="color: #2D211C;">${product.metal || 'Gold'} (${product.purity || '22K'})</span></div>
                    <div><strong>Weight:</strong> <span style="color: #2D211C;">${product.weight ? product.weight + ' grams' : 'Standard'}</span></div>
                    <div><strong>Category:</strong> <span style="color: #2D211C; text-transform: capitalize;">${product.category || 'Jewellery'}</span></div>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 auto 24px auto; max-width: 460px; font-size: 13px; line-height: 1.6; color: #5A4F46;">
                ${product.description || 'Exquisitely handcrafted piece with royal finish and certified government BIS hallmark purity.'}
              </p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding-bottom: 10px;">
                    <a href="${productUrl}" target="_blank" style="display: block; width: 100%; max-width: 320px; background-color: #193C32; color: #FAF7F0 !important; text-decoration: none; padding: 14px 24px; border-radius: 8px; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; text-align: center; box-sizing: border-box;">
                      ✨ View Jewellery Details
                    </a>
                  </td>
                </tr>
                <tr>
                  <td align="center">
                    <a href="${whatsappUrl}" target="_blank" style="display: block; width: 100%; max-width: 320px; background-color: #25D366; color: #FFFFFF !important; text-decoration: none; padding: 13px 24px; border-radius: 8px; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; text-align: center; box-sizing: border-box;">
                      💬 Enquire on WhatsApp
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color: #1C1614; color: #A6978C; padding: 24px 20px; text-align: center; font-size: 11px; line-height: 1.6;">
              <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 14px; color: #FAF7F0; font-weight: 600; margin-bottom: 4px;">${storeName}</div>
              <div style="color: #C49338; font-weight: 600; margin-bottom: 4px;">${storeLocation}</div>
              <div style="color: #74685F;">Phone / WhatsApp: +91 ${storePhone} • Email: tirupatijewellers45@gmail.com</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const notifySubscribersDailyRates = async (rates) => {
  try {
    const activeSubscribers = await Subscriber.find({
      isActive: true,
      notifyDailyRates: true,
    }).select('email');

    if (!activeSubscribers || activeSubscribers.length === 0) {
      console.log('[NotificationService] No active rate subscribers found.');
      return { success: true, count: 0 };
    }

    const emailList = activeSubscribers.map((s) => s.email);
    const storeName = process.env.STORE_NAME || 'Tirupati Jewellers';
    const emailSubject = `👑 Today's Live Bullion Bhav • ${storeName}, Behror`;
    const emailHtml = generateDailyRateEmailHtml(rates);

    const dispatchResult = await dispatchEmails(
      emailList.map((email) => ({
        to: email,
        subject: emailSubject,
        html: emailHtml,
      })),
      `${storeName}, Behror`
    );

    if (dispatchResult.sent > 0) {
      await Subscriber.updateMany(
        { _id: { $in: activeSubscribers.map((s) => s._id) } },
        { lastRateNotificationAt: new Date() }
      );
    }

    return {
      success: dispatchResult.success,
      count: dispatchResult.sent,
      failedCount: dispatchResult.failed,
      provider: dispatchResult.provider,
      errorCode: dispatchResult.errorCode,
      error: dispatchResult.error,
    };
  } catch (error) {
    console.error('[NotificationService DailyRates Error]:', error.message);
    return { success: false, count: 0, error: error.message };
  }
};

const notifySubscribersNewProduct = async (product) => {
  try {
    const activeSubscribers = await Subscriber.find({
      isActive: true,
      notifyNewArrivals: true,
    }).select('email');

    if (!activeSubscribers || activeSubscribers.length === 0) {
      console.log('[NotificationService] No active new product subscribers found.');
      return { success: true, count: 0 };
    }

    const emailList = activeSubscribers.map((s) => s.email);
    const storeName = process.env.STORE_NAME || 'TIRUPATI JEWELLERS';
    const emailSubject = `✨ New Arrival: ${product.name} – ${storeName}`;

    // Attach compressed image inline via CID when using Vercel Relay / SMTP so Gmail displays it instantly
    let attachments = undefined;
    let useCid = false;
    const rawThumb = product.thumbnailImage || (product.images && product.images[0]) || '';
    const usesCidTransport =
      !process.env.BREVO_API_KEY &&
      !process.env.RESEND_API_KEY &&
      !process.env.GOOGLE_SCRIPT_MAIL_URL;

    if (usesCidTransport && rawThumb && rawThumb.includes('/uploads/')) {
      try {
        const filename = path.basename(rawThumb.split('?')[0]);
        const mediaDoc = await Media.findOne({ filename }).select('+data mimeType filename');
        if (mediaDoc && mediaDoc.data && mediaDoc.data.length > 0 && mediaDoc.data.length < 1500 * 1024) {
          attachments = [
            {
              filename: mediaDoc.filename || 'jewellery.jpg',
              content: mediaDoc.data.toString('base64'),
              encoding: 'base64',
              contentType: mediaDoc.mimeType || 'image/jpeg',
              cid: 'product-photo',
            },
          ];
          useCid = true;
        }
      } catch (imgErr) {
        console.warn('[NotificationService] Could not attach inline product image:', imgErr.message);
      }
    }

    const emailHtml = generateNewProductEmailHtml(
      product,
      undefined,
      undefined,
      undefined,
      useCid ? 'cid:product-photo' : undefined
    );

    const dispatchResult = await dispatchEmails(
      emailList.map((email) => ({
        to: email,
        subject: emailSubject,
        html: emailHtml,
        attachments,
      })),
      `${storeName}, Behror`
    );

    if (dispatchResult.sent > 0) {
      await Subscriber.updateMany(
        { _id: { $in: activeSubscribers.map((s) => s._id) } },
        { lastProductNotificationAt: new Date() }
      );
    }

    return {
      success: dispatchResult.success,
      count: dispatchResult.sent,
      failedCount: dispatchResult.failed,
      provider: dispatchResult.provider,
      error: dispatchResult.error,
    };
  } catch (error) {
    console.error('[NotificationService NewProduct Error]:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  notifyCustomerLogin,
  notifySubscribersDailyRates,
  notifySubscribersNewProduct,
  generateLoginEmailHtml,
  generateLoginEmailText,
  generateDailyRateEmailHtml,
  generateNewProductEmailHtml,
};
