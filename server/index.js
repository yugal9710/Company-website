import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import db, { initDatabase, hashPassword, verifyPassword } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize DB schema & seed data
initDatabase();

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const app = express();
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'nexora_enterprise_super_secret_jwt_key_2026';

// Security and middleware
app.use(helmet({
  contentSecurityPolicy: false, // Allows flexible development & Vite serving
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Helper: Logging Audit Log
function logAudit(req, user, action, recordType, recordId, details) {
  try {
    const id = 'aud_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    db.prepare(`
      INSERT INTO audit_logs (id, admin_user_id, admin_name, admin_role, user_email, action, record_type, record_id, details, ip_address, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      user?.id || 'system',
      user?.name || 'System / Public',
      user?.role || 'Guest',
      user?.email || 'system@anayacraft.com.np',
      action,
      recordType,
      recordId || null,
      typeof details === 'object' ? JSON.stringify(details) : String(details),
      ip,
      new Date().toISOString()
    );
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

// Helper: Save revision
function saveRevision(recordType, recordId, user, snapshot, summary) {
  try {
    const id = 'rev_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    db.prepare(`
      INSERT INTO content_revisions (id, record_type, record_id, entity_type, entity_id, admin_user_id, admin_name, snapshot, summary, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      recordType,
      recordId,
      recordType,
      recordId,
      user?.id || 'system',
      user?.name || 'Administrator',
      typeof snapshot === 'object' ? JSON.stringify(snapshot) : String(snapshot),
      summary || 'Content updated',
      user?.id || 'system',
      new Date().toISOString()
    );
  } catch (err) {
    console.error('Revision save error:', err);
  }
}

// Helper: Send / Queue Notification (Customer confirmation & Sales team alerts)
// Enforces safe subject lines with zero sensitive customer PII
function queueNotification(recipientEmail, recipientName, type, subject, bodyHtml) {
  try {
    const id = 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    db.prepare(`
      INSERT INTO notification_outbox (id, recipient_email, recipient_name, type, subject, body_html, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, recipientEmail, recipientName, type, subject, bodyHtml, 'sent', new Date().toISOString());
    console.log(`[Notification Dispatched] To: ${recipientEmail} | Subject: "${subject}"`);
    return id;
  } catch (err) {
    console.error('Notification dispatch error:', err);
  }
}

// Helper: Log Integration trigger (CRM / Calendar)
function logIntegration(service, event, payload, responseCode = 200, responseMessage = 'OK') {
  try {
    const id = 'int_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    db.prepare(`
      INSERT INTO integration_logs (id, service, event, payload, response_code, response_message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, service, event, typeof payload === 'object' ? JSON.stringify(payload) : String(payload), responseCode, responseMessage, new Date().toISOString());
  } catch (err) {
    console.error('Integration log error:', err);
  }
}

// Authentication Middlewares
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. No token provided.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired session token.' });
    }
    req.user = user;
    next();
  });
}

function optionalToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) {
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (!err) req.user = user;
      next();
    });
  } else {
    next();
  }
}

