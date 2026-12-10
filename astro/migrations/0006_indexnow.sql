-- What the daily IndexNow job (worker/indexnow.js) last sent: one row, the address -> version list as JSON, so the
-- next run sends only new, changed and removed pages. The Worker creates this table itself the first time it runs,
-- so this file only records it.
CREATE TABLE IF NOT EXISTS indexnow (
  id INTEGER PRIMARY KEY CHECK (id = 1), sent TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0, last_status INTEGER,
  sent_at TEXT NOT NULL DEFAULT (datetime('now')));
