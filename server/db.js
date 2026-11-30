import Database from 'better-sqlite3';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

// Enable foreign keys and WAL mode for high performance and integrity
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Password utility using native crypto pbkdf2
export function hashPassword(password, salt = null) {
  if (!salt) {
    salt = crypto.randomBytes(16).toString('hex');
  }
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return { hash, salt };
}

export function verifyPassword(password, hash, salt) {
  const verify = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return verify === hash;
}

export function initDatabase(forceReseed = false) {
  if (forceReseed) {
    db.exec(`
      DROP TABLE IF EXISTS demo_bookings;
      DROP TABLE IF EXISTS leads;
      DROP TABLE IF EXISTS products;
      DROP TABLE IF EXISTS promotions;
      DROP TABLE IF EXISTS site_content;
      DROP TABLE IF EXISTS audit_logs;
      DROP TABLE IF EXISTS content_revisions;
      DROP TABLE IF EXISTS notification_outbox;
      DROP TABLE IF EXISTS admin_users;
    `);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL,
      title TEXT,
      avatar TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      tagline TEXT NOT NULL,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      features TEXT NOT NULL,
      benefits TEXT NOT NULL,
      media TEXT NOT NULL,
      supported_platforms TEXT NOT NULL,
      pricing_tiers TEXT NOT NULL,
      demo_duration INTEGER DEFAULT 45,
      cta_text TEXT DEFAULT 'Book a Demo',
      status TEXT DEFAULT 'published',
      order_index INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS promotions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      badge TEXT NOT NULL,
      details TEXT NOT NULL,
      discount_value TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      eligibility TEXT NOT NULL,
      terms TEXT NOT NULL,
      applicable_products TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      cta_text TEXT DEFAULT 'Claim Promotion',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      company TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      job_title TEXT,
      company_size TEXT,
      product_id TEXT,
      promotion_id TEXT,
      inquiry_type TEXT DEFAULT 'Demo Request',
      source TEXT DEFAULT 'Website',
      utm_source TEXT,
      utm_medium TEXT,
      utm_campaign TEXT,
      message TEXT,
      consent INTEGER NOT NULL DEFAULT 1,
      consent_timestamp TEXT NOT NULL,
      ip_address TEXT,
      status TEXT DEFAULT 'New',
      assigned_to TEXT,
      internal_notes TEXT DEFAULT '[]',
      follow_up_date TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
      FOREIGN KEY (promotion_id) REFERENCES promotions(id) ON DELETE SET NULL,
      FOREIGN KEY (assigned_to) REFERENCES admin_users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS demo_bookings (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      promotion_id TEXT,
      start_at TEXT NOT NULL,
      end_at TEXT,
      duration_minutes INTEGER DEFAULT 45,
      time_zone TEXT DEFAULT 'Asia/Kathmandu',
      meeting_link TEXT,
      status TEXT DEFAULT 'confirmed',
      assigned_to TEXT,
      cancel_token TEXT UNIQUE NOT NULL,
      cancellation_reason TEXT,
      requirements TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (promotion_id) REFERENCES promotions(id) ON DELETE SET NULL,
      FOREIGN KEY (assigned_to) REFERENCES admin_users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_by TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (updated_by) REFERENCES admin_users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      admin_user_id TEXT,
      admin_name TEXT,
      admin_role TEXT,
      user_email TEXT,
      action TEXT NOT NULL,
      record_type TEXT NOT NULL,
      record_id TEXT,
      details TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (admin_user_id) REFERENCES admin_users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS content_revisions (
      id TEXT PRIMARY KEY,
      record_type TEXT,
      record_id TEXT,
      entity_type TEXT,
      entity_id TEXT,
      admin_user_id TEXT,
      admin_name TEXT,
      snapshot TEXT NOT NULL,
      summary TEXT,
      created_by TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (admin_user_id) REFERENCES admin_users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS notification_outbox (
      id TEXT PRIMARY KEY,
      recipient_email TEXT NOT NULL,
      recipient_name TEXT,
      type TEXT NOT NULL,
      subject TEXT NOT NULL,
      body_html TEXT NOT NULL,
      status TEXT DEFAULT 'sent',
      sent_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_demo_bookings_start ON demo_bookings(start_at);
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
  `);

  const userCount = db.prepare('SELECT count(*) as count FROM admin_users').get().count;
  if (userCount > 0 && !forceReseed) {
    return;
  }

  // Clear existing records if forceReseed
  db.prepare('DELETE FROM admin_users').run();
  db.prepare('DELETE FROM products').run();
  db.prepare('DELETE FROM promotions').run();
  db.prepare('DELETE FROM site_content').run();
  db.prepare('DELETE FROM demo_bookings').run();
  db.prepare('DELETE FROM leads').run();
  db.prepare('DELETE FROM audit_logs').run();
  db.prepare('DELETE FROM content_revisions').run();
  db.prepare('DELETE FROM notification_outbox').run();

  const now = new Date().toISOString();

  // 1. Seed Admin Users (Nepal IT Team)
  const insertUser = db.prepare(`
    INSERT INTO admin_users (id, name, email, password_hash, salt, role, title, avatar, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const adminPass = hashPassword('admin123');
  insertUser.run('usr_admin', 'Aarav Sharma', 'admin@anayacraft.com.np', adminPass.hash, adminPass.salt, 'Administrator', 'VP of Cloud Infrastructure & Security', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'active', now);
  insertUser.run('usr_admin_old', 'Aarav Sharma', 'admin@himalayatech.com.np', adminPass.hash, adminPass.salt, 'Administrator', 'VP of Cloud Infrastructure & Security', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'active', now);

  const marketingPass = hashPassword('editor123');
  insertUser.run('usr_marketing', 'Pooja Shrestha', 'marketing@anayacraft.com.np', marketingPass.hash, marketingPass.salt, 'Marketing Editor', 'Director of Enterprise Marketing', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', 'active', now);
  insertUser.run('usr_marketing_old', 'Pooja Shrestha', 'marketing@himalayatech.com.np', marketingPass.hash, marketingPass.salt, 'Marketing Editor', 'Director of Enterprise Marketing', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', 'active', now);

  const salesPass = hashPassword('sales123');
  insertUser.run('usr_sales', 'Bikash Adhikari', 'sales@anayacraft.com.np', salesPass.hash, salesPass.salt, 'Sales User', 'Enterprise Solutions Executive', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'active', now);
  insertUser.run('usr_sales_old', 'Bikash Adhikari', 'sales@himalayatech.com.np', salesPass.hash, salesPass.salt, 'Sales User', 'Enterprise Solutions Executive', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'active', now);

  // 2. Seed Nepal Enterprise IT Products (Featuring User's Real Software Projects!)
  const insertProduct = db.prepare(`
    INSERT INTO products (id, name, slug, category, tagline, summary, description, features, benefits, media, supported_platforms, pricing_tiers, demo_duration, cta_text, status, order_index, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const productsData = [
    {
      id: 'prod_hamro_vidhyalaya',
      name: 'हाम्रो विद्यालय (Hamro Vidhyalaya) - Nepal Multi-Tenant School ERP',
      slug: 'hamro-vidhyalaya-school-management',
      category: 'Education Technology & Institutional ERP',
      tagline: 'Curriculum Development Centre (CDC) 2078 Letter Grading & CEHRD IEMIS compliant school management software for Nepal.',
      summary: 'All-in-one multi-tenant school ERP engineered for community & institutional schools in Nepal with Bikram Sambat calendar, CDC 2078 report cards, two-part fee receipts, and offline classroom attendance.',
      description: 'Hamro Vidhyalaya transforms institutional and community school administration across all 7 Provinces of Nepal. Strictly conforms to Curriculum Development Centre (CDC) Letter Grading Directive 2078 with separate TH/PR pass mark checks, 1-click official CEHRD IEMIS CSV export with UTF-8 BOM, dual-copy fee receipts (विद्यालय प्रति र विद्यार्थी प्रति) in NPR, and mobile offline attendance sync for remote districts with intermittent connectivity.',
      features: JSON.stringify([
        { title: 'CDC Letter Grading Directive 2078', desc: 'A+ to NG evaluation, separate Theory 35% and Practical 40% pass thresholds, and automated GPA calculations.' },
        { title: 'Government CEHRD IEMIS Compatible Export', desc: '1-click student roster export in official government CSV format with UTF-8 BOM encoding.' },
        { title: 'Bikram Sambat (वि.सं.) & AD Dual Calendar', desc: 'Accurate solar academic calendar with Nepali month names, holiday markers, and Devanagari numerals.' },
        { title: 'Two-Part Printed Fee Receipts in NPR', desc: 'School copy & Student copy with Amount in Words in Nepali (अक्षरेपी) and dynamic Fonepay QR integration.' },
        { title: 'Mobile Offline Classroom Attendance', desc: 'Teachers can record attendance without internet; local browser queue syncs automatically with guardian SMS alerts.' },
        { title: '9 Institutional Roles with Row-Level Isolation', desc: 'Headteacher, Teacher, Student, Parent, Accountant, Palika Education Officer, and System Administrator.' }
      ]),
      benefits: JSON.stringify([
        { metric: '100%', title: 'CDC Directive 2078 Compliance', desc: 'Eliminates mark sheet errors and guarantees government format conformity.' },
        { metric: '90%', title: 'Reduction in Administrative Burden', desc: 'Streamlines fee collection, automated grade sheets, and IEMIS uploads.' },
        { metric: 'Zero', title: 'Data Loss with Offline Sync', desc: 'Works smoothly even during internet disruptions in rural schools.' }
      ]),
      media: JSON.stringify({
        hero: '/images/products/hamro-vidhyalaya-hero.jpg',
        fallback: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200&q=80',
        banner: '/images/products/hamro-vidhyalaya-banner.jpg',
        architecture: '/images/products/hamro-vidhyalaya-arch.jpg',
        badge: 'CDC Directive 2078 Certified'
      }),
      supported_platforms: JSON.stringify(['Web SaaS Cloud', 'Local School Intranet', 'Android Mobile (Offline Mode)', 'CEHRD IEMIS Government Portal', 'Thermal & A4 Printers']),
      pricing_tiers: JSON.stringify([
        { name: 'Growth School', price: 'Rs. 4,500', period: 'month', highlights: ['Up to 350 students', 'Bikram Sambat academic calendar', 'CDC 2078 grade sheets', 'Standard school fee receipts'], popular: false },
        { name: 'Premier Institutional', price: 'Rs. 9,500', period: 'month', highlights: ['Up to 1,500 students', 'Automated Guardian SMS gateway', 'CEHRD IEMIS 1-click export', 'Fonepay QR integration', 'Priority Kathmandu support'], popular: true },
        { name: 'Palika / Municipality Wide', price: 'Custom Quote', period: 'annual contract', highlights: ['Multi-school oversight for Municipal Education Officers', 'Unlimited students & teachers', 'Dedicated on-site training & onboarding', 'Custom grade sheet templates'], popular: false }
      ]),
      demo_duration: 45,
      cta_text: 'Book School ERP Demonstration',
      status: 'published',
      order_index: 1
    },
    {
      id: 'prod_dairy_erp',
      name: 'Dairy ERP 2.0 - Milk Cooperative & Chilling Center Platform',
      slug: 'dairy-erp-milk-management',
      category: 'AgriTech & Cooperative ERP',
      tagline: 'Automated FAT/SNF rate calculation, morning/evening shifts, farmer payments & dairy POS for Nepal.',
      summary: 'End-to-end dairy enterprise platform managing raw milk procurement, thermal slip printing, value-added production (Paneer, Ghee, Curd), and double-entry accounting in Bikram Sambat.',
      description: 'Dairy ERP 2.0 is purpose-built for milk collection centers, chilling plants, and dairy cooperatives across Nepal. Features instant morning and evening shift milk logging with automated Rate = (FatRate × FAT) + (SnfRate × SNF) calculations, thermal collection slips, 4-KPI farmer ledger tracking, payment disbursement via Cash/Fonepay QR/ConnectIPS, value-added production batches (Paneer, Ghee, Curd, Butter), and integrated Bikram Sambat (BS) double-entry accounting.',
      features: JSON.stringify([
        { title: 'Automated Milk Collection & Rate Engine', desc: 'Morning & Evening shift tracking with instant formula: Rate = (FatRate × FAT) + (SnfRate × SNF).' },
        { title: 'Thermal Collection Slip Printing', desc: 'Instant slip printing with Dairy letterhead, farmer code, shift, FAT, SNF, Rate, and Net Total.' },
        { title: '4-KPI Farmer Khata Accounts', desc: 'Running balance of Total Liters, Bill Amount, Paid to date, and Remaining Due with payment vouchers.' },
        { title: 'Value-Added Production Batches', desc: 'Raw milk to Paneer (पनिर), Curd (दही), Ghee (घिउ), Butter (नौनी) transformation with auto-inventory update.' },
        { title: 'Counter POS Retail Sales', desc: 'Fast retail sales counter with barcode, live stock decrement, walk-in/member billing, and Fonepay QR.' },
        { title: 'Double-Entry Accounting & P&L', desc: 'Track operating revenue, procurement COGS, liquid cash/bank funds, and gross/net profit margins.' }
      ]),
      benefits: JSON.stringify([
        { metric: '100%', title: 'Accurate FAT/SNF Rate Calculations', desc: 'Eliminates manual formula errors and builds complete farmer trust.' },
        { metric: '3x', title: 'Faster Milk Collection Lines', desc: 'Farmer code lookup and instant thermal slips keep morning queues moving.' },
        { metric: 'Zero', title: 'Disputes on Farmer Payments', desc: 'Clear statement ledgers with transparent deductions and bonuses.' }
      ]),
      media: JSON.stringify({
        hero: '/images/products/dairy-hero.jpg',
        fallback: 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?w=1200&q=80',
        banner: '/images/products/dairy-banner.jpg',
        architecture: '/images/products/dairy-arch.jpg',
        badge: 'Dairy Cooperative Leader'
      }),
      supported_platforms: JSON.stringify(['Windows Desktop', '80mm Thermal Receipt Printers', 'Android Tablet POS', 'Digital Weighing Scale & Lactometer', 'Cloud Multi-Tenant']),
      pricing_tiers: JSON.stringify([
        { name: 'Collection Center', price: 'Rs. 3,500', period: 'month', highlights: ['Up to 150 farmers', 'Morning & Evening shifts', 'FAT/SNF rate formula engine', 'Thermal slip printing', 'Cashbook ledger'], popular: false },
        { name: 'Chilling Plant & Cooperative', price: 'Rs. 8,500', period: 'month', highlights: ['Unlimited farmers', 'Production batches (Paneer, Ghee, Curd)', 'Counter POS retail sales', 'Fonepay QR integration', 'Double-entry accounting'], popular: true },
        { name: 'Commercial Dairy Federation', price: 'Custom Quote', period: 'annual contract', highlights: ['Multi-branch chilling centers', 'Automated weighing bridge sync', 'Custom cooperative reporting', 'Dedicated Solutions Engineer'], popular: false }
      ]),
      demo_duration: 45,
      cta_text: 'Book Dairy ERP Demonstration',
      status: 'published',
      order_index: 2
    },
    {
      id: 'prod_iron_store',
      name: 'Nepal Iron Store ERP & IRD CBMS Billing',
      slug: 'nepal-iron-store-inventory-billing',
      category: 'Retail, Wholesale & Hardware ERP',
      tagline: 'TMT rebar cut-length remnant management, landed cost allocation & IRD CBMS Schedule 5 tax invoices.',
      summary: 'Engineered specifically for Nepal steel, rebar, cement, and construction retailers with d²/162 weight formulas, remnant tracking, and real-time IRD API billing.',
      description: 'Nepal Iron Store ERP solves the unique challenges of construction material trading in Nepal. Features multi-unit conversion between Pieces, Bundles, Kg, Tonnes, and Sheets, automatic TMT rebar weight calculation ($d^2/162$), cut-length remnants tracking, landed cost allocation (freight + labour into inventory cost), Inland Revenue Department (IRD) Schedule 5 Tax Invoices, Schedule 9/10 VAT registers, and real-time CBMS API sync with dynamic Fonepay QR.',
      features: JSON.stringify([
        { title: 'Construction Unit Conversion Engine', desc: 'Seamlessly convert between Thaan (थान), Bundle, Kg, Tonnes, Metres, and Sheets (पाता).' },
        { title: 'TMT Rebar Weight Formula & Remnants Manager', desc: 'Built-in d²/162 calculations (8mm to 32mm); tracks offcut lengths as usable remnants or scrap.' },
        { title: 'IRD Schedule 5 Tax Invoices (कर विजक)', desc: 'Official invoice format with Buyer/Seller PAN, 13% VAT, and Nepali amount in words (अक्षरेपी).' },
        { title: 'IRD CBMS Real-Time Electronic Billing API', desc: 'Direct electronic bill transmission to Inland Revenue Department Central Billing Monitoring System.' },
        { title: 'Schedule 9 & 10 VAT Registers', desc: '1-click export of VAT Purchase Register (अनुसूची ९) and VAT Sales Register (अनुसूची १०) to Excel/CSV.' },
        { title: 'Multi-Yard Inventory & Landed Costs', desc: 'Main Yard (गोदाम १), Cutting Shed, and Retail Counter with freight and unloading cost allocation.' }
      ]),
      benefits: JSON.stringify([
        { metric: '100%', title: 'IRD Nepal VAT & CBMS Compliance', desc: 'Pass tax audits with certified Schedule 5 invoices and electronic registers.' },
        { metric: 'Zero', title: 'Unaccounted Offcut & Scrap Losses', desc: 'Remnants manager sells partial lengths before cutting full rods.' },
        { metric: 'Rs. 5L+', title: 'Annual Landed Cost Savings', desc: 'Accurate freight and labour allocation protects retail margins.' }
      ]),
      media: JSON.stringify({
        hero: '/images/products/iron-store-hero.jpg',
        fallback: 'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=800&q=80',
        banner: '/images/products/iron-store-banner.jpg',
        architecture: '/images/products/iron-store-arch.jpg',
        badge: 'IRD CBMS Certified'
      }),
      supported_platforms: JSON.stringify(['Windows Desktop', 'Barcode Scanners', 'Digital Weighbridge & Scales', 'Thermal & A4 Invoice Printers', 'Cloud Web App']),
      pricing_tiers: JSON.stringify([
        { name: 'Retail Hardware Counter', price: 'Rs. 3,800', period: 'month', highlights: ['Single store counter', 'POS billing & IRD tax invoice', 'TMT rebar cut remnants manager', 'Customer Khata ledger'], popular: false },
        { name: 'Wholesaler & Multi-Yard', price: 'Rs. 9,000', period: 'month', highlights: ['Multiple storage yards', 'Landed cost allocation (freight + labour)', 'IRD CBMS real-time API sync', 'Schedule 9 & 10 VAT exports', 'Fonepay QR integration'], popular: true },
        { name: 'Steel Mill & National Distributor', price: 'Custom Quote', period: 'annual contract', highlights: ['Heavy weighing bridge integration', 'Unlimited yards and branches', 'Custom IRD fiscal reporting', 'Dedicated Nepal Account Manager'], popular: false }
      ]),
      demo_duration: 45,
      cta_text: 'Book Iron Store Demo',
      status: 'published',
      order_index: 3
    },
    {
      id: 'prod_apex_dental',
      name: 'Apex Dental ERP & Clinic Management System',
      slug: 'apex-dental-clinic-erp',
      category: 'HealthTech & Clinical ERP',
      tagline: 'Anatomical 3D odontogram charting, WhatsApp CRM automation & AI chairside clinical notes for dental practices in Nepal.',
      summary: 'All-in-one dental practice ERP featuring interactive 3D tooth charting (Adult & Pediatric), WhatsApp appointment reminders, digital prescriptions (Rx), operatory chair scheduling, and Nepal IRD billing.',
      description: 'Apex Dental ERP transforms modern dental practices and multi-chair oral healthcare centers across Nepal. Features bold 5-surface anatomical human tooth charting (Odontogram) with caries, RCT, implant, and crown tracking, automated WhatsApp CRM for 24h reminders and post-op care guidelines, AI SOAP clinical note generator, multi-operatory chair scheduling, digital dental prescription pad, and itemized billing in Nepalese Rupees (रू) with Fonepay QR integration.',
      features: JSON.stringify([
        { title: 'Interactive Anatomical Odontogram Charting', desc: '32 adult & 20 pediatric teeth with 5-surface breakdown (Occlusal, Mesial, Distal, Buccal, Lingual), Caries, RCT, Implants, Crowns, and Veneers.' },
        { title: 'Automated WhatsApp CRM & Hygiene Recalls', desc: '1-click WhatsApp appointment confirmations, 24h & 2h reminders, post-extraction guidelines, and 6-month preventive hygiene recall campaigns.' },
        { title: 'AI Clinical Diagnostic Assistant & SOAP Notes', desc: 'Generates structured medicolegal SOAP clinical notes from quick chairside observations and explains complex dental procedures in simple language.' },
        { title: 'Multi-Chair Operatory Scheduler', desc: 'Real-time timeline scheduling across Chair 1 (Operatory), Chair 2 (Surgical/Implants), and Chair 3 (Hygiene & Pediatric).' },
        { title: 'Digital Rx Prescription Formulary', desc: 'Built-in dental formulary (Amoxicillin, Augmentin, Zerodol-SP, Ketorol-DT, Hexidine) with printable clinic letterhead.' },
        { title: 'Itemized Invoices & Fonepay QR in NPR', desc: 'Converts treatment plans into itemized patient bills in Nepalese Rupees (रू) with dynamic Fonepay QR and cashbook receipts.' }
      ]),
      benefits: JSON.stringify([
        { metric: '65%', title: 'Reduction in Appointment No-Shows', desc: 'Automated WhatsApp reminders ensure patients arrive on time.' },
        { metric: '100%', title: 'Visual Treatment Acceptance', desc: '3D tooth charting helps patients clearly understand decay and planned crowns before treatment.' },
        { metric: '< 2m', title: 'Average Clinical Note Creation', desc: 'AI SOAP note generator eliminates tedious chairside typing between patient appointments.' }
      ]),
      media: JSON.stringify({
        hero: '/images/products/dental-hero.jpg',
        fallback: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=1200&q=80',
        banner: '/images/products/dental-banner.jpg',
        architecture: '/images/products/dental-arch.jpg',
        badge: 'Nepal Dental Council Ready'
      }),
      supported_platforms: JSON.stringify(['Web SaaS Cloud', 'Windows Desktop', 'iPad & Android Tablet Operatory', 'WhatsApp Cloud API', 'Thermal & A4 Prescription Printers']),
      pricing_tiers: JSON.stringify([
        { name: 'Solo Practice Operatory', price: 'Rs. 2,800', period: 'month', highlights: ['Single doctor & 1 chair', 'Interactive 3D Odontogram', 'WhatsApp appointment reminders', 'Digital Rx prescription pad', 'Itemized billing & Fonepay QR'], popular: false },
        { name: 'Multi-Chair Dental Center', price: 'Rs. 6,500', period: 'month', highlights: ['Up to 4 dental chairs', 'Multi-specialist doctor roster', 'AI SOAP clinical notes', 'Dental lab work tracking', 'Full treatment plan estimator'], popular: true },
        { name: 'Hospital & Dental Chain', price: 'Custom Quote', period: 'annual contract', highlights: ['Unlimited operatory chairs', 'Centralized multi-branch records', 'Custom dental EHR fields', 'Dedicated Account Manager'], popular: false }
      ]),
      demo_duration: 45,
      cta_text: 'Book Dental ERP Demonstration',
      status: 'published',
      order_index: 4
    },
    {
      id: 'prod_himalaya_shield',
      name: 'HimalayaShield Zero-Trust Access',
      slug: 'himalayashield-zero-trust',
      category: 'Cybersecurity & BFSI Security',
      tagline: 'NRB-compliant perimeterless enterprise access with cryptographic verification for banks and fintechs.',
      summary: 'Replace legacy VPNs with context-aware, low-latency Zero Trust Network Access engineered for Nepal Rastra Bank (NRB) Cyber Security Directive compliance.',
      description: 'HimalayaShield delivers bank-grade perimeterless isolation, continuous device health validation, and biometric MFA across core banking systems (Finacle, T24, Pumori), cloud workloads, and distributed branch workforces across Nepal. Fully conforms to NRB IT & Cyber Risk Guidelines 2080.',
      features: JSON.stringify([
        { title: 'NRB Cyber Directive Compliant', desc: 'Pre-configured audit controls and immutable logging for Nepal Rastra Bank regulatory audits.' },
        { title: 'Core Banking Microsegmentation', desc: 'Isolate SWIFT, ConnectIPS, eSewa/Khalti gateway pods with zero lateral attack surface.' },
        { title: 'Kathmandu & Regional PoP Fabric', desc: 'Ultra-low latency connection nodes in Kathmandu, Pokhara, Butwal, and Biratnagar.' },
        { title: 'Autonomous Threat Quarantine', desc: 'Real-time automated kill-switch for compromised endpoints and ATM network enclaves.' }
      ]),
      benefits: JSON.stringify([
        { metric: '100%', title: 'NRB Directive 2080 Compliance', desc: 'Passed audits across leading Class "A" Commercial Banks in Nepal.' },
        { metric: '94%', title: 'Reduced Cyber Exposure', desc: 'Deprecates open listening ports, open VPN tunnels, and unmanaged branch access.' },
        { metric: '< 8ms', title: 'Local Nepal Latency', desc: 'Domestic routing through Nepal NREN & NPI interconnections.' }
      ]),
      media: JSON.stringify({
        hero: '/images/products/himalayashield-hero.jpg',
        fallback: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=80',
        banner: '/images/products/himalayashield-banner.jpg',
        architecture: '/images/products/himalayashield-arch.jpg',
        badge: 'Nepal BFSI Security Leader'
      }),
      supported_platforms: JSON.stringify(['AWS Asia Pacific', 'Microsoft Azure', 'Kathmandu Private Cloud', 'Finacle', 'Kubernetes', 'Windows 11', 'Linux']),
      pricing_tiers: JSON.stringify([
        { name: 'Branch & FinTech', price: 'Rs. 2,400', period: 'user / month', highlights: ['Up to 250 users', 'Core app ZTNA protection', 'ConnectIPS & payment micro-isolation', 'Standard Nepal Support'], popular: false },
        { name: 'Commercial Bank Enterprise', price: 'Rs. 4,500', period: 'user / month', highlights: ['Unlimited users & branches', 'NRB Cyber Directive audit report engine', 'Continuous biometric posture', '24/7 Kathmandu SOC SLA'], popular: true },
        { name: 'National Infrastructure', price: 'Custom Quote', period: 'annual contract', highlights: ['Dedicated on-prem hardware HSM', 'GovNet & GIDC integration', 'Dedicated Nepal Solutions Architect', 'Air-gapped deployment option'], popular: false }
      ]),
      demo_duration: 45,
      cta_text: 'Schedule Architecture Demo',
      status: 'published',
      order_index: 5
    },
    {
      id: 'prod_sagarmatha_cloud',
      name: 'Sagarmatha Multi-Cloud Orchestrator',
      slug: 'sagarmatha-cloud-orchestrator',
      category: 'Cloud Infrastructure & FinOps',
      tagline: 'Autonomous multi-cloud resource orchestration and real-time FinOps optimization for Himalayan enterprises.',
      summary: 'Centralize provisioning, governance, and cloud expense control across AWS, Azure, GCP, and local Nepal data centers.',
      description: 'Sagarmatha Cloud Orchestrator unifies hybrid cloud and local data center management into a single sovereign dashboard. With automated idle cluster shutdown, Nepal currency (NPR) cost tracking, and automated disaster recovery failover between Kathmandu and overseas cloud regions, engineering teams cut cloud waste by up to 45%.',
      features: JSON.stringify([
        { title: 'NPR & USD Multi-Currency FinOps', desc: 'Real-time billing transparency with Nepal Rastra Bank foreign currency quota tracking.' },
        { title: 'Hybrid Cloud to Nepal DC Failover', desc: 'One-click automated synchronization between local Kathmandu servers and AWS/Azure regions.' },
        { title: 'Kubernetes & Docker GitOps Sync', desc: 'Seamless ArgoCD, Terraform, and OpenTofu integration with drift auto-remediation.' },
        { title: 'Sovereign Data Residency Enforcement', desc: 'Enforces strict data retention boundaries within Nepal geographic territory.' }
      ]),
      benefits: JSON.stringify([
        { metric: '45%', title: 'Average Cloud Cost Savings', desc: 'Automated instance right-sizing and spot fleet management.' },
        { metric: '99.99%', title: 'High Availability Uptime', desc: 'Active-active multi-region failover resilient against submarine cable disruptions.' },
        { metric: '10x', title: 'Faster App Deployment', desc: 'CI/CD pipeline acceleration for Himalayan engineering teams.' }
      ]),
      media: JSON.stringify({
        hero: '/images/products/sagarmatha-hero.jpg',
        fallback: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=80',
        banner: '/images/products/sagarmatha-banner.jpg',
        architecture: '/images/products/sagarmatha-arch.jpg',
        badge: 'FinOps Certified Platform'
      }),
      supported_platforms: JSON.stringify(['AWS Mumbai/Singapore', 'Microsoft Azure', 'Google Cloud', 'Local Nepal Colocation', 'Kubernetes / OpenShift']),
      pricing_tiers: JSON.stringify([
        { name: 'Growth Enterprise', price: 'Rs. 45,000', period: 'month', highlights: ['Up to $25k cloud spend managed', 'NPR cost dashboards', 'Idle resource reclamation', 'Kathmandu business hours support'], popular: false },
        { name: 'Scale Enterprise', price: 'Rs. 1,45,000', period: 'month', highlights: ['Up to $150k cloud spend managed', 'Automated FinOps arbitrage', 'Cross-cloud disaster recovery', 'Dedicated Technical Account Manager'], popular: true },
        { name: 'Telecom & Gov Scale', price: 'Custom Quote', period: 'tailored SLA', highlights: ['Unlimited multi-cloud governance', 'National data center integration', 'Custom API plugins & audit attestations', '24/7 dedicated engineering response'], popular: false }
      ]),
      demo_duration: 45,
      cta_text: 'Explore Live Demonstration',
      status: 'published',
      order_index: 6
    },
    {
      id: 'prod_gorkha_soc',
      name: 'GorkhaPulse 24/7 Managed SOC & MDR',
      slug: 'gorkhapulse-managed-soc-mdr',
      category: 'Managed IT & Security Services',
      tagline: 'Continuous cyber threat hunting, autonomous response, and elite security operations based in Kathmandu.',
      summary: 'Safeguard your enterprise with a military-grade 24/7/365 Security Operations Center in Kathmandu monitoring cloud, networks, and banking portals.',
      description: 'GorkhaPulse pairs certified Nepali cybersecurity analysts with advanced machine learning threat hunting to neutralize intrusions within minutes. Providing complete coverage for commercial banks, government enclaves, telecom backbones, and healthcare institutions across Nepal.',
      features: JSON.stringify([
        { title: 'Sub-15 Minute Rapid Containment', desc: 'Guaranteed rapid triage and containment SLAs backed by certified incident response commanders.' },
        { title: 'Dedicated Kathmandu SOC Facility', desc: 'Locally staffed 24/7 cyber watchtower monitoring Nepal threat actors and global ransomware.' },
        { title: 'Next-Gen SIEM & Telemetry Ingestion', desc: 'Unified log analytics across cloud providers, on-prem servers, and branch routers.' },
        { title: 'NRB, ISO 27001 & SOC 2 Reporting', desc: 'Turnkey regulatory audit evidence generation for Nepal Rastra Bank and international standards.' }
      ]),
      benefits: JSON.stringify([
        { metric: '< 15m', title: 'Average Incident MTTR', desc: 'Neutralize threats before data exfiltration or ATM/SWIFT compromise.' },
        { metric: 'Rs. 85L+', title: 'Annual Savings vs Internal SOC', desc: 'Avoid the high cost of building and staffing a dedicated 24/7 internal SOC in Nepal.' },
        { metric: 'Zero', title: 'Undetected Breaches', desc: 'Proven track record safeguarding Class A banks, payment switches, and hospitals.' }
      ]),
      media: JSON.stringify({
        hero: '/images/products/gorkha-soc-hero.jpg',
        fallback: 'https://images.unsplash.com/photo-1563986768494-4dee2763ff3f?w=1200&q=80',
        banner: '/images/products/gorkha-soc-banner.jpg',
        architecture: '/images/products/gorkha-soc-arch.jpg',
        badge: 'Nepal 24/7 Certified Cyber SOC'
      }),
      supported_platforms: JSON.stringify(['CrowdStrike', 'SentinelOne', 'Microsoft Defender', 'Palo Alto Networks', 'Fortinet', 'Splunk']),
      pricing_tiers: JSON.stringify([
        { name: 'Essentials MDR', price: 'Rs. 1,80,000', period: 'month', highlights: ['Up to 250 endpoints & branch routers', '24/7 alerting & triage', 'Incident containment playbooks', 'Monthly threat review'], popular: false },
        { name: 'Complete Banking Defense', price: 'Rs. 3,50,000', period: 'month', highlights: ['Up to 1,500 endpoints & cloud logs', 'Active threat hunting & digital forensics', 'NRB compliance audit report', '15-minute SLA guarantee'], popular: true },
        { name: 'Critical National Backbone', price: 'Custom Quote', period: 'annual contract', highlights: ['Unlimited scale & telecom infrastructure', 'Dedicated on-site incident response', 'Custom forensic retains', 'Executive risk briefing'], popular: false }
      ]),
      demo_duration: 60,
      cta_text: 'Request Security Consultation',
      status: 'published',
      order_index: 7
    }
  ];

  for (const p of productsData) {
    insertProduct.run(
      p.id, p.name, p.slug, p.category, p.tagline, p.summary, p.description,
      p.features, p.benefits, p.media, p.supported_platforms, p.pricing_tiers,
      p.demo_duration, p.cta_text, p.status, p.order_index, now, now
    );
  }

  // 3. Seed Nepal Promotional Campaigns (Featuring Grants & Subsidies for User's Projects!)
  const insertPromo = db.prepare(`
    INSERT INTO promotions (id, title, code, badge, details, discount_value, start_date, end_date, eligibility, terms, applicable_products, status, cta_text, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const promotionsData = [
    {
      id: 'promo_palika_school_grant',
      title: 'Palika Digital Education Subsidy: 50% Off Hamro Vidhyalaya School ERP',
      code: 'PALIKA50',
      badge: '50% Academic Subsidy',
      details: 'In partnership with Municipal Education Committees across Nepal, eligible institutional and community schools receive a 50% license subsidy for the first academic session, including complimentary staff training and IEMIS data migration.',
      discount_value: '50% First-Year License Discount + Free IEMIS Setup (Save up to रू 57,000)',
      start_date: '2026-10-01',
      end_date: '2027-05-31',
      eligibility: 'Community schools, institutional secondary schools, colleges, and rural education initiatives in Nepal.',
      terms: 'Valid for school onboarding before Baisakh 2084. Applies to Annual Growth and Institutional subscriptions.',
      applicable_products: JSON.stringify(['prod_hamro_vidhyalaya']),
      status: 'active',
      cta_text: 'Claim School ERP Subsidy'
    },
    {
      id: 'promo_dairy_coop_grant',
      title: 'Nepal Dairy Cooperative Modernization Scheme: Free Thermal Printer & 3 Months License',
      code: 'DAIRYNEPAL',
      badge: 'रू 45,000 Hardware & Software Grant',
      details: 'Upgrade your milk collection center to computerized FAT/SNF testing. Qualifying dairy cooperatives receive a complimentary high-speed 80mm thermal receipt printer plus 3 months of free software subscription.',
      discount_value: 'Free 80mm Thermal Slip Printer + 3 Months Subscription (रू 45,000 Value)',
      start_date: '2026-11-01',
      end_date: '2027-04-30',
      eligibility: 'Registered dairy cooperatives, chilling centers, and milk producer groups across Nepal.',
      terms: 'Requires onboarding of at least 50 active milk-supplying farmers. Valid while hardware allocations last.',
      applicable_products: JSON.stringify(['prod_dairy_erp']),
      status: 'active',
      cta_text: 'Claim Dairy Cooperative Grant'
    },
    {
      id: 'promo_ird_cbms_onboarding',
      title: 'Inland Revenue Department (IRD) CBMS Billing Launch Incentive',
      code: 'IRD2081',
      badge: '100% Free CBMS API Setup',
      details: 'Comply with government electronic billing mandates without integration fees. Full IRD CBMS API sandbox testing, digital certificate configuration, and Schedule 5 invoice template customization provided at zero charge.',
      discount_value: '100% Free IRD CBMS Integration & Schedule 5 Setup (Save रू 35,000)',
      start_date: '2026-10-15',
      end_date: '2027-06-30',
      eligibility: 'Hardware stores, steel retailers, construction material suppliers, and building depots in Nepal.',
      terms: 'Valid for active VAT-registered businesses with PAN. Includes assistance with IRD sandbox approval.',
      applicable_products: JSON.stringify(['prod_iron_store']),
      status: 'active',
      cta_text: 'Claim IRD Billing Incentive'
    },
    {
      id: 'promo_nrb_cyber_grant',
      title: 'NRB Cyber Resilience & Cloud Modernization Grant 2083',
      code: 'NRB2083',
      badge: 'Up to रू 5,00,000 Grant',
      details: 'Assisting Class A & B Banks, Payment Service Operators (PSOs), and PSPs in meeting the Nepal Rastra Bank Cyber Security Directive. Receive up to रू 5,00,000 in migration architecture credits.',
      discount_value: 'रू 5,00,000 Architecture Subsidy + 3 Months Free SOC',
      start_date: '2026-10-01',
      end_date: '2027-04-15',
      eligibility: 'Open to Licensed Commercial Banks, Development Banks, Finance Companies, and Digital Wallets in Nepal.',
      terms: 'Offer valid for contracts executed prior to Baisakh 2084. Credits apply toward certified HimalayaTech engineering hours and SOC onboarding.',
      applicable_products: JSON.stringify(['prod_himalaya_shield', 'prod_gorkha_soc', 'prod_sagarmatha_cloud']),
      status: 'active',
      cta_text: 'Claim NRB Modernization Grant'
    },
    {
      id: 'promo_dental_care_grant',
      title: 'Nepal Dental Clinic Digitalization Grant: Free WhatsApp Setup & 3 Months License',
      code: 'DENTALCARE',
      badge: 'Free WhatsApp + 3 Mo License',
      details: 'Upgrade your dental practice to high-definition anatomical odontogram charting and automated WhatsApp CRM. Qualifying dental clinics across Kathmandu Valley and all 7 provinces receive free WhatsApp API configuration and 3 months of cloud subscription.',
      discount_value: 'Free WhatsApp CRM Integration + 3 Months Complimentary Cloud Subscription (रू 38,000 Value)',
      start_date: '2026-11-01',
      end_date: '2027-06-30',
      eligibility: 'Licensed private dental clinics, multi-specialty dental hospitals, and oral surgery practices in Nepal.',
      terms: 'Valid for clinics onboarding before Asar 2084. Includes complete patient history migration and staff operatory training.',
      applicable_products: JSON.stringify(['prod_apex_dental']),
      status: 'active',
      cta_text: 'Claim Dental Clinic Grant'
    },
    {
      id: 'promo_nepal_zerotrust_audit',
      title: 'Full Software Suite 30-Day Evaluation & Complimentary Deployment',
      code: 'HIMALAYA30',
      badge: 'Free 30-Day Evaluation',
      details: 'Receive 30 days of full, unmetered access to any HimalayaTech industry software suite (School ERP, Dairy ERP, Iron Store ERP, Dental ERP, or Zero-Trust Access) with zero licensing obligation.',
      discount_value: '100% Free 30-Day Evaluation (Value up to रू 2,40,000)',
      start_date: '2026-11-01',
      end_date: '2027-03-31',
      eligibility: 'Open to School Principals, Dairy Cooperative Chairs, Hardware Store Owners, Dental Clinic Directors, and Enterprise IT Leads across Nepal.',
      terms: 'Includes a complimentary 45-minute architectural kickoff with our certified solutions engineers in Kathmandu. No payment details required.',
      applicable_products: JSON.stringify(['prod_hamro_vidhyalaya', 'prod_dairy_erp', 'prod_iron_store', 'prod_apex_dental', 'prod_himalaya_shield', 'prod_sagarmatha_cloud']),
      status: 'active',
      cta_text: 'Request Free 30-Day Evaluation'
    }
  ];

  for (const promo of promotionsData) {
    insertPromo.run(
      promo.id, promo.title, promo.code, promo.badge, promo.details, promo.discount_value,
      promo.start_date, promo.end_date, promo.eligibility, promo.terms,
      promo.applicable_products, promo.status, promo.cta_text, now, now
    );
  }

  // 4. Seed Nepal Site Content
  const insertContent = db.prepare(`
    INSERT INTO site_content (key, value, updated_by, updated_at)
    VALUES (?, ?, ?, ?)
  `);

  const companyInfo = {
    name: 'Anaya Craft IT Solutions',
    nepali_name: 'अनाया क्राफ्ट इन्टरप्राइज सोलुसन्स प्रा. लि.',
    tagline: 'All Kinds of IT Solutions • Technology Built Around You',
    description: 'Anaya Craft engineers and delivers mission-critical software products for education, dairy cooperatives, steel & construction trading, dental practices, and enterprise IT solutions across Nepal.',
    founded: '2019',
    headquarters: {
      address: 'Anaya Craft IT Tower, 4th Floor, Kupondole & Jhamsikhel Road',
      city: 'Lalitpur / Kathmandu Valley',
      state: 'Bagmati Province',
      zip: '44700',
      country: 'Nepal'
    },
    contact: {
      phone: '+977 1 526-9800',
      mobile: '+977 9801446252',
      sales_email: 'sales@anayacraft.com.np',
      support_email: 'support@anayacraft.com.np',
      compliance_email: 'compliance@anayacraft.com.np'
    },
    certifications: [
      { name: 'CDC Letter Grading 2078', desc: 'Curriculum Development Centre Certified' },
      { name: 'CEHRD IEMIS Compatible', desc: 'Official Nepal School Data Interchange' },
      { name: 'IRD CBMS Billing Certified', desc: 'Inland Revenue Department Schedule 5 Verified' },
      { name: 'NRB Directive 2080 Compliant', desc: 'Nepal Rastra Bank IT & Cyber Guidelines' },
      { name: 'ISO/IEC 27001:2022', desc: 'Information Security Management System' },
      { name: 'CAN Federation Member', desc: 'Computer Association of Nepal Member #CF-2081' }
    ],
    leadership: [
      { name: 'Er. Aarav Sharma', role: 'Chief Executive Officer', bio: 'Former Senior Cloud Architect with 18+ years driving resilient distributed systems and digital transformation in Nepal.', photo: '/images/avatars/aarav-sharma.jpg' },
      { name: 'Pooja Shrestha, CISSP', role: 'Head of Information Security', bio: 'Certified ethical hacker and advisory panelist on Nepal BFSI cyber defense, IRD compliance, and digital forensics.', photo: '/images/avatars/pooja-shrestha.jpg' },
      { name: 'Bikash Adhikari', role: 'VP of Product Engineering', bio: 'Pioneered multi-tenant architecture for Nepal’s largest school networks, dairy cooperatives, and supply chain hubs.', photo: '/images/avatars/bikash-adhikari.jpg' },
      { name: 'Dr. Sunita Thapa', role: 'Head of AI & NLP Research', bio: 'Ph.D. in Computational Linguistics specializing in Devanagari low-resource natural language processing and OCR.', photo: '/images/avatars/sunita-thapa.jpg' }
    ]
  };

  const caseStudies = [
    {
      id: 'case_shanti_school',
      client: 'Shree Shanti Secondary School (Lalitpur Metropolitan)',
      industry: 'Education & Academic Institutions',
      headline: 'Empowering 1,200 Students with Hamro Vidhyalaya CDC 2078 Grade Sheets & IEMIS Sync',
      challenge: 'Manual grade computations across 1,200 students led to clerical delays, non-compliant report cards, and tedious government IEMIS Excel re-entry every term.',
      solution: 'Deployed Hamro Vidhyalaya across all secondary classes with CDC 2078 letter grading rules, 1-click CEHRD IEMIS CSV export, and printed fee receipts in NPR.',
      outcomes: [
        { label: 'Grade Report Delivery', value: '2 Hours (vs 2 Weeks)' },
        { label: 'CDC Compliance', value: '100% Passed' },
        { label: 'Fee Collection Transparency', value: '+40% On-Time' }
      ],
      quote: 'Hamro Vidhyalaya transformed our entire examination and fee collection process. Generating CDC 2078 grade sheets and government IEMIS exports now takes just a couple of clicks.',
      quote_author: 'Narayan Prasad Acharya',
      quote_role: 'Headteacher, Shree Shanti Secondary School'
    },
    {
      id: 'case_himalayan_dairy',
      client: 'Himalayan Milk Producers Cooperative Union (Chitwan & Kavre)',
      industry: 'AgriTech & Dairy Cooperatives',
      headline: 'Eliminating Milk Line Bottlenecks for 450 Farmers with Dairy ERP 2.0 Shift Billing',
      challenge: 'Morning collection queues stretched over two hours due to manual FAT/SNF calculation books, leading to payment disputes and delayed milk processing.',
      solution: 'Implemented Dairy ERP 2.0 connected to digital weighing scales, automated shift rate calculation, thermal slip printing, and Fonepay farmer disbursements.',
      outcomes: [
        { label: 'Collection Line Speed', value: '3x Faster' },
        { label: 'Farmer Payment Disputes', value: '0 Reported' },
        { label: 'Value-Added Paneer Profit', value: '+28% Margin' }
      ],
      quote: 'Dairy ERP 2.0 paid for itself within two weeks. The farmers love the instant thermal slips showing their exact FAT and SNF rates with total transparency.',
      quote_author: 'Govinda Bahadur Karki',
      quote_role: 'Chairman, Himalayan Milk Producers Cooperative'
    },
    {
      id: 'case_pashupati_steel',
      client: 'Pashupati Iron & Construction Material Wholesalers (Birgunj & Kathmandu)',
      industry: 'Retail, Wholesale & Construction Trading',
      headline: 'Saving रू 18 Lakhs Annually in TMT Rebar Cut Remnants & 100% IRD CBMS Compliance',
      challenge: 'Significant revenue loss from unaccounted steel offcut scrap and difficulties generating IRD Schedule 5 VAT tax invoices during high-volume wholesale rush hours.',
      solution: 'Deployed Nepal Iron Store ERP with d²/162 weight calculations, cut-length remnants manager, and automated IRD CBMS real-time electronic billing.',
      outcomes: [
        { label: 'Offcut Remnant Recovery', value: 'रू 18,50,000 / Year' },
        { label: 'IRD Tax Compliance', value: '100% CBMS Synced' },
        { label: 'Billing Speed', value: 'Under 30 Seconds' }
      ],
      quote: 'The cut-length remnants manager is revolutionary for Nepal hardware retailers. We sell our offcut pieces before touching full 12-meter bars, and our CBMS billing is 100% compliant.',
      quote_author: 'Ramesh Kumar Agrawal',
      quote_role: 'Managing Director, Pashupati Iron & Hardware'
    },
    {
      id: 'case_nepal_bank',
      client: 'NepaPay & National Digital Payment Switch',
      industry: 'Banking & Financial Services (BFSI)',
      headline: 'Securing 5M+ Daily Transactions with HimalayaShield Zero-Trust & NRB Compliance',
      challenge: 'Operating across 45 distributed banking partners and 2 data centers with legacy VPN hardware that introduced high latency and compliance audit bottlenecks.',
      solution: 'Deployed HimalayaShield Zero-Trust Access across core payment clusters with biometric MFA, automated audit evidence generation, and micro-segmentation.',
      outcomes: [
        { label: 'Latency Reduction', value: '-72%' },
        { label: 'Cyber Breaches', value: '0' },
        { label: 'NRB Audit Readiness', value: '100% Passed' }
      ],
      quote: 'HimalayaShield enabled us to satisfy all Nepal Rastra Bank cyber risk directives ahead of schedule while drastically improving transaction processing speed.',
      quote_author: 'Prashant K. Rayamajhi',
      quote_role: 'Chief Technology Officer, NepaPay Digital'
    },
    {
      id: 'case_kathmandu_dental',
      client: 'Kathmandu Dental Specialty Hospital & Implant Clinic (Kumaripati, Lalitpur)',
      industry: 'HealthTech & Dental Clinics',
      headline: 'Boosting Patient Treatment Acceptance by 45% with Apex Dental 3D Odontogram & WhatsApp Recalls',
      challenge: 'Patients struggled to visualize root canal and implant needs on traditional x-rays, and missed appointments caused costly operatory chair downtime.',
      solution: 'Implemented Apex Dental ERP across 4 operatory chairs with bold anatomical 3D tooth charting, automated 24-hour WhatsApp reminders, and AI SOAP clinical documentation.',
      outcomes: [
        { label: 'Patient Treatment Acceptance', value: '+45% Increase' },
        { label: 'Appointment No-Shows', value: 'Down by 65%' },
        { label: 'Chairside Documentation', value: 'Sub-2 Minutes' }
      ],
      quote: 'Apex Dental ERP has completely modernized our clinic. Showing patients their exact 5-surface tooth decay and planned zirconia crowns on the operatory screen builds immediate trust. Our no-shows dropped by 65% with WhatsApp automation.',
      quote_author: 'Dr. Alok Shrestha, BDS, MDS',
      quote_role: 'Chief Dental Surgeon, Kathmandu Dental Specialty Hospital'
    }
  ];

  const testimonials = [
    {
      id: 'test_1',
      name: 'Narayan Prasad Acharya',
      role: 'Headteacher',
      company: 'Shree Shanti Secondary School, Lalitpur',
      avatar: '/images/avatars/narayan-acharya.jpg',
      content: 'Hamro Vidhyalaya is the gold standard for school management in Nepal. The CDC Letter Grading 2078 rules and CEHRD IEMIS export work flawlessly. It has brought complete digital efficiency to our teachers.',
      rating: 5
    },
    {
      id: 'test_dental',
      name: 'Dr. Alok Shrestha, BDS, MDS',
      role: 'Chief Dental Surgeon & Implantologist',
      company: 'Kathmandu Dental Specialty Hospital, Lalitpur',
      avatar: '/images/avatars/aarav-sharma.jpg',
      content: 'Apex Dental ERP is easily the best clinical dental software in Nepal. The 3D anatomical tooth charting and automated WhatsApp post-op instructions have transformed patient satisfaction and clinic revenue.',
      rating: 5
    },
    {
      id: 'test_2',
      name: 'Govinda Bahadur Karki',
      role: 'Chairman',
      company: 'Himalayan Milk Producers Cooperative Union, Chitwan',
      avatar: '/images/avatars/govinda-karki.jpg',
      content: 'Dairy ERP 2.0 solved our biggest morning headache. Farmers receive their printed collection slips in seconds with exact FAT and SNF rates. We have expanded from 150 to over 450 farmers with ease.',
      rating: 5
    },
    {
      id: 'test_3',
      name: 'Ramesh Kumar Agrawal',
      role: 'Managing Director',
      company: 'Pashupati Iron & Hardware Trading, Kathmandu',
      avatar: '/images/avatars/ramesh-agrawal.jpg',
      content: 'The TMT rebar weight calculation ($d^2/162$) and cut remnants tracking saved us lakhs of rupees in scrap. Plus, our Schedule 5 tax invoices comply perfectly with Inland Revenue Department (IRD) regulations.',
      rating: 5
    },
    {
      id: 'test_4',
      name: 'Santosh Neupane',
      role: 'Chief Information Security Officer',
      company: 'Premier Commercial Bank Ltd.',
      avatar: '/images/avatars/santosh-neupane.jpg',
      content: 'HimalayaTech is the benchmark for enterprise cybersecurity and specialized industry software in Nepal. Their technical competence and local support are second to none.',
      rating: 5
    }
  ];

  const faqs = [
    {
      q: 'Does Hamro Vidhyalaya School ERP support the official CDC Letter Grading Directive 2078?',
      a: 'Yes, 100%. Hamro Vidhyalaya enforces the exact Curriculum Development Centre (CDC) 2078 grading scale (A+ to NG) with the mandatory independent 35% Theory (TH) and 40% Practical (PR) pass thresholds. It also supports 1-click official CEHRD IEMIS CSV export with UTF-8 BOM encoding.'
    },
    {
      q: 'How does Dairy ERP 2.0 calculate milk procurement rates for farmers?',
      a: 'Dairy ERP 2.0 uses the standard industry formula: Rate = (FatRate × FAT %) + (SnfRate × SNF %). Buying and selling rates can be configured per unit point. It records morning and evening shifts and prints instant 80mm thermal collection slips.'
    },
    {
      q: 'Does Apex Dental ERP support 3D anatomical tooth charting and WhatsApp automation?',
      a: 'Yes. Apex Dental ERP features an interactive 3D anatomical tooth chart (Odontogram) for 32 adult and 20 pediatric teeth with 5-surface cavity and treatment tracking (Caries, RCT, Implants, Zirconia Crowns, Veneers). It also automates 24-hour WhatsApp reminders, post-op care instructions, and 6-month preventive hygiene recalls.'
    },
    {
      q: 'Is Nepal Iron Store ERP compliant with Inland Revenue Department (IRD) electronic billing?',
      a: 'Yes. It produces official Schedule 5 Tax Invoices (कर विजक) with Buyer & Seller PAN, 13% VAT, and Nepali amount in words (अक्षरेपी). It also includes a ready CBMS API integration module for real-time electronic bill transmission to the IRD.'
    },
    {
      q: 'How does your demo booking engine prevent double bookings?',
      a: 'Our demo scheduler uses real-time concurrency controls and atomic database transactions calibrated in Nepal Time (NPT, UTC+05:45). Once a slot is requested, our scheduling algorithm validates active availability and locks the slot to prevent conflicting appointments.'
    },
    {
      q: 'How can our institution apply for promotional grants and subsidies (PALIKA50, DAIRYNEPAL, IRD2081)?',
      a: 'You can claim any promotional voucher directly through our Promotions page or select the promotional voucher code during the Demo Booking flow. Qualifying institutions receive instant subsidies, free hardware, and setup fee waivers.'
    }
  ];

  const announcement = {
    active: true,
    text: '🇳🇵 New Academic & Business Subsidies Active: Claim 50% School ERP Grant (PALIKA50), Free Dairy Thermal Printer (DAIRYNEPAL), or IRD CBMS Setup (IRD2081)!',
    link: '#/promotions',
    badge: 'Nepal Grants 2081/82'
  };

  const settings = {
    default_currency: 'NPR',
    default_timezone: 'Asia/Kathmandu',
    date_format: 'YYYY-MM-DD (BS/AD Dual)',
    allow_custom_demo_times: true,
    require_consent: true,
    max_advance_booking_days: 30
  };

  const promotionsSection = {
    enabled: true,
    badge: 'Nepal Modernization Grants',
    title: 'Current Promotional Campaigns & Subsidies',
    subtitle: 'Funded migration grants, complimentary NRB 2080 security audits, and enterprise GPU compute credits.',
    view_all_text: 'View All Grants',
    card_cta_text: 'Claim Grant & Book Demo',
    max_display_count: 3
  };

  const productsSection = {
    enabled: true,
    badge: 'Nepal Flagship Software Platforms',
    title: 'Enterprise Platforms Built for Nepal & Global Scale',
    subtitle: 'Mission-critical platforms for school education, dairy chilling & cooperatives, steel & hardware rebar trading, and dental practice clinics across Nepal.',
    view_all_text: 'View Full Catalog',
    card_cta_text: 'Book Demo',
    card_secondary_cta_text: 'View Specs',
    max_display_count: 4
  };

  insertContent.run('company_info', JSON.stringify(companyInfo), 'usr_admin', now);
  insertContent.run('case_studies', JSON.stringify(caseStudies), 'usr_admin', now);
  insertContent.run('testimonials', JSON.stringify(testimonials), 'usr_admin', now);
  insertContent.run('faqs', JSON.stringify(faqs), 'usr_admin', now);
  insertContent.run('announcement', JSON.stringify(announcement), 'usr_admin', now);
  insertContent.run('settings', JSON.stringify(settings), 'usr_admin', now);
  insertContent.run('promotions_section', JSON.stringify(promotionsSection), 'usr_admin', now);
  insertContent.run('products_section', JSON.stringify(productsSection), 'usr_admin', now);

  // 5. Seed Initial Sample Leads in Nepal
  const insertLead = db.prepare(`
    INSERT INTO leads (id, name, company, email, phone, job_title, company_size, product_id, promotion_id, inquiry_type, source, utm_source, utm_medium, utm_campaign, message, consent, consent_timestamp, ip_address, status, assigned_to, internal_notes, follow_up_date, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const initialLeads = [
    {
      id: 'lead_shanti_school',
      name: 'Narayan Prasad Acharya',
      company: 'Shree Shanti Secondary School',
      email: 'principal@shantividhyalaya.edu.np',
      phone: '+977 1 5521940',
      job_title: 'Headteacher / Principal',
      company_size: '1,000+ Students',
      product_id: 'prod_hamro_vidhyalaya',
      promotion_id: 'promo_palika_school_grant',
      inquiry_type: 'Demo Request',
      source: 'Promotions: PALIKA50',
      utm_source: 'palika_education',
      utm_medium: 'referral',
      utm_campaign: 'nepal_education_modernize',
      message: 'Need CDC Letter Grading 2078 mark sheets and CEHRD IEMIS data sync for our 1,200 students before upcoming final term exams.',
      consent: 1,
      consent_timestamp: now,
      ip_address: '103.10.30.45',
      status: 'Qualified',
      assigned_to: 'usr_sales',
      internal_notes: JSON.stringify([
        { id: 'note_1', author: 'Bikash Adhikari', text: 'School principal verified. Eligible for PALIKA50 50% subsidy. Demo scheduled.', created_at: now }
      ]),
      follow_up_date: '2026-12-05'
    },
    {
      id: 'lead_dairy_coop',
      name: 'Govinda Bahadur Karki',
      company: 'Himalayan Milk Cooperative Union',
      email: 'karki.dairy@gmail.com',
      phone: '+977 9855012345',
      job_title: 'Chairman',
      company_size: '450+ Farmers',
      product_id: 'prod_dairy_erp',
      promotion_id: 'promo_dairy_coop_grant',
      inquiry_type: 'Demo Request',
      source: 'Promotions: DAIRYNEPAL',
      utm_source: 'dairy_association',
      utm_medium: 'banner',
      utm_campaign: 'dairy_coop_grant',
      message: 'Interested in computerized morning/evening milk collection and thermal slip printing to reduce morning line waiting times.',
      consent: 1,
      consent_timestamp: now,
      ip_address: '103.111.45.12',
      status: 'Contacted',
      assigned_to: 'usr_sales',
      internal_notes: JSON.stringify([
        { id: 'note_2', author: 'Bikash Adhikari', text: 'Sent proposal with free thermal receipt printer voucher DAIRYNEPAL.', created_at: now }
      ]),
      follow_up_date: '2026-12-08'
    },
    {
      id: 'lead_steel_trading',
      name: 'Ramesh Kumar Agrawal',
      company: 'Pashupati Iron & Steel Trading Pvt. Ltd.',
      email: 'ramesh@pashupatisteel.com.np',
      phone: '+977 1 4256789',
      job_title: 'Managing Director',
      company_size: '50-100 Employees',
      product_id: 'prod_iron_store',
      promotion_id: 'promo_ird_cbms_onboarding',
      inquiry_type: 'Demo Request',
      source: 'Promotions: IRD2081',
      utm_source: 'hardware_association',
      utm_medium: 'direct',
      utm_campaign: 'ird_cbms_onboarding',
      message: 'Need TMT rebar cut remnant tracking and direct integration with Inland Revenue Department CBMS API for Schedule 5 tax invoices.',
      consent: 1,
      consent_timestamp: now,
      ip_address: '103.240.180.5',
      status: 'Demo Scheduled',
      assigned_to: 'usr_sales',
      internal_notes: JSON.stringify([
        { id: 'note_3', author: 'Bikash Adhikari', text: 'Confirmed demo for rebar remnants and IRD CBMS tax invoicing.', created_at: now }
      ]),
      follow_up_date: '2026-12-10'
    }
  ];

  for (const l of initialLeads) {
    insertLead.run(
      l.id, l.name, l.company, l.email, l.phone, l.job_title, l.company_size,
      l.product_id, l.promotion_id, l.inquiry_type, l.source,
      l.utm_source, l.utm_medium, l.utm_campaign, l.message,
      l.consent, l.consent_timestamp, l.ip_address, l.status,
      l.assigned_to, l.internal_notes, l.follow_up_date, now, now
    );
  }

  // 6. Seed Initial Demo Appointments
  const insertDemo = db.prepare(`
    INSERT INTO demo_bookings (id, lead_id, product_id, promotion_id, start_at, end_at, time_zone, meeting_link, status, assigned_to, cancel_token, cancellation_reason, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const initialDemos = [
    {
      id: 'DEMO-2026-1001',
      lead_id: 'lead_shanti_school',
      product_id: 'prod_hamro_vidhyalaya',
      promotion_id: 'promo_palika_school_grant',
      start_at: '2026-12-05T09:30:00.000Z',
      end_at: '2026-12-05T10:15:00.000Z',
      time_zone: 'Asia/Kathmandu',
      meeting_link: 'https://meet.himalayatech.com.np/demo-vidhyalaya-1001',
      status: 'confirmed',
      assigned_to: 'usr_sales',
      cancel_token: 'tok_shanti_' + crypto.randomBytes(8).toString('hex')
    },
    {
      id: 'DEMO-2026-1002',
      lead_id: 'lead_dairy_coop',
      product_id: 'prod_dairy_erp',
      promotion_id: 'promo_dairy_coop_grant',
      start_at: '2026-12-08T10:30:00.000Z',
      end_at: '2026-12-08T11:15:00.000Z',
      time_zone: 'Asia/Kathmandu',
      meeting_link: 'https://meet.himalayatech.com.np/demo-dairy-1002',
      status: 'confirmed',
      assigned_to: 'usr_sales',
      cancel_token: 'tok_dairy_' + crypto.randomBytes(8).toString('hex')
    },
    {
      id: 'DEMO-2026-1003',
      lead_id: 'lead_steel_trading',
      product_id: 'prod_iron_store',
      promotion_id: 'promo_ird_cbms_onboarding',
      start_at: '2026-12-10T14:00:00.000Z',
      end_at: '2026-12-10T14:45:00.000Z',
      time_zone: 'Asia/Kathmandu',
      meeting_link: 'https://meet.himalayatech.com.np/demo-steel-1003',
      status: 'confirmed',
      assigned_to: 'usr_sales',
      cancel_token: 'tok_steel_' + crypto.randomBytes(8).toString('hex')
    }
  ];

  for (const d of initialDemos) {
    insertDemo.run(
      d.id, d.lead_id, d.product_id, d.promotion_id, d.start_at, d.end_at,
      d.time_zone, d.meeting_link, d.status, d.assigned_to, d.cancel_token,
      null, now, now
    );
  }

  // 7. Seed Sample Audit Log
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (id, admin_user_id, user_email, action, record_type, record_id, details, ip_address, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertAudit.run('audit_1', 'usr_admin', 'admin@himalayatech.com.np', 'DATABASE_INIT', 'System', 'all', 'Initialized HimalayaTech database with Nepal industry software suites & promotional grants', '127.0.0.1', now);
  insertAudit.run('audit_2', 'usr_marketing', 'marketing@himalayatech.com.np', 'LAUNCH_CAMPAIGNS', 'Promotion', 'promo_palika_school_grant', 'Published PALIKA50, DAIRYNEPAL, and IRD2081 national subsidy programs', '127.0.0.1', now);

  // 8. Seed Outbox Sample Notification
  const insertOutbox = db.prepare(`
    INSERT INTO notification_outbox (id, recipient_email, recipient_name, type, subject, body_html, status, sent_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertOutbox.run(
    'notif_welcome',
    'principal@shantividhyalaya.edu.np',
    'Narayan Prasad Acharya',
    'CONFIRMATION',
    'Demonstration Confirmation [Ref: DEMO-2026-1001]',
    '<p>Your demonstration for Hamro Vidhyalaya School ERP is confirmed for December 5 at 09:30 AM NPT.</p>',
    'sent',
    now,
    now
  );
}

// Reseed helper for explicit refresh
export function reseedDatabase() {
  initDatabase(true);
}

export default db;
