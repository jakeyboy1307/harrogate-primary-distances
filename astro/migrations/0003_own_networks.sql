-- The site owner's own internet connections (home broadband, office), added from the admin dashboard with
-- "Don't count this connection". Visits from them aren't counted in daily_counts. Only the owner's own
-- addresses are kept here; visitors' addresses are never stored.
--   net  an IPv4 address ('81.2.69.160'), or an IPv6 /64 ('2a00:23c7:1234:5600::/64'): every device on a home
--        IPv6 connection shares the first half of its address, and the second half changes often
-- IF NOT EXISTS: the Worker also creates this table the first time it's needed (worker/networks.js).
CREATE TABLE IF NOT EXISTS own_networks (
  net         TEXT PRIMARY KEY,
  label       TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
