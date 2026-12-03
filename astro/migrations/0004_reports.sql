-- Parents who asked for a school strategy report on /plan/ (worker/reports.js). Kept only until appeals are over:
-- the daily cron deletes every row on 1 August 2027. No full postcodes, only the outward half (HG2).
-- IF NOT EXISTS: the Worker also creates this table the first time it's needed.
CREATE TABLE IF NOT EXISTS reports (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  token       TEXT NOT NULL UNIQUE,        -- random; the report and stop links use it
  email       TEXT NOT NULL,
  reminders   INTEGER NOT NULL DEFAULT 0,  -- 1: asked for the reminders before forms close and on offer day
  area        TEXT,                        -- the outward half of the postcode, e.g. HG2
  council     TEXT,
  input       TEXT NOT NULL,               -- JSON: the schools, distances and catchments the report was made from
  schools     INTEGER NOT NULL DEFAULT 0,  -- how many on their list
  emailed     INTEGER NOT NULL DEFAULT 0,  -- 1 once the report email went
  sent_close  TEXT,                        -- when the "forms close in a week" reminder went
  sent_offer  TEXT,                        -- when the offer-day reminder went
  stopped_at  TEXT,                        -- when they stopped the reminders
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
