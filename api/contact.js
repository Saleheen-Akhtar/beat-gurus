import nodemailer from 'nodemailer';

const REQUIRED_FIELDS = ['name', 'email', 'eventType', 'message'];
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAX_IPS = 5000;
const ipRequestLog = new Map();

function setCorsHeaders(res) {
  const allowedOrigin = process.env.CONTACT_ALLOWED_ORIGIN;
  if (allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Vary', 'Origin');
  } else if (process.env.NODE_ENV === 'production') {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
}

function getClientIp(req) {
  const xff = req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip']);
  if (typeof xff === 'string' && xff.length > 0) {
    return xff.split(',')[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const existing = ipRequestLog.get(ip);

  if (!existing || (now - existing.windowStart) > RATE_LIMIT_WINDOW_MS) {
    ipRequestLog.set(ip, { windowStart: now, count: 1, lastSeen: now });
    return false;
  }

  existing.count += 1;
  existing.lastSeen = now;
  ipRequestLog.set(ip, existing);

  if (ipRequestLog.size > RATE_LIMIT_MAX_IPS) {
    for (const [entryIp, value] of ipRequestLog.entries()) {
      if ((now - value.lastSeen) > RATE_LIMIT_WINDOW_MS) {
        ipRequestLog.delete(entryIp);
      }
    }
  }

  return existing.count > RATE_LIMIT_MAX_REQUESTS;
}

function sanitize(value) {
  return String(value || '').trim();
}

function badRequest(res, message) {
  return res.status(400).json({ success: false, message });
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    return res.status(429).json({ success: false, message: 'Too many requests. Please wait a minute.' });
  }

  const data = req.body || {};

  // Honeypot check for bots
  if (data.website) {
    return res.status(200).json({ success: true, message: 'Thank you! Your enquiry has been sent.' });
  }

  for (const field of REQUIRED_FIELDS) {
    if (!sanitize(data[field])) {
      return badRequest(res, `Missing required field: ${field}`);
    }
  }

  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  const clientEmail = sanitize(data.email);
  if (!emailRegex.test(clientEmail)) {
    return badRequest(res, 'Invalid email format.');
  }

  const clientName = sanitize(data.name);
  const clientPhone = sanitize(data.phone) || 'Not provided';
  const eventType = sanitize(data.eventType);
  const eventDate = sanitize(data.date) || 'Date to be finalized';
  const eventLocation = sanitize(data.location) || 'Location to be finalized';
  const clientMessage = sanitize(data.message);
  const submittedAt = sanitize(data.submittedAt) || new Date().toISOString();

  const titanUser = process.env.TITAN_EMAIL_USER || 'bookings@beatgurus.org';
  const titanPass = process.env.TITAN_EMAIL_PASS;
  const titanHost = process.env.TITAN_SMTP_HOST || 'smtp.titan.email';
  const titanPort = parseInt(process.env.TITAN_SMTP_PORT || '465', 10);
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  const webhookToken = process.env.CONTACT_WEBHOOK_TOKEN;

  let emailSent = false;
  let sheetLogged = false;

  // ── 1. SEND EMAILS VIA TITAN SMTP ──────────────────────────────
  if (titanPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: titanHost,
        port: titanPort,
        secure: titanPort === 465,
        auth: {
          user: titanUser,
          pass: titanPass,
        },
      });

      // Email A: Notification to Beat Gurus Band Management
      const adminMailOptions = {
        from: `"Beat Gurus Inquiries" <${titanUser}>`,
        to: titanUser,
        replyTo: `"${clientName}" <${clientEmail}>`,
        subject: `🔥 New Lead: ${eventType} - ${clientName}`,
        text: `New Enquiry Received!\n\nName: ${clientName}\nEmail: ${clientEmail}\nPhone: ${clientPhone}\nEvent Type: ${eventType}\nDate: ${eventDate}\nLocation: ${eventLocation}\n\nMessage:\n${clientMessage}\n\nSubmitted at: ${submittedAt}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #f5f1ec; border-radius: 12px; overflow: hidden; border: 1px solid #d4a72c;">
            <div style="background: #121212; padding: 24px; text-align: center; border-bottom: 2px solid #d4a72c;">
              <h1 style="color: #d4a72c; margin: 0; font-size: 24px; letter-spacing: 2px;">BEAT GURUS</h1>
              <p style="color: #b5ac8a; margin: 4px 0 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">New Event Booking Enquiry</p>
            </div>
            <div style="padding: 28px;">
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #d4a72c; font-weight: bold; width: 140px;">Client Name</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #f5f1ec;">${clientName}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #d4a72c; font-weight: bold;">Email</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1);"><a href="mailto:${clientEmail}" style="color: #f5f1ec; text-decoration: underline;">${clientEmail}</a></td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #d4a72c; font-weight: bold;">Phone</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1);"><a href="tel:${clientPhone}" style="color: #f5f1ec; text-decoration: none;">${clientPhone}</a></td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #d4a72c; font-weight: bold;">Event Type</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #f5f1ec; font-weight: 600;">${eventType}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #d4a72c; font-weight: bold;">Date</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #f5f1ec;">${eventDate}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #d4a72c; font-weight: bold;">Location</td>
                  <td style="padding: 10px 0; border-bottom: 1px solid rgba(245, 241, 236, 0.1); color: #f5f1ec;">${eventLocation}</td>
                </tr>
              </table>
              <div style="background: rgba(245, 241, 236, 0.05); padding: 18px; border-radius: 8px; border-left: 3px solid #d4a72c;">
                <p style="margin: 0 0 8px; color: #d4a72c; font-weight: bold; font-size: 13px; text-transform: uppercase;">Message from Client:</p>
                <p style="margin: 0; color: #f5f1ec; line-height: 1.6; white-space: pre-wrap;">${clientMessage}</p>
              </div>
              <div style="margin-top: 24px; text-align: center;">
                <a href="mailto:${clientEmail}?subject=Re: Beat Gurus Enquiry - ${encodeURIComponent(eventType)}" style="display: inline-block; background: #d4a72c; color: #1a1a1a; font-weight: bold; padding: 12px 28px; border-radius: 40px; text-decoration: none; text-transform: uppercase; letter-spacing: 1px; font-size: 13px;">Reply to Client</a>
              </div>
            </div>
            <div style="background: #121212; padding: 16px; text-align: center; font-size: 12px; color: rgba(245, 241, 236, 0.5); border-top: 1px solid rgba(245, 241, 236, 0.1);">
              Beat Gurus Live Acoustic Percussion • Bangalore, India
            </div>
          </div>
        `,
      };

      // Email B: Automated Confirmation to the Customer
      const clientMailOptions = {
        from: `"Beat Gurus" <${titanUser}>`,
        to: clientEmail,
        replyTo: titanUser,
        subject: `We've received your enquiry — Beat Gurus`,
        text: `Hi ${clientName},\n\nThank you for reaching out to Beat Gurus! We have received your enquiry for your upcoming ${eventType}.\n\nOur management team is reviewing your requirements and will get back to you shortly.\n\nIn the meantime, feel free to explore our live performances:\nYouTube: https://m.youtube.com/@BeatGurus\nInstagram: https://www.instagram.com/beat_gurus\n\nRaw Acoustic Energy,\nBeat Gurus Management\n${titanUser}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #1a1a1a; color: #f5f1ec; border-radius: 12px; overflow: hidden; border: 1px solid #d4a72c;">
            <div style="background: #121212; padding: 32px 24px; text-align: center; border-bottom: 2px solid #d4a72c;">
              <h1 style="color: #d4a72c; margin: 0; font-size: 28px; letter-spacing: 3px;">BEAT GURUS</h1>
              <p style="color: #f5f1ec; margin: 8px 0 0; font-size: 14px; font-weight: 300; letter-spacing: 1px;">Raw Acoustic Energy</p>
            </div>
            <div style="padding: 32px 28px;">
              <h2 style="color: #f5f1ec; font-size: 20px; margin-top: 0;">Hi ${clientName},</h2>
              <p style="color: rgba(245, 241, 236, 0.85); line-height: 1.7; font-size: 15px;">
                Thank you for reaching out to <strong>Beat Gurus</strong>! We've successfully received your booking inquiry for your upcoming <strong>${eventType}</strong>.
              </p>
              <p style="color: rgba(245, 241, 236, 0.85); line-height: 1.7; font-size: 15px;">
                Our management team is reviewing your details and will get back to you within <strong>24 hours</strong> with our availability, setup options, and technical requirements.
              </p>
              <div style="background: rgba(212, 167, 44, 0.08); border-left: 3px solid #d4a72c; padding: 16px 20px; border-radius: 6px; margin: 24px 0;">
                <p style="margin: 0; font-size: 14px; color: #f5f1ec;">
                  <strong>Enquiry Summary:</strong><br/>
                  • Event: ${eventType}<br/>
                  • Date: ${eventDate}<br/>
                  • Location: ${eventLocation}
                </p>
              </div>
              <p style="color: rgba(245, 241, 236, 0.85); line-height: 1.7; font-size: 15px;">
                In the meantime, feel free to experience our sound and past stage performances:
              </p>
              <div style="display: flex; gap: 12px; margin: 20px 0;">
                <a href="https://m.youtube.com/@BeatGurus" target="_blank" style="display: inline-block; background: #d4a72c; color: #1a1a1a; font-weight: bold; padding: 10px 20px; border-radius: 30px; text-decoration: none; font-size: 13px;">Watch on YouTube</a>
                <a href="https://www.instagram.com/beat_gurus" target="_blank" style="display: inline-block; background: transparent; border: 1.5px solid #d4a72c; color: #d4a72c; font-weight: bold; padding: 10px 20px; border-radius: 30px; text-decoration: none; font-size: 13px;">Follow on Instagram</a>
              </div>
              <p style="color: rgba(245, 241, 236, 0.6); font-size: 13px; margin-top: 32px; border-top: 1px solid rgba(245, 241, 236, 0.1); padding-top: 16px;">
                If your enquiry is urgent, you can also reach our team directly at <a href="mailto:${titanUser}" style="color: #d4a72c;">${titanUser}</a>.
              </p>
            </div>
            <div style="background: #121212; padding: 16px; text-align: center; font-size: 12px; color: rgba(245, 241, 236, 0.5); border-top: 1px solid rgba(245, 241, 236, 0.1);">
              Beat Gurus • Bangalore, India • The Rhythm of the Soul
            </div>
          </div>
        `,
      };

      await Promise.all([
        transporter.sendMail(adminMailOptions),
        transporter.sendMail(clientMailOptions),
      ]);

      emailSent = true;
      console.log('✅ Titan emails successfully dispatched to admin and client.');
    } catch (mailError) {
      console.error('⚠️ Titan SMTP delivery error:', mailError);
    }
  } else {
    console.warn('⚠️ TITAN_EMAIL_PASS not configured. Skipping SMTP send.');
  }

  // ── 2. LOG LEAD TO GOOGLE SHEETS WEBHOOK ───────────────────────
  if (webhookUrl) {
    try {
      const sheetResponse = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: clientName,
          email: clientEmail,
          phone: clientPhone,
          eventType,
          date: eventDate,
          location: eventLocation,
          message: clientMessage,
          submittedAt,
          ...(webhookToken ? { token: webhookToken } : {}),
        }),
      });

      if (sheetResponse.ok) {
        sheetLogged = true;
        console.log('✅ Lead successfully logged to Google Sheets.');
      } else {
        console.warn('⚠️ Google Sheets webhook responded with status:', sheetResponse.status);
      }
    } catch (sheetError) {
      console.error('⚠️ Google Sheets webhook error:', sheetError);
    }
  }

  // ── 3. TERTIARY FALLBACK: WEB3FORMS (IF CONFIGURED) ───────────
  const web3formsKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (!emailSent && web3formsKey) {
    try {
      await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: `New Beat Gurus Enquiry - ${eventType}`,
          name: clientName,
          email: clientEmail,
          phone: clientPhone,
          eventType,
          date: eventDate,
          location: eventLocation,
          message: clientMessage,
        }),
      });
      emailSent = true;
    } catch (w3Error) {
      console.error('⚠️ Web3Forms fallback error:', w3Error);
    }
  }

  // Return success response to the frontend
  return res.status(200).json({
    success: true,
    message: 'Thank you! Your enquiry has been sent successfully.',
    details: {
      emailSent,
      sheetLogged,
    },
  });
}
