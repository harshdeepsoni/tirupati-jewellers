const nodemailer = require('nodemailer');
const Subscriber = require('../models/Subscriber');

// Configure Email Transporter
const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (user && pass) {
    if ((host && host.includes('gmail')) || (user && user.includes('gmail.com'))) {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass },
        tls: { rejectUnauthorized: false },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      });
    }

    return nodemailer.createTransport({
      host: host || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: parseInt(process.env.SMTP_PORT) === 465,
      auth: { user, pass },
      tls: {
        rejectUnauthorized: false,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return null;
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

    const transporter = createTransporter();

    if (transporter) {
      await transporter.sendMail({
        from: `"${storeName}" <${process.env.SMTP_USER}>`,
        to: user.email,
        replyTo: process.env.SMTP_REPLY_TO || process.env.STORE_EMAIL || process.env.SMTP_USER,
        subject: emailSubject,
        text: emailText,
        html: emailHtml,
        headers: {
          'X-Entity-Ref-ID': `LOGIN-${user._id}-${Date.now()}`,
          'Precedence': 'bulk',
        },
      });
      console.log(`[NotificationService] Login security alert dispatched to ${user.email}`);
    } else {
      console.log(`\n======================================================`);
      console.log(`[SIMULATED EMAIL - CUSTOMER LOGIN SECURITY ALERT]`);
      console.log(`To: ${user.email} (${user.name})`);
      console.log(`Subject: ${emailSubject}`);
      console.log(`Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`);
      console.log(`Theme: Forest Green (#193C32) + Gold (#C49338) + Champagne Cream (#FAF7F0)`);
      console.log(`Note: Configure SMTP_HOST, SMTP_USER, SMTP_PASS in Backend/.env for live inbox delivery.`);
      console.log(`======================================================\n`);
    }

    return { success: true };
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
 * 3. HTML Template for New Product Arrival
 */
const generateNewProductEmailHtml = (product, optStoreName, optStoreLoc, optClientUrl) => {
  const storeName = optStoreName || process.env.STORE_NAME || 'TIRUPATI JEWELLERS';
  const storeLocation = optStoreLoc || process.env.STORE_LOCATION || 'Azad Chowk, Main Market, Behror, Alwar, Rajasthan - 301701';
  const clientUrl = optClientUrl || process.env.CLIENT_URL || 'http://localhost:5173';

  const productUrl = `${clientUrl}/product/${product._id || product.slug || ''}`;
  const productThumb = product.thumbnailImage || (product.images && product.images[0]) || '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Georgia', serif; background-color: #FAF7F0; margin: 0; padding: 20px; color: #2D211C; }
        .container { max-width: 600px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E8DEC8; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.06); }
        .header { background: #193C32; padding: 28px 20px; text-align: center; color: #FAF7F0; }
        .brand { font-size: 24px; letter-spacing: 2px; font-weight: normal; margin: 0; color: #E8DFC8; }
        .subhead { font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: #C49338; margin-top: 6px; font-family: sans-serif; }
        .content { padding: 28px 24px; text-align: center; }
        .badge { display: inline-block; background: #FAF7F0; color: #C49338; border: 1px solid #EEE2C9; padding: 4px 12px; border-radius: 20px; font-size: 10px; font-family: sans-serif; text-transform: uppercase; letter-spacing: 1.5px; font-weight: bold; margin-bottom: 12px; }
        .title { font-size: 22px; margin-bottom: 12px; color: #2D211C; font-weight: normal; line-height: 1.3; }
        .prod-img { width: 100%; max-width: 380px; height: 260px; object-fit: cover; border-radius: 8px; margin: 12px auto; display: block; border: 1px solid #EEE2C9; }
        .meta-box { background: #FAF7F0; border: 1px solid #EEE2C9; border-radius: 8px; padding: 14px; margin: 16px auto; max-width: 400px; font-family: sans-serif; font-size: 12px; text-align: left; }
        .meta-line { margin: 6px 0; color: #74685F; }
        .meta-line strong { color: #2D211C; }
        .desc { font-size: 13px; color: #74685F; font-family: sans-serif; line-height: 1.6; margin: 16px 0; max-width: 460px; margin-left: auto; margin-right: auto; }
        .cta-btn { display: inline-block; background: #193C32; color: #FAF7F0 !important; text-decoration: none; padding: 12px 32px; border-radius: 6px; font-family: sans-serif; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; font-weight: bold; margin-top: 10px; }
        .footer { background: #2C1E19; padding: 20px; text-align: center; font-size: 11px; color: #A6978C; font-family: sans-serif; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 class="brand">${storeName}</h1>
          <div class="subhead">${storeLocation}</div>
        </div>
        <div class="content">
          <span class="badge">✨ Just Arrived in Showroom</span>
          <h2 class="title">${product.name}</h2>
          
          ${productThumb ? `<img src="${productThumb}" alt="${product.name}" class="prod-img">` : ''}

          <div class="meta-box">
            <div class="meta-line"><strong>SKU Code:</strong> ${product.sku || 'N/A'}</div>
            <div class="meta-line"><strong>Metal / Purity:</strong> ${product.metal || 'Gold'} (${product.purity || '22K'})</div>
            <div class="meta-line"><strong>Weight:</strong> ${product.weight ? product.weight + ' grams' : 'Standard'}</div>
            <div class="meta-line"><strong>Category:</strong> ${product.category ? product.category.toUpperCase() : 'Jewellery'}</div>
          </div>

          <p class="desc">${product.description || 'Exquisitely handcrafted piece with royal finish and certified hallmark purity.'}</p>

          <a href="${productUrl}" class="cta-btn">View Product Details & Bhav</a>
        </div>
        <div class="footer">
          © ${new Date().getFullYear()} ${storeName} · Azad Chowk, Main Market, Behror, Alwar, Rajasthan - 301701<br>
          You are receiving this notification because you subscribed to new design arrivals.
        </div>
      </div>
    </body>
    </html>
  `;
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

    const transporter = createTransporter();

    let deliveredCount = 0;
    if (transporter) {
      // Parallel concurrent dispatch for super-fast broadcast
      const sendPromises = emailList.map((email) =>
        transporter.sendMail({
          from: `"${storeName}, Behror" <${process.env.SMTP_USER}>`,
          replyTo: process.env.SMTP_REPLY_TO || 'tirupatijewellers45@gmail.com',
          to: email,
          subject: emailSubject,
          html: emailHtml,
        }).then(() => {
          console.log(`[NotificationService] Daily rate email dispatched to: ${email}`);
          return { email, success: true };
        }).catch((mailErr) => {
          console.error(`[NotificationService] Error sending to ${email}:`, mailErr.message);
          return { email, success: false, error: mailErr.message };
        })
      );

      const results = await Promise.allSettled(sendPromises);
      deliveredCount = results.filter((r) => r.status === 'fulfilled' && r.value.success).length;
      console.log(`[NotificationService] Daily rates email broadcast finished: ${deliveredCount}/${emailList.length} sent in parallel.`);
    } else {
      console.log(`\n======================================================`);
      console.log(`[SIMULATED EMAIL BROADCAST - DAILY BULLION RATES]`);
      console.log(`To (${emailList.length} subscribers):`, emailList.slice(0, 3).join(', ') + (emailList.length > 3 ? '...' : ''));
      console.log(`Subject: ${emailSubject}`);
      console.log(`Gold 24K: ₹${rates.gold?.['24K']?.ratePerGram * 10 || 78500} / 10g`);
      console.log(`Gold 22K: ₹${rates.gold?.['22K']?.ratePerGram * 10 || 72500} / 10g`);
      console.log(`Silver 999: ₹${rates.silver?.['999']?.ratePerKg || 94500} / kg`);
      console.log(`======================================================\n`);
    }

    await Subscriber.updateMany(
      { _id: { $in: activeSubscribers.map((s) => s._id) } },
      { lastRateNotificationAt: new Date() }
    );

    return { success: true, count: transporter ? deliveredCount : emailList.length };
  } catch (error) {
    console.error('[NotificationService DailyRates Error]:', error.message);
    return { success: false, error: error.message };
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
    const emailHtml = generateNewProductEmailHtml(product);

    const transporter = createTransporter();

    let deliveredCount = 0;
    if (transporter) {
      for (const email of emailList) {
        try {
          await transporter.sendMail({
            from: `"${storeName}" <${process.env.SMTP_USER}>`,
            replyTo: process.env.SMTP_REPLY_TO || process.env.STORE_EMAIL || process.env.SMTP_USER,
            to: email,
            subject: emailSubject,
            html: emailHtml,
          });
          deliveredCount++;
          console.log(`[NotificationService] New product alert dispatched to: ${email}`);
        } catch (mailErr) {
          console.error(`[NotificationService] Error sending product alert to ${email}:`, mailErr.message);
        }
      }
      console.log(`[NotificationService] New product broadcast finished: ${deliveredCount}/${emailList.length} sent.`);
    } else {
      console.log(`\n======================================================`);
      console.log(`[SIMULATED EMAIL BROADCAST - NEW JEWELLERY ARRIVAL]`);
      console.log(`To (${emailList.length} subscribers):`, emailList.slice(0, 3).join(', ') + (emailList.length > 3 ? '...' : ''));
      console.log(`Subject: ${emailSubject}`);
      console.log(`New Item: ${product.name} (${product.metal} ${product.purity}, ${product.weight}g)`);
      console.log(`======================================================\n`);
    }

    await Subscriber.updateMany(
      { _id: { $in: activeSubscribers.map((s) => s._id) } },
      { lastProductNotificationAt: new Date() }
    );

    return { success: true, count: emailList.length };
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
