-- Run once on the dedicated portfolio database as its owner.
CREATE SCHEMA IF NOT EXISTS inbox;
REVOKE ALL ON SCHEMA inbox FROM PUBLIC;

CREATE TABLE IF NOT EXISTS inbox.enquiries (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 5 AND 254),
  topic TEXT NOT NULL CHECK (topic IN ('New project', 'Bug or issue', 'Collaboration', 'Other')),
  subject TEXT NOT NULL CHECK (char_length(subject) BETWEEN 3 AND 120),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 10 AND 4000),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS enquiries_by_date ON inbox.enquiries (created_at DESC);

CREATE TABLE IF NOT EXISTS inbox.sessions (
  digest TEXT PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS inbox.limits (
  bucket TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);
REVOKE ALL ON ALL TABLES IN SCHEMA inbox FROM PUBLIC;

-- Insert-only trigger keeps a form submission and its two jobs in the same
-- transaction. A retry of the same submission updates the enquiry, never inserts.
CREATE TABLE IF NOT EXISTS inbox.mail_queue (
  enquiry_id UUID NOT NULL REFERENCES inbox.enquiries(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('owner','visitor')),
  state TEXT NOT NULL DEFAULT 'queued'
    CHECK (state IN ('queued','sending','accepted','failed','uncertain')),
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_attempt TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  provider_id TEXT,
  PRIMARY KEY (enquiry_id,kind)
);
REVOKE ALL ON inbox.mail_queue FROM PUBLIC;
CREATE INDEX IF NOT EXISTS mail_due ON inbox.mail_queue(next_attempt) WHERE state='queued';

CREATE OR REPLACE FUNCTION inbox.queue_enquiry_mail() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO inbox.mail_queue(enquiry_id,kind) VALUES (NEW.id,'owner'),(NEW.id,'visitor');
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER notify_enquiry AFTER INSERT ON inbox.enquiries
  FOR EACH ROW EXECUTE FUNCTION inbox.queue_enquiry_mail();
