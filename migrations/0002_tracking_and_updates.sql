-- Add tracking, status notes, email telemetry, and chronological timeline updates
ALTER TABLE contact_inquiries ADD COLUMN updated_at TEXT;
ALTER TABLE contact_inquiries ADD COLUMN status_note TEXT;
ALTER TABLE contact_inquiries ADD COLUMN email_status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE contact_inquiries ADD COLUMN last_emailed_at TEXT;

UPDATE contact_inquiries
SET updated_at = COALESCE(updated_at, created_at)
WHERE updated_at IS NULL;

CREATE TABLE IF NOT EXISTS inquiry_updates (
  id TEXT PRIMARY KEY,
  inquiry_id TEXT NOT NULL,
  reference_code TEXT NOT NULL,
  status TEXT NOT NULL,
  note TEXT NOT NULL,
  notified_customer INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_inquiry_updates_reference_code
  ON inquiry_updates (reference_code, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_inquiry_updates_inquiry_id
  ON inquiry_updates (inquiry_id, created_at ASC);
