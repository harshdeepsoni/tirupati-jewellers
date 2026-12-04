import nodemailer from 'nodemailer';

export const config = {
  runtime: 'nodejs',
  maxDuration: 30,
};

/**
 * Vercel Serverless SMTP Mail Relay for Render Backend
 * Receives HTTPS (port 443) requests from Render (where SMTP ports 465/587 are blocked)
 * and dispatches emails over Vercel's open port 465/587 using Gmail SMTP.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const expectedSecret = (process.env.MAIL_RELAY_SECRET || '').trim();
  const providedSecret = String(req.headers['x-relay-secret'] || '').trim();

  if (!expectedSecret) {
    return res.status(401).json({
      success: false,
      message: 'MAIL_RELAY_SECRET is not active on Vercel yet. Add MAIL_RELAY_SECRET for Production in Vercel Settings and Redeploy.',
    });
  }

  if (providedSecret !== expectedSecret) {
    return res.status(401).json({
      success: false,
      message: 'MAIL_RELAY_SECRET mismatch between Render and Vercel. Make sure both have the exact same value.',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const messages = Array.isArray(body.messages) ? body.messages : [];

    if (messages.length === 0) {
      return res.status(400).json({ success: false, message: 'No email messages provided.' });
    }

    const smtpUser = process.env.SMTP_USER || body.smtp?.user;
    const smtpPass = process.env.SMTP_PASS || body.smtp?.pass;
    const smtpHost = process.env.SMTP_HOST || body.smtp?.host || 'smtp.gmail.com';
    const smtpPort = parseInt(process.env.SMTP_PORT || body.smtp?.port || '465', 10);

    if (!smtpUser || !smtpPass) {
      return res.status(500).json({
        success: false,
        message: 'SMTP credentials not configured on Vercel mail relay.',
      });
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      pool: true,
      maxConnections: 5,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      tls: { rejectUnauthorized: false },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    const results = await Promise.allSettled(
      messages.map((msg) =>
        transporter.sendMail({
          from: msg.from || `"Tirupati Jewellers, Behror" <${smtpUser}>`,
          to: msg.to,
          replyTo: msg.replyTo || smtpUser,
          subject: msg.subject,
          text: msg.text || undefined,
          html: msg.html,
          headers: msg.headers || undefined,
          attachments: Array.isArray(msg.attachments) ? msg.attachments : undefined,
        })
      )
    );

    transporter.close();

    const sent = results.filter((r) => r.status === 'fulfilled').length;
    const errors = results
      .filter((r) => r.status === 'rejected')
      .map((r) => r.reason?.message || 'Send failed');

    if (sent === 0) {
      return res.status(502).json({
        success: false,
        sent: 0,
        failed: messages.length,
        message: errors[0] || 'All SMTP relay deliveries failed.',
      });
    }

    return res.status(200).json({
      success: true,
      sent,
      failed: messages.length - sent,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Internal relay error',
    });
  }
}