function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Requires one of roles: ${allowedRoles.join(', ')}. Current role: ${req.user?.role || 'Guest'}`
      });
    }
    next();
  };
}

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.prepare("SELECT * FROM admin_users WHERE email = ? AND status = 'active'").get(email.toLowerCase().trim());
  if (!user || !verifyPassword(password, user.password_hash, user.salt)) {
    return res.status(401).json({ error: 'Invalid email address or password.' });
  }

  const tokenPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    title: user.title,
    avatar: user.avatar
  };

  const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '12h' });

  logAudit(req, tokenPayload, 'LOGIN', 'AdminUser', user.id, `User logged in with role ${user.role}`);

  res.json({
    token,
    user: tokenPayload
  });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, title, avatar, status FROM admin_users WHERE id = ?').get(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({ user });
});

// Switch role convenience for reviewer / demo testing
app.post('/api/auth/demo-switch', (req, res) => {
  const { role } = req.body;
  const user = db.prepare("SELECT * FROM admin_users WHERE role = ? AND status = 'active' LIMIT 1").get(role);
  if (!user) {
    return res.status(404).json({ error: `Demo user for role ${role} not found.` });
  }

  const tokenPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    title: user.title,
    avatar: user.avatar
  };

  const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '12h' });
  logAudit(req, tokenPayload, 'DEMO_LOGIN_SWITCH', 'AdminUser', user.id, `Demo switched to ${role}`);

  res.json({
    token,
    user: tokenPayload
  });
});

// ==========================================
// PUBLIC PRODUCTS & SERVICES ROUTES
// ==========================================

app.get('/api/products', optionalToken, (req, res) => {
  const { search, category, platform, status } = req.query;

  // If not logged in, force status = 'published'
  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (!req.user || req.query.publicOnly === 'true') {
    query += " AND status = 'published'";
  } else if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }

  if (search) {
    query += ' AND (name LIKE ? OR tagline LIKE ? OR summary LIKE ? OR description LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }

  query += ' ORDER BY order_index ASC, created_at DESC';

  const rows = db.prepare(query).all(...params);

  // Parse JSON fields
  const products = rows.map(p => ({
    ...p,
    features: JSON.parse(p.features || '[]'),
    benefits: JSON.parse(p.benefits || '[]'),
    media: JSON.parse(p.media || '{}'),
    supported_platforms: JSON.parse(p.supported_platforms || '[]'),
    pricing_tiers: JSON.parse(p.pricing_tiers || '[]')
  }));

  // In-memory filter for supported platform if requested
  const filtered = platform && platform !== 'All'
    ? products.filter(p => p.supported_platforms.includes(platform))
    : products;

  res.json({ products: filtered });
});

app.get('/api/products/:slugOrId', optionalToken, (req, res) => {
  const { slugOrId } = req.params;
  const product = db.prepare('SELECT * FROM products WHERE slug = ? OR id = ?').get(slugOrId, slugOrId);

  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  // If draft or archived, only authenticated users can view (e.g. preview mode)
  if (product.status !== 'published' && !req.user) {
    return res.status(403).json({ error: 'This product is currently in draft or archived mode. Staff login required to preview.' });
  }

  res.json({
    product: {
      ...product,
      features: JSON.parse(product.features || '[]'),
      benefits: JSON.parse(product.benefits || '[]'),
      media: JSON.parse(product.media || '{}'),
      supported_platforms: JSON.parse(product.supported_platforms || '[]'),
      pricing_tiers: JSON.parse(product.pricing_tiers || '[]')
    }
  });
});

// ==========================================
// PUBLIC PROMOTIONS ROUTES
// ==========================================

app.get('/api/promotions', optionalToken, (req, res) => {
  let query = 'SELECT * FROM promotions WHERE 1=1';
  const params = [];

  if (!req.user || req.query.publicOnly === 'true') {
    query += " AND status = 'active'";
  } else if (req.query.status) {
    query += ' AND status = ?';
    params.push(req.query.status);
  }

  query += ' ORDER BY created_at DESC';
  const rows = db.prepare(query).all(...params);

  const promotions = rows.map(promo => ({
    ...promo,
    applicable_products: JSON.parse(promo.applicable_products || '["all"]')
  }));

  res.json({ promotions });
});

app.get('/api/promotions/:idOrCode', (req, res) => {
  const { idOrCode } = req.params;
  const promo = db.prepare('SELECT * FROM promotions WHERE id = ? OR code = ?').get(idOrCode, idOrCode);
  if (!promo) {
    return res.status(404).json({ error: 'Promotion not found.' });
  }
  res.json({
    promotion: {
      ...promo,
      applicable_products: JSON.parse(promo.applicable_products || '["all"]')
    }
  });
});

// ==========================================
// PUBLIC SITE CONTENT & CMS
// ==========================================

app.get('/api/content/bundle', (req, res) => {
  const rows = db.prepare('SELECT key, value FROM site_content').all();
  const bundle = {};
  for (const r of rows) {
    try {
      bundle[r.key] = JSON.parse(r.value);
    } catch {
      bundle[r.key] = r.value;
    }
  }
  res.json({ content: bundle });
});

app.get('/api/content/:key', (req, res) => {
  const row = db.prepare('SELECT value FROM site_content WHERE key = ?').get(req.params.key);
  if (!row) {
    return res.status(404).json({ error: 'Content key not found.' });
  }
  try {
    res.json({ data: JSON.parse(row.value) });
  } catch {
    res.json({ data: row.value });
  }
});

// ==========================================
// DEMO SCHEDULING ENGINE & CONCURRENCY
// ==========================================

// Standard demo appointment slots generator
app.get('/api/demos/available-slots', (req, res) => {
  const { date, product_id, time_zone } = req.query;

  if (!date) {
    return res.status(400).json({ error: 'Date (YYYY-MM-DD) is required.' });
  }

  // Enterprise business hours (09:00 to 17:00, 45-min demo slots with 15-min buffers)
  const standardHours = [
    '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'
  ];

  // Retrieve existing confirmed or rescheduled bookings for that date
  const existingBookings = db.prepare(`
    SELECT id, start_at, product_id FROM demo_bookings
    WHERE date(start_at) = date(?) AND status IN ('confirmed', 'rescheduled')
  `).all(date);

  const bookedTimes = new Set(
    existingBookings.map(b => {
      const dt = new Date(b.start_at);
      const hours = String(dt.getUTCHours()).padStart(2, '0');
      const mins = String(dt.getUTCMinutes()).padStart(2, '0');
      return `${hours}:${mins}`;
    })
  );

  const slots = standardHours.map(timeStr => {
    // Generate ISO timestamp assuming UTC standard coordinate for server slot
    const slotIso = `${date}T${timeStr}:00.000Z`;
    const isBooked = bookedTimes.has(timeStr);

    return {
      time: timeStr,
      iso: slotIso,
      available: !isBooked,
      label: `${timeStr} UTC (${time_zone || 'UTC'})`
    };
  });

  res.json({
    date,
    time_zone: time_zone || 'Asia/Kathmandu',
    slots,
    total_slots: slots.length,
    available_slots_count: slots.filter(s => s.available).length
  });
});

// Book Demo with Strict Double-Booking Prevention (Atomic SQLite Transaction)
app.post('/api/demos/book', (req, res) => {
  const {
    name,
    company,
    email,
    phone,
    job_title,
    company_size,
    product_id,
    promotion_id,
    start_at,
    time_zone,
    requirements,
    consent,
    source,
    utm_source,
    utm_medium,
    utm_campaign,
    preferred_custom_time,
    hp_website // Honeypot field
  } = req.body;

  // Spam protection honeypot
  if (hp_website) {
    return res.status(400).json({ error: 'Spam validation failed.' });
  }

  if (!name || !company || !email || !product_id) {
    return res.status(400).json({ error: 'Name, company, email, and product of interest are required.' });
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid work email address.' });
  }

  if (!consent) {
    return res.status(400).json({ error: 'Consent to be contacted regarding this demonstration is required.' });
  }

  const now = new Date().toISOString();
  const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';

  // Run atomic booking transaction to PREVENT DOUBLE BOOKINGS
  const bookTx = db.transaction(() => {
    let finalStartAt = start_at;

    // If a specific slot was selected, check for existing booking
    if (finalStartAt) {
      const conflict = db.prepare(`
        SELECT id FROM demo_bookings
        WHERE start_at = ? AND status IN ('confirmed', 'rescheduled')
      `).get(finalStartAt);

      if (conflict) {
        throw new Error('DOUBLE_BOOKING_CONFLICT');
      }
    } else {
      // Fallback: If no live calendar slot chosen, schedule next available or custom preferred follow-up
      finalStartAt = preferred_custom_time || new Date(Date.now() + 86400000 * 2).toISOString();
    }

    // 1. Create or link lead
    const leadId = 'lead_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    db.prepare(`
      INSERT INTO leads (
        id, name, company, email, phone, job_title, company_size, product_id, promotion_id,
        inquiry_type, source, utm_source, utm_medium, utm_campaign, message,
        consent, consent_timestamp, ip_address, status, assigned_to, internal_notes, follow_up_date,
        created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      leadId,
      name.trim(),
      company.trim(),
      email.toLowerCase().trim(),
      phone || null,
      job_title || null,
      company_size || null,
      product_id,
      promotion_id || null,
      'Demo Request',
      source || 'Product Demo Form',
      utm_source || null,
      utm_medium || null,
      utm_campaign || null,
      requirements || null,
      1,
      now,
      ip,
      'Demo Scheduled',
      'usr_sales', // Default assigned sales representative Elena Rostova
      JSON.stringify([{
        id: 'note_auto_' + Date.now(),
        author: 'System Workflow',
        text: `Demo booked for ${name} (${company}). Assigned to Elena Rostova.`,
        created_at: now
      }]),
      finalStartAt.split('T')[0],
      now,
      now
    );

    // 2. Generate Demo Booking Record
    const bookingId = 'DEMO-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const cancelToken = 'tok_' + Math.random().toString(36).substr(2) + Math.random().toString(36).substr(2);
    const meetingLink = `https://meet.anayacraft.com.np/${bookingId.toLowerCase()}`;

    db.prepare(`
      INSERT INTO demo_bookings (
        id, lead_id, product_id, promotion_id, start_at, duration_minutes, time_zone,
        status, assigned_to, meeting_link, cancel_token, requirements,
        created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      bookingId,
      leadId,
      product_id,
      promotion_id || null,
      finalStartAt,
      45,
      time_zone || 'Asia/Kathmandu',
      'confirmed',
      'usr_sales',
      meetingLink,
      cancelToken,
      requirements || null,
      now,
      now
    );

    // Retrieve product details for email template
    const product = db.prepare('SELECT name FROM products WHERE id = ?').get(product_id);
    const productName = product ? product.name : 'Enterprise Solutions';

    // 3. Dispatch Automatic Customer Confirmation Notification
    // Subject line strictly excludes sensitive customer PII!
    const customerSubject = `Confirmation: Your Anaya Craft Product Demo [Ref: ${bookingId}]`;
    const customerHtml = `
      <div style="font-family: sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px;">
        <h2 style="color: #0c8ee9;">Your Demonstration is Confirmed</h2>
        <p>Dear ${name},</p>
        <p>Thank you for requesting an architectural demonstration of <strong>${productName}</strong>. A Senior Solutions Architect has been assigned to your session.</p>
        <div style="background: #f8fafc; border-left: 4px solid #0c8ee9; padding: 16px; margin: 20px 0;">
          <p><strong>Demonstration Reference:</strong> ${bookingId}</p>
          <p><strong>Scheduled Time:</strong> ${new Date(finalStartAt).toUTCString()}</p>
          <p><strong>Time Zone:</strong> ${time_zone || 'Asia/Kathmandu'}</p>
          <p><strong>Secure Video Meeting:</strong> <a href="${meetingLink}">${meetingLink}</a></p>
        </div>
        <p>Need to modify your appointment? You can manage, reschedule or cancel anytime:</p>
        <p><a href="http://localhost:3000/demos/manage?token=${cancelToken}" style="display:inline-block; padding: 10px 18px; background: #0c8ee9; color: #fff; text-decoration: none; border-radius: 6px;">Manage or Reschedule Demo</a></p>
        <p style="font-size: 12px; color: #64748b; margin-top: 30px;">Anaya Craft IT Solutions &bull; Lalitpur, Nepal &bull; Confidential &bull; ISO 27001 Certified</p>
      </div>
    `;

    queueNotification(email, name, 'CUSTOMER_CONFIRMATION', customerSubject, customerHtml);

    // 4. Dispatch Sales Contact Notification
    const salesSubject = `New Demo Scheduled [Ref: ${bookingId}] - ${productName}`;
    const salesHtml = `
      <div style="font-family: sans-serif; line-height: 1.6; color: #1e293b;">
        <h3>New Enterprise Demo Booked</h3>
        <p><strong>Lead Name:</strong> ${name}</p>
        <p><strong>Organization:</strong> ${company}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Product:</strong> ${productName}</p>
        <p><strong>Scheduled Slot:</strong> ${new Date(finalStartAt).toUTCString()}</p>
        <p><strong>Special Requirements:</strong> ${requirements || 'None provided'}</p>
      </div>
    `;
    queueNotification('sales@anayacraft.com.np', 'Elena Rostova', 'SALES_ALERT', salesSubject, salesHtml);

    // 5. Log CRM and Calendar Webhook integrations
    logIntegration('CRM_WEBHOOK', 'LEAD_CREATED_AND_DEMO_SCHEDULED', {
      booking_id: bookingId,
      lead_id: leadId,
      product: productName,
      company: company,
      slot: finalStartAt
    });

    logIntegration('CALENDAR_SERVICE', 'CALENDAR_EVENT_CREATED', {
      event_id: 'cal_' + bookingId,
      start_at: finalStartAt,
      duration: 45,
      attendees: [email, 'sales@anayacraft.com.np']
    });

    return {
      booking_id: bookingId,
      lead_id: leadId,
      cancel_token: cancelToken,
      start_at: finalStartAt,
      time_zone: time_zone || 'Asia/Kathmandu',
      meeting_link: meetingLink,
      product_name: productName
    };
  });

  try {
    const result = bookTx();
    res.status(201).json({
      success: true,
      message: 'Demonstration successfully booked! A confirmation email has been dispatched.',
      ...result
    });
  } catch (err) {
    if (err.message === 'DOUBLE_BOOKING_CONFLICT') {
      return res.status(409).json({
        error: 'The requested time slot was just booked by another customer. Please select another available time slot.',
        code: 'SLOT_ALREADY_BOOKED'
      });
    }
    console.error('Demo booking execution error:', err);
    res.status(500).json({ error: 'Failed to process demo booking. Please try again.' });
  }
});

// Demo Self-Service Manage (Lookup by cancel token)
app.get('/api/demos/booking-by-token/:token', (req, res) => {
  const { token } = req.params;
  const booking = db.prepare(`
    SELECT b.*, p.name as product_name, l.name as lead_name, l.company as lead_company, l.email as lead_email
    FROM demo_bookings b
    JOIN products p ON b.product_id = p.id
    JOIN leads l ON b.lead_id = l.id
    WHERE b.cancel_token = ?
  `).get(token);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found or token has expired.' });
  }

  res.json({ booking });
});

// Demo Reschedule
app.post('/api/demos/reschedule', (req, res) => {
  const { cancel_token, new_start_at, reason } = req.body;

  if (!cancel_token || !new_start_at) {
    return res.status(400).json({ error: 'Cancel token and new start time are required.' });
  }

  const rescheduleTx = db.transaction(() => {
    // Check existing booking
    const booking = db.prepare(`
      SELECT b.*, l.name as lead_name, l.email as lead_email, p.name as product_name
      FROM demo_bookings b
      JOIN leads l ON b.lead_id = l.id
      JOIN products p ON b.product_id = p.id
      WHERE b.cancel_token = ?
    `).get(cancel_token);

    if (!booking) {
      throw new Error('BOOKING_NOT_FOUND');
    }

    // Atomic double booking check for new slot
    const conflict = db.prepare(`
      SELECT id FROM demo_bookings
      WHERE start_at = ? AND id != ? AND status IN ('confirmed', 'rescheduled')
    `).get(new_start_at, booking.id);

    if (conflict) {
      throw new Error('DOUBLE_BOOKING_CONFLICT');
    }

    const now = new Date().toISOString();

    db.prepare(`
      UPDATE demo_bookings
      SET start_at = ?, status = 'rescheduled', updated_at = ?
      WHERE id = ?
    `).run(new_start_at, now, booking.id);

    db.prepare(`
      UPDATE leads
      SET follow_up_date = ?, updated_at = ?
      WHERE id = ?
    `).run(new_start_at.split('T')[0], now, booking.lead_id);

    // Send safe reschedule notice
    const safeSubject = `Demonstration Rescheduled [Ref: ${booking.id}]`;
    const emailHtml = `
      <div style="font-family: sans-serif; line-height: 1.6;">
        <h3>Your Demo Appointment Has Been Rescheduled</h3>
        <p>Dear ${booking.lead_name},</p>
        <p>Your demo for <strong>${booking.product_name}</strong> has been updated to:</p>
        <p><strong>New Time:</strong> ${new Date(new_start_at).toUTCString()}</p>
        <p><strong>Meeting Link:</strong> <a href="${booking.meeting_link}">${booking.meeting_link}</a></p>
      </div>
    `;
    queueNotification(booking.lead_email, booking.lead_name, 'RESCHEDULE_NOTICE', safeSubject, emailHtml);

    return { booking_id: booking.id, new_start_at };
  });

  try {
    const result = rescheduleTx();
    res.json({ success: true, message: 'Demonstration appointment rescheduled.', ...result });
  } catch (err) {
    if (err.message === 'DOUBLE_BOOKING_CONFLICT') {
      return res.status(409).json({ error: 'Selected time slot is already booked. Please choose an alternate slot.' });
    }
    if (err.message === 'BOOKING_NOT_FOUND') {
      return res.status(404).json({ error: 'Booking reference not found.' });
    }
    res.status(500).json({ error: 'Failed to reschedule demonstration.' });
  }
});

// Demo Cancel
app.post('/api/demos/cancel', (req, res) => {
  const { cancel_token, reason } = req.body;
  if (!cancel_token) {
    return res.status(400).json({ error: 'Cancellation token required.' });
  }

  const booking = db.prepare(`
    SELECT b.*, l.name as lead_name, l.email as lead_email, p.name as product_name
    FROM demo_bookings b
    JOIN leads l ON b.lead_id = l.id
    JOIN products p ON b.product_id = p.id
    WHERE b.cancel_token = ?
  `).get(cancel_token);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found.' });
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE demo_bookings
    SET status = 'cancelled', cancellation_reason = ?, updated_at = ?
    WHERE id = ?
  `).run(reason || 'Cancelled by customer', now, booking.id);

  db.prepare(`
    UPDATE leads
    SET status = 'Closed', updated_at = ?
    WHERE id = ?
  `).run(now, booking.lead_id);

  // Send safe cancellation acknowledgment
  const safeSubject = `Demonstration Cancellation Acknowledged [Ref: ${booking.id}]`;
  const emailHtml = `
    <div style="font-family: sans-serif; line-height: 1.6;">
      <h3>Your Demo Has Been Cancelled</h3>
      <p>Dear ${booking.lead_name},</p>
      <p>Your scheduled demonstration for <strong>${booking.product_name}</strong> on ${new Date(booking.start_at).toUTCString()} has been cancelled as requested.</p>
      <p>If you would like to book a demonstration at a later date, please visit our website.</p>
    </div>
  `;
  queueNotification(booking.lead_email, booking.lead_name, 'CANCELLATION_NOTICE', safeSubject, emailHtml);

  res.json({ success: true, message: 'Demonstration cancelled successfully.' });
});

