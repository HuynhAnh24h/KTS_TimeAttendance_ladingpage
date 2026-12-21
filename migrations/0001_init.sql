-- KTS TimeAttendance License Portal - Cloudflare D1 Schema

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'superadmin',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS licenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  company TEXT DEFAULT '',
  machine_id TEXT NOT NULL,
  package_type TEXT NOT NULL DEFAULT 'PRO_YEARLY',
  edition TEXT NOT NULL DEFAULT 'Standard Edition',
  has_cloud INTEGER NOT NULL DEFAULT 0,
  amount REAL NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'UNPAID',
  license_key TEXT DEFAULT NULL,
  issue_date TEXT DEFAULT NULL,
  expire_date TEXT NOT NULL DEFAULT 'PERPETUAL',
  status TEXT NOT NULL DEFAULT 'PENDING',
  max_employees INTEGER NOT NULL DEFAULT 0,
  max_devices INTEGER NOT NULL DEFAULT 0,
  activated_at TEXT DEFAULT NULL,
  notes TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_licenses_phone ON licenses(phone);
CREATE INDEX IF NOT EXISTS idx_licenses_machine_id ON licenses(machine_id);
CREATE INDEX IF NOT EXISTS idx_licenses_status ON licenses(status);
CREATE INDEX IF NOT EXISTS idx_licenses_payment_status ON licenses(payment_status);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  order_code TEXT DEFAULT '',
  license_id INTEGER DEFAULT NULL,
  customer_name TEXT DEFAULT '',
  company TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  machine_id TEXT DEFAULT '',
  package_type TEXT DEFAULT '',
  amount REAL NOT NULL DEFAULT 0,
  license_key TEXT DEFAULT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_license_id ON notifications(license_id);

CREATE TABLE IF NOT EXISTS releases (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  latest_version TEXT NOT NULL,
  release_date TEXT NOT NULL,
  release_title TEXT NOT NULL,
  release_notes TEXT NOT NULL,
  download_url_setup TEXT NOT NULL,
  download_url_portable TEXT NOT NULL,
  is_critical INTEGER NOT NULL DEFAULT 0,
  history_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
