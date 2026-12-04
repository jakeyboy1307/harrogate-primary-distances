-- Enquiries now hold both forms: advertising enquiries from /advertise/ and messages from the "Contact us" form.
--   kind  'advertising' or 'message'. Rows from before this are all advertising enquiries.
--   page  for a message, the page it was sent from
-- A message has no business name, so business is saved as ''.
-- The Worker adds these columns itself the first time it needs them (ensureEnquiryColumns in worker/admin.js),
-- so this file only records them. SQLite has no ADD COLUMN IF NOT EXISTS, so running it where the Worker has
-- already added them stops with "duplicate column": that's fine, the columns are there.
ALTER TABLE enquiries ADD COLUMN kind TEXT NOT NULL DEFAULT 'advertising';
ALTER TABLE enquiries ADD COLUMN page TEXT;