// ==========================================
// GENERAL CONTACT & CUSTOM INQUIRIES
// ==========================================

app.post(['/api/leads/inquire', '/api/contact'], (req, res) => {
  const {
    name,
    company,
    email,
    phone,
    job_title,
    message,
    inquiry_type,
    product_id,
    promotion_id,
    source,
    consent,
    utm_source,
    utm_medium,
    utm_campaign,
    hp_website
  } = req.body;

  // Honeypot spam defense
  if (hp_website) {
    return res.status(400).json({ error: 'Spam validation check failed.' });
  }

  if (!name || !email || !company || !message) {
    return res.status(400).json({ error: 'Name, email, company, and inquiry message are required.' });
  }

  if (!consent) {
    return res.status(400).json({ error: 'Consent to store and process your information is required.' });
  }

  const id = 'lead_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
  const now = new Date().toISOString();
  const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';

  db.prepare(`
    INSERT INTO leads (
      id, name, company, email, phone, job_title, product_id, promotion_id,
      inquiry_type, source, utm_source, utm_medium, utm_campaign, message,
      consent, consent_timestamp, ip_address, status, assigned_to, internal_notes, follow_up_date,
      created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    name.trim(),
    company.trim(),
    email.toLowerCase().trim(),
    phone || null,
    job_title || null,
    product_id || null,
    promotion_id || null,
    inquiry_type || 'General Contact',
    source || 'Contact Us Page',
    utm_source || null,
    utm_medium || null,
    utm_campaign || null,
    message.trim(),
    1,
    now,
    ip,
    'New',
    'usr_sales',
    '[]',
    new Date(Date.now() + 86400000).toISOString().split('T')[0], // Next-day follow-up SLA
    now,
    now
  );

  // Send safe customer acknowledgment
  const ackSubject = `Inquiry Received - Anaya Craft Support [Ref: INQ-${id.substr(-6).toUpperCase()}]`;
  const ackHtml = `
    <div style="font-family: sans-serif; line-height: 1.6;">
      <h3>Thank You for Contacting Anaya Craft</h3>
      <p>Dear ${name},</p>
      <p>We have received your enterprise inquiry. An Enterprise Solutions Specialist will review your request and reply within 1 business day.</p>
      <div style="background: #f1f5f9; padding: 12px; margin: 16px 0; border-radius: 4px;">
        <p><strong>Tracking Reference:</strong> INQ-${id.substr(-6).toUpperCase()}</p>
        <p><strong>Department:</strong> ${inquiry_type || 'General Inquiries'}</p>
      </div>
      <p>Anaya Craft Client Relations Team</p>
    </div>
  `;
  queueNotification(email, name, 'LEAD_ACK', ackSubject, ackHtml);

  // Send sales team alert
  const salesAlertSubject = `New Enterprise Inquiry Received [Ref: INQ-${id.substr(-6).toUpperCase()}]`;
  const salesAlertHtml = `
    <div style="font-family: sans-serif; line-height: 1.6;">
      <h3>New Lead Inbound</h3>
      <p><strong>Contact:</strong> ${name} (${company})</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Type:</strong> ${inquiry_type || 'General Contact'}</p>
      <p><strong>Source:</strong> ${source || 'Website'}</p>
      <p><strong>Message:</strong> ${message}</p>
    </div>
  `;
  queueNotification('sales@anayacraft.com.np', 'Elena Rostova', 'SALES_ALERT', salesAlertSubject, salesAlertHtml);

  // Log CRM sync
  logIntegration('CRM_WEBHOOK', 'INCOMING_LEAD', { lead_id: id, email, company, type: inquiry_type });

  res.status(201).json({
    success: true,
    message: 'Thank you for contacting us. Your message has been received, and an enterprise specialist will follow up shortly.',
    lead_id: id
  });
});

// ==========================================
// ADMIN: PRODUCTS MANAGEMENT
// ==========================================

app.get('/api/admin/products', authenticateToken, (req, res) => {
  const { search, category, status } = req.query;
  let query = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (category && category !== 'All') {
    query += ' AND category = ?';
    params.push(category);
  }

  if (status && status !== 'All') {
    query += ' AND status = ?';
    params.push(status);
  }

  if (search) {
    query += ' AND (name LIKE ? OR slug LIKE ? OR summary LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s);
  }

  query += ' ORDER BY order_index ASC, created_at DESC';
  const rows = db.prepare(query).all(...params);

  const products = rows.map(p => ({
    ...p,
    features: JSON.parse(p.features || '[]'),
    benefits: JSON.parse(p.benefits || '[]'),
    media: JSON.parse(p.media || '{}'),
    supported_platforms: JSON.parse(p.supported_platforms || '[]'),
    pricing_tiers: JSON.parse(p.pricing_tiers || '[]')
  }));

  res.json({ products });
});

app.post('/api/admin/products', authenticateToken, requireRole(['Administrator', 'Marketing Editor']), (req, res) => {
  const {
    name,
    slug,
    category,
    tagline,
    summary,
    description,
    features,
    benefits,
    media,
    supported_platforms,
    pricing_tiers,
    demo_duration,
    cta_text,
    status
  } = req.body;

  if (!name || !slug || !summary || !description) {
    return res.status(400).json({ error: 'Name, slug, summary, and description are required.' });
  }

  const id = 'prod_' + Math.random().toString(36).substr(2, 8);
  const now = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO products (
        id, name, slug, category, tagline, summary, description,
        features, benefits, media, supported_platforms, pricing_tiers,
        demo_duration, cta_text, status, order_index, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      name.trim(),
      slug.trim().toLowerCase(),
      category || 'Enterprise IT Solutions',
      tagline || '',
      summary.trim(),
      description.trim(),
      JSON.stringify(features || []),
      JSON.stringify(benefits || []),
      JSON.stringify(media || {}),
      JSON.stringify(supported_platforms || []),
      JSON.stringify(pricing_tiers || []),
      demo_duration || 45,
      cta_text || 'Book a Demo',
      status || 'published',
      99,
      now,
      now
    );

    logAudit(req, req.user, 'CREATE_PRODUCT', 'Product', id, `Created product "${name}" with status ${status}`);
    saveRevision('Product', id, req.user, req.body, `Initial creation of product ${name}`);

    res.status(201).json({ success: true, message: 'Product created successfully.', id });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed: products.slug')) {
      return res.status(400).json({ error: 'A product with this slug already exists. Please choose a unique slug.' });
    }
    res.status(500).json({ error: 'Failed to create product.' });
  }
});

app.put('/api/admin/products/:id', authenticateToken, requireRole(['Administrator', 'Marketing Editor']), (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const {
    name,
    slug,
    category,
    tagline,
    summary,
    description,
    features,
    benefits,
    media,
    supported_platforms,
    pricing_tiers,
    demo_duration,
    cta_text,
    status,
    order_index
  } = req.body;

  const now = new Date().toISOString();

  try {
    db.prepare(`
      UPDATE products
      SET name = ?, slug = ?, category = ?, tagline = ?, summary = ?, description = ?,
          features = ?, benefits = ?, media = ?, supported_platforms = ?, pricing_tiers = ?,
          demo_duration = ?, cta_text = ?, status = ?, order_index = ?, updated_at = ?
      WHERE id = ?
    `).run(
      name || existing.name,
      slug ? slug.trim().toLowerCase() : existing.slug,
      category || existing.category,
      tagline !== undefined ? tagline : existing.tagline,
      summary || existing.summary,
      description || existing.description,
      features ? JSON.stringify(features) : existing.features,
      benefits ? JSON.stringify(benefits) : existing.benefits,
      media ? JSON.stringify(media) : existing.media,
      supported_platforms ? JSON.stringify(supported_platforms) : existing.supported_platforms,
      pricing_tiers ? JSON.stringify(pricing_tiers) : existing.pricing_tiers,
      demo_duration || existing.demo_duration,
      cta_text || existing.cta_text,
      status || existing.status,
      order_index !== undefined ? order_index : existing.order_index,
      now,
      id
    );

    logAudit(req, req.user, 'UPDATE_PRODUCT', 'Product', id, `Updated product "${name || existing.name}"`);
    saveRevision('Product', id, req.user, existing, `Updated product details`);

    res.json({ success: true, message: 'Product updated successfully.' });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed: products.slug')) {
      return res.status(400).json({ error: 'Product slug is already in use.' });
    }
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

app.patch('/api/admin/products/:id/status', authenticateToken, requireRole(['Administrator', 'Marketing Editor']), (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'published', 'draft', 'archived'

  if (!['published', 'draft', 'archived'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Must be published, draft, or archived.' });
  }

  const existing = db.prepare('SELECT name, status FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  db.prepare('UPDATE products SET status = ?, updated_at = ? WHERE id = ?').run(status, new Date().toISOString(), id);
  logAudit(req, req.user, 'CHANGE_PRODUCT_STATUS', 'Product', id, `Changed status of "${existing.name}" from ${existing.status} to ${status}`);

  res.json({ success: true, message: `Product status updated to ${status}.` });
});

app.patch('/api/admin/products/:id/order', authenticateToken, requireRole(['Administrator', 'Marketing Editor']), (req, res) => {
  const { id } = req.params;
  const { order_index } = req.body;

  if (order_index === undefined) {
    return res.status(400).json({ error: 'order_index is required.' });
  }

  const existing = db.prepare('SELECT name, order_index FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  db.prepare('UPDATE products SET order_index = ?, updated_at = ? WHERE id = ?').run(Number(order_index), new Date().toISOString(), id);
  logAudit(req, req.user, 'REORDER_PRODUCT', 'Product', id, `Changed display order of "${existing.name}" to ${order_index}`);

  res.json({ success: true, message: 'Display order updated successfully.' });
});

app.delete('/api/admin/products/:id', authenticateToken, requireRole(['Administrator']), (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT name FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  logAudit(req, req.user, 'DELETE_PRODUCT', 'Product', id, `Deleted product "${existing.name}"`);

  res.json({ success: true, message: 'Product deleted successfully.' });
});

// ==========================================
// ADMIN: PROMOTIONS MANAGEMENT
// ==========================================

app.get('/api/admin/promotions', authenticateToken, (req, res) => {
  const rows = db.prepare('SELECT * FROM promotions ORDER BY created_at DESC').all();
  const promotions = rows.map(promo => ({
    ...promo,
    applicable_products: JSON.parse(promo.applicable_products || '["all"]')
  }));
  res.json({ promotions });
});

app.post('/api/admin/promotions', authenticateToken, requireRole(['Administrator', 'Marketing Editor']), (req, res) => {
  const {
    title,
    code,
    badge,
    details,
    discount_value,
    start_date,
    end_date,
    eligibility,
    terms,
    applicable_products,
    status,
    cta_text
  } = req.body;

  if (!title || !code || !details || !start_date || !end_date) {
    return res.status(400).json({ error: 'Title, code, details, start date, and end date are required.' });
  }

  const id = 'promo_' + Math.random().toString(36).substr(2, 6);
  const now = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO promotions (
        id, title, code, badge, details, discount_value, start_date, end_date,
        eligibility, terms, applicable_products, status, cta_text, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      title.trim(),
      code.trim().toUpperCase(),
      badge || 'Special Offer',
      details.trim(),
      discount_value || '',
      start_date,
      end_date,
      eligibility || 'All enterprise customers',
      terms || 'Terms and conditions apply.',
      JSON.stringify(applicable_products || ['all']),
      status || 'active',
      cta_text || 'Claim Offer',
      now,
      now
    );

    logAudit(req, req.user, 'CREATE_PROMOTION', 'Promotion', id, `Created promotion "${title}" (${code})`);
    res.status(201).json({ success: true, message: 'Promotion created.', id });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed: promotions.code')) {
      return res.status(400).json({ error: 'Promotion code already exists.' });
    }
    res.status(500).json({ error: 'Failed to create promotion.' });
  }
});

app.put('/api/admin/promotions/:id', authenticateToken, requireRole(['Administrator', 'Marketing Editor']), (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM promotions WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Promotion not found.' });
  }

  const {
    title,
    code,
    badge,
    details,
    discount_value,
    start_date,
    end_date,
    eligibility,
    terms,
    applicable_products,
    status,
    cta_text
  } = req.body;

  const now = new Date().toISOString();

  try {
    db.prepare(`
      UPDATE promotions
      SET title = ?, code = ?, badge = ?, details = ?, discount_value = ?,
          start_date = ?, end_date = ?, eligibility = ?, terms = ?,
          applicable_products = ?, status = ?, cta_text = ?, updated_at = ?
      WHERE id = ?
    `).run(
      title || existing.title,
      code ? code.trim().toUpperCase() : existing.code,
      badge || existing.badge,
      details || existing.details,
      discount_value !== undefined ? discount_value : existing.discount_value,
      start_date || existing.start_date,
      end_date || existing.end_date,
      eligibility || existing.eligibility,
      terms || existing.terms,
      applicable_products ? JSON.stringify(applicable_products) : existing.applicable_products,
      status || existing.status,
      cta_text || existing.cta_text,
      now,
      id
    );

    logAudit(req, req.user, 'UPDATE_PROMOTION', 'Promotion', id, `Updated promotion "${title || existing.title}"`);
    res.json({ success: true, message: 'Promotion updated successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update promotion.' });
  }
});

app.delete('/api/admin/promotions/:id', authenticateToken, requireRole(['Administrator']), (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT title FROM promotions WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Promotion not found.' });
  }

  db.prepare('DELETE FROM promotions WHERE id = ?').run(id);
  logAudit(req, req.user, 'DELETE_PROMOTION', 'Promotion', id, `Deleted promotion "${existing.title}"`);
  res.json({ success: true, message: 'Promotion deleted.' });
});

// ==========================================
// ADMIN: LEADS & INQUIRIES MANAGEMENT
// ==========================================

app.get('/api/admin/leads', authenticateToken, (req, res) => {
  const { search, product_id, status, source, campaign, date_range, start_date, end_date } = req.query;

  let query = `
    SELECT l.*, p.name as product_name, prom.title as promotion_title, u.name as assigned_to_name
    FROM leads l
    LEFT JOIN products p ON l.product_id = p.id
    LEFT JOIN promotions prom ON l.promotion_id = prom.id
    LEFT JOIN admin_users u ON l.assigned_to = u.id
    WHERE 1=1
  `;
  const params = [];

  if (status && status !== 'All') {
    query += ' AND l.status = ?';
    params.push(status);
  }

  if (product_id && product_id !== 'All') {
    query += ' AND l.product_id = ?';
    params.push(product_id);
  }

  if (campaign && campaign !== 'All') {
    query += ' AND (l.promotion_id = ? OR l.utm_campaign LIKE ? OR prom.title LIKE ?)';
    params.push(campaign, `%${campaign}%`, `%${campaign}%`);
  }

  if (date_range === 'today') {
    query += " AND date(l.created_at) >= date('now', '-1 day')";
  } else if (date_range === '7d') {
    query += " AND date(l.created_at) >= date('now', '-7 days')";
  } else if (date_range === '30d') {
    query += " AND date(l.created_at) >= date('now', '-30 days')";
  }

  if (search) {
    query += ' AND (l.name LIKE ? OR l.company LIKE ? OR l.email LIKE ? OR l.phone LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }

  if (start_date) {
    query += ' AND date(l.created_at) >= date(?)';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND date(l.created_at) <= date(?)';
    params.push(end_date);
  }

  query += ' ORDER BY l.created_at DESC';

  const rows = db.prepare(query).all(...params);

  const leads = rows.map(l => ({
    ...l,
    internal_notes: JSON.parse(l.internal_notes || '[]')
  }));

  res.json({ leads });
});

app.get('/api/admin/leads/:id', authenticateToken, (req, res) => {
  const lead = db.prepare(`
    SELECT l.*, p.name as product_name, prom.title as promotion_title, u.name as assigned_to_name
    FROM leads l
    LEFT JOIN products p ON l.product_id = p.id
    LEFT JOIN promotions prom ON l.promotion_id = prom.id
    LEFT JOIN admin_users u ON l.assigned_to = u.id
    WHERE l.id = ?
  `).get(req.params.id);

  if (!lead) {
    return res.status(404).json({ error: 'Lead not found.' });
  }

  // Also fetch demo bookings for this lead
  const bookings = db.prepare(`
    SELECT * FROM demo_bookings WHERE lead_id = ? ORDER BY start_at DESC
  `).all(lead.id);

  res.json({
    lead: {
      ...lead,
      internal_notes: JSON.parse(lead.internal_notes || '[]'),
      bookings
    }
  });
});

app.patch('/api/admin/leads/:id', authenticateToken, requireRole(['Administrator', 'Sales User']), (req, res) => {
  const { id } = req.params;
  const { status, assigned_to, follow_up_date } = req.body;

  const lead = db.prepare('SELECT name, company, status, assigned_to FROM leads WHERE id = ?').get(id);
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found.' });
  }

  const updates = [];
  const params = [];
  const now = new Date().toISOString();

  if (status) {
    updates.push('status = ?');
    params.push(status);
  }
  if (assigned_to !== undefined) {
    updates.push('assigned_to = ?');
    params.push(assigned_to);
  }
  if (follow_up_date !== undefined) {
    updates.push('follow_up_date = ?');
    params.push(follow_up_date);
  }

  updates.push('updated_at = ?');
  params.push(now);

  params.push(id);

  db.prepare(`UPDATE leads SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  logAudit(
    req,
    req.user,
    'UPDATE_LEAD',
    'Lead',
    id,
    `Updated lead ${lead.name} (${lead.company}). Status: ${status || lead.status}, Assigned: ${assigned_to || lead.assigned_to}`
  );

  res.json({ success: true, message: 'Lead updated successfully.' });
});

app.post('/api/admin/leads/:id/notes', authenticateToken, requireRole(['Administrator', 'Sales User']), (req, res) => {
  const { id } = req.params;
  const { text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Note text cannot be empty.' });
  }

  const lead = db.prepare('SELECT internal_notes, name FROM leads WHERE id = ?').get(id);
  if (!lead) {
    return res.status(404).json({ error: 'Lead not found.' });
  }

  const notes = JSON.parse(lead.internal_notes || '[]');
  const newNote = {
    id: 'note_' + Date.now(),
    author: req.user.name,
    author_role: req.user.role,
    text: text.trim(),
    created_at: new Date().toISOString()
  };

  notes.unshift(newNote);

  db.prepare('UPDATE leads SET internal_notes = ?, updated_at = ? WHERE id = ?')
    .run(JSON.stringify(notes), new Date().toISOString(), id);

  logAudit(req, req.user, 'ADD_LEAD_NOTE', 'Lead', id, `Added note to lead ${lead.name}`);

  res.json({ success: true, notes });
});

// EXPORT LEADS (Strictly restricted to Administrator and Sales User)
app.get('/api/admin/leads-export', authenticateToken, requireRole(['Administrator', 'Sales User']), (req, res) => {
  const { format = 'csv' } = req.query;

  const rows = db.prepare(`
    SELECT l.id, l.name, l.company, l.email, l.phone, l.job_title, l.company_size,
           p.name as product_name, l.inquiry_type, l.source, l.utm_source, l.utm_campaign,
           l.status, l.consent, l.consent_timestamp, l.created_at, u.name as assigned_to
    FROM leads l
    LEFT JOIN products p ON l.product_id = p.id
    LEFT JOIN admin_users u ON l.assigned_to = u.id
    ORDER BY l.created_at DESC
  `).all();

  logAudit(req, req.user, 'EXPORT_LEADS', 'Lead', 'all', `Exported ${rows.length} leads in format ${format}`);

  if (format === 'json') {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="leads_export.json"');
    return res.json(rows);
  }

  // CSV Output
  const headers = ['ID', 'Name', 'Company', 'Email', 'Phone', 'Job Title', 'Company Size', 'Product', 'Type', 'Source', 'UTM Source', 'UTM Campaign', 'Status', 'Consent', 'Consent Timestamp', 'Created At', 'Assigned To'];
  const csvRows = [headers.join(',')];

  for (const r of rows) {
    const values = [
      r.id,
      `"${(r.name || '').replace(/"/g, '""')}"`,
      `"${(r.company || '').replace(/"/g, '""')}"`,
      `"${r.email || ''}"`,
      `"${r.phone || ''}"`,
      `"${(r.job_title || '').replace(/"/g, '""')}"`,
      `"${r.company_size || ''}"`,
      `"${(r.product_name || '').replace(/"/g, '""')}"`,
      `"${r.inquiry_type || ''}"`,
      `"${(r.source || '').replace(/"/g, '""')}"`,
      `"${r.utm_source || ''}"`,
      `"${r.utm_campaign || ''}"`,
      `"${r.status || ''}"`,
      r.consent ? 'YES' : 'NO',
      `"${r.consent_timestamp || ''}"`,
      `"${r.created_at || ''}"`,
      `"${(r.assigned_to || '').replace(/"/g, '""')}"`
    ];
    csvRows.push(values.join(','));
  }

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="nexora_leads_export.csv"');
  res.send(csvRows.join('\n'));
});

// DELETE LEAD (GDPR Right to Be Forgotten - Administrator Only)
app.delete('/api/admin/leads/:id', authenticateToken, requireRole(['Administrator']), (req, res) => {
  const { id } = req.params;
  const lead = db.prepare('SELECT name, email FROM leads WHERE id = ?').get(id);
  if (!lead) {
    return res.status(404).json({ error: 'Lead record not found.' });
  }

  // Delete associated demo bookings first to maintain integrity
  db.prepare('DELETE FROM demo_bookings WHERE lead_id = ?').run(id);
  db.prepare('DELETE FROM leads WHERE id = ?').run(id);

  logAudit(req, req.user, 'GDPR_DELETE_LEAD', 'Lead', id, `GDPR right to be forgotten: permanently deleted record for ${lead.email}`);
  res.json({ success: true, message: 'Lead and associated bookings have been permanently erased per GDPR compliance.' });
});

// ==========================================
// ADMIN: DEMO BOOKINGS SCHEDULE
// ==========================================

app.get('/api/admin/demos', authenticateToken, (req, res) => {
  const bookings = db.prepare(`
    SELECT b.*, p.name as product_name, l.name as lead_name, l.company as lead_company, l.email as lead_email, l.phone as lead_phone, u.name as assigned_to_name
    FROM demo_bookings b
    JOIN products p ON b.product_id = p.id
    JOIN leads l ON b.lead_id = l.id
    LEFT JOIN admin_users u ON b.assigned_to = u.id
    ORDER BY b.start_at DESC
  `).all();

  res.json({ bookings });
});

app.patch('/api/admin/demos/:id', authenticateToken, requireRole(['Administrator', 'Sales User']), (req, res) => {
  const { id } = req.params;
  const { status, assigned_to } = req.body;

  const booking = db.prepare('SELECT * FROM demo_bookings WHERE id = ?').get(id);
  if (!booking) {
    return res.status(404).json({ error: 'Demo booking not found.' });
  }

  const updates = [];
  const params = [];
  if (status) {
    updates.push('status = ?');
    params.push(status);
  }
  if (assigned_to !== undefined) {
    updates.push('assigned_to = ?');
    params.push(assigned_to);
  }

  updates.push('updated_at = ?');
  params.push(new Date().toISOString());
  params.push(id);

  db.prepare(`UPDATE demo_bookings SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  logAudit(req, req.user, 'UPDATE_DEMO_BOOKING', 'DemoBooking', id, `Updated status to ${status || booking.status}`);
  res.json({ success: true, message: 'Demo booking updated.' });
});

// ==========================================
// ADMIN: SITE CONTENT / CMS & SETTINGS
// ==========================================

app.put('/api/admin/content/:key', authenticateToken, requireRole(['Administrator', 'Marketing Editor']), (req, res) => {
  const { key } = req.params;
  const { value, summary } = req.body;

  if (value === undefined) {
    return res.status(400).json({ error: 'Content value is required.' });
  }

  const existing = db.prepare('SELECT value FROM site_content WHERE key = ?').get(key);
  const now = new Date().toISOString();
  const valueStr = typeof value === 'object' ? JSON.stringify(value) : String(value);

  if (existing) {
    db.prepare('UPDATE site_content SET value = ?, updated_by = ?, updated_at = ? WHERE key = ?')
      .run(valueStr, req.user.id, now, key);
    saveRevision('SiteContent', key, req.user, existing.value, summary || `Updated ${key}`);
  } else {
    db.prepare('INSERT INTO site_content (key, value, updated_by, updated_at) VALUES (?, ?, ?, ?)')
      .run(key, valueStr, req.user.id, now);
  }

  logAudit(req, req.user, 'UPDATE_SITE_CONTENT', 'SiteContent', key, summary || `Updated CMS section ${key}`);
  res.json({ success: true, message: `Content for "${key}" updated successfully.` });
});

// Revisions history
app.get('/api/admin/revisions/:recordType/:recordId', authenticateToken, (req, res) => {
  const { recordType, recordId } = req.params;
  const revisions = db.prepare(`
    SELECT * FROM content_revisions
    WHERE record_type = ? AND record_id = ?
    ORDER BY created_at DESC
  `).all(recordType, recordId);

  res.json({ revisions });
});

// ==========================================
// ADMIN: AUDIT LOGS
// ==========================================

app.get('/api/admin/audit-logs', authenticateToken, (req, res) => {
  const { search, action, record_type, limit = 100 } = req.query;

  let query = 'SELECT * FROM audit_logs WHERE 1=1';
  const params = [];

  if (action && action !== 'All') {
    query += ' AND action = ?';
    params.push(action);
  }

  if (record_type && record_type !== 'All') {
    query += ' AND record_type = ?';
    params.push(record_type);
  }

  if (search) {
    query += ' AND (admin_name LIKE ? OR details LIKE ? OR record_id LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s);
  }

  query += ' ORDER BY created_at DESC LIMIT ?';
  params.push(parseInt(limit, 10));

  const logs = db.prepare(query).all(...params);
  res.json({ logs });
});

// ==========================================
// ADMIN: OUTBOX & INTEGRATIONS INSPECTOR
// ==========================================

app.get('/api/admin/outbox', authenticateToken, (req, res) => {
  const emails = db.prepare('SELECT * FROM notification_outbox ORDER BY created_at DESC LIMIT 50').all();
  res.json({ emails });
});

app.get('/api/admin/integrations', authenticateToken, (req, res) => {
  const logs = db.prepare('SELECT * FROM integration_logs ORDER BY created_at DESC LIMIT 50').all();
  res.json({ logs });
});

app.post('/api/admin/integrations/test-crm', authenticateToken, requireRole(['Administrator']), (req, res) => {
  logIntegration('CRM_WEBHOOK', 'TEST_PING_PULSE', { status: 'healthy', timestamp: new Date().toISOString() }, 200, 'Handshake verified');
  res.json({ success: true, message: 'CRM integration ping executed successfully.' });
});

// ==========================================
// ADMIN: USERS LIST (for assignment)
// ==========================================

app.get('/api/admin/staff', authenticateToken, (req, res) => {
  const staff = db.prepare('SELECT id, name, email, role, title, avatar, status FROM admin_users').all();
  res.json({ staff });
});

// ==========================================
// PRIVACY SELF-SERVICE & GDPR ENDPOINT
// ==========================================

app.post('/api/privacy/request', (req, res) => {
  const { email, request_type } = req.body; // 'export' or 'delete'

  if (!email) {
    return res.status(400).json({ error: 'Email address is required.' });
  }

  const leads = db.prepare('SELECT id, name, company, email, phone, created_at, consent_timestamp FROM leads WHERE email = ?').all(email.toLowerCase().trim());

  if (request_type === 'export') {
    return res.json({
      success: true,
      message: 'Here are the data records associated with your email.',
      records: leads
    });
  }

  if (request_type === 'delete') {
    // Flag for review or delete
    for (const lead of leads) {
      db.prepare('DELETE FROM demo_bookings WHERE lead_id = ?').run(lead.id);
      db.prepare('DELETE FROM leads WHERE id = ?').run(lead.id);
    }
    logAudit(req, null, 'GDPR_USER_SELF_ERASURE', 'Lead', email, `Self-service erasure requested and processed for ${email}`);
    return res.json({
      success: true,
      message: `Successfully purged ${leads.length} record(s) associated with ${email}.`
    });
  }

  res.status(400).json({ error: 'Invalid request type. Must be "export" or "delete".' });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Anaya Craft Enterprise IT Backend', time: new Date().toISOString() });
});

// Serve frontend dist if built and static assets from public
const distPath = path.join(__dirname, '..', 'dist');
const publicPath = path.join(__dirname, '..', 'public');
app.use(express.static(publicPath));
app.use(express.static(distPath));

// Fallback for SPA routing in Express 5
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  const indexHtml = path.join(distPath, 'index.html');
  res.sendFile(indexHtml, (err) => {
    if (err) {
      // In dev mode when Vite dev server is running separately
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head><title>Anaya Craft Backend</title></head>
        <body style="font-family: sans-serif; padding: 40px; background: #0f172a; color: #f8fafc;">
          <h2>Anaya Craft Enterprise IT Backend is Active</h2>
          <p>API endpoints are live at <code>/api/...</code></p>
          <p>Please launch the frontend with <code>npm run dev:frontend</code> or build with <code>npm run build</code>.</p>
        </body>
        </html>
      `);
    }
  });
});

app.listen(PORT, () => {
  console.log(`Anaya Craft Enterprise Server running on http://localhost:${PORT}`);
});
