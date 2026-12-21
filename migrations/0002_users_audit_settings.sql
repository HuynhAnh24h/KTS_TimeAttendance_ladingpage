-- KTS TimeAttendance License Portal - Migration 0002
-- User Management (RBAC), Audit Logs, and Dynamic System Settings

ALTER TABLE admins ADD COLUMN full_name TEXT DEFAULT 'Quản Trị Viên';
ALTER TABLE admins ADD COLUMN email TEXT DEFAULT '';
ALTER TABLE admins ADD COLUMN phone TEXT DEFAULT '';
ALTER TABLE admins ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1;
ALTER TABLE admins ADD COLUMN last_login_at TEXT DEFAULT NULL;

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id INTEGER DEFAULT NULL,
  actor_username TEXT NOT NULL,
  actor_role TEXT DEFAULT 'admin',
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT DEFAULT '',
  summary TEXT NOT NULL,
  metadata_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);

CREATE TABLE IF NOT EXISTS system_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
