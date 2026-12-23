-- Runs at every start, so it must be safe to repeat.
-- The email body is left out on purpose: see docs/adr/0014-store-results-not-bodies.md
CREATE TABLE IF NOT EXISTS emails (
  id            TEXT PRIMARY KEY, -- the Gmail message id
  sender        TEXT NOT NULL,
  subject       TEXT NOT NULL,
  received_at   TIMESTAMPTZ NOT NULL,
  category      TEXT NOT NULL,    -- the allowed values are in shared/src/email.ts
  priority      TEXT NOT NULL CHECK (priority IN ('high', 'medium', 'low')),
  summary       TEXT NOT NULL,
  reason        TEXT NOT NULL,
  model         TEXT NOT NULL,    -- which LLM classified it
  classified_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- True while a notification still has to be sent. Emails from before this column existed
-- get false, so adding it does not send old news.
ALTER TABLE emails ADD COLUMN IF NOT EXISTS needs_notification BOOLEAN NOT NULL DEFAULT false;

-- True when the user cleared the email from the dashboard and the glasses. The row stays,
-- so the LLM does not have to classify the email again.
ALTER TABLE emails ADD COLUMN IF NOT EXISTS cleared BOOLEAN NOT NULL DEFAULT false;
