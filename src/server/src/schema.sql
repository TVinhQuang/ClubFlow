CREATE TABLE IF NOT EXISTS demo_clock (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  minute text COLLATE "C" NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  role text NOT NULL CHECK (role IN ('executive','applicant','interviewer')),
  name text NOT NULL, email text NOT NULL UNIQUE, password_hash text,
  UNIQUE (id, role)
);
CREATE TABLE IF NOT EXISTS applicants (
  id text PRIMARY KEY, role text NOT NULL DEFAULT 'applicant' CHECK (role='applicant'),
  FOREIGN KEY (id, role) REFERENCES users(id, role)
);
CREATE TABLE IF NOT EXISTS campaigns (
  id text PRIMARY KEY, published jsonb NOT NULL, setup jsonb NOT NULL, confirmed boolean NOT NULL DEFAULT false,
  last_application_no integer NOT NULL DEFAULT 0 CHECK (last_application_no >= 0)
);
CREATE TABLE IF NOT EXISTS positions (
  id text PRIMARY KEY, campaign_id text NOT NULL REFERENCES campaigns(id),
  name text NOT NULL, department_name text NOT NULL, UNIQUE (id, campaign_id)
);
-- Upgrade databases created at the seed milestone without resetting demo or user data.
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS draft jsonb;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS schedule_draft jsonb CHECK (jsonb_typeof(schedule_draft) = 'object');
UPDATE campaigns SET draft = published WHERE draft IS NULL;
ALTER TABLE campaigns ALTER COLUMN draft SET NOT NULL, ALTER COLUMN published DROP NOT NULL;
ALTER TABLE positions ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
CREATE TABLE IF NOT EXISTS applications (
  id text PRIMARY KEY, campaign_id text NOT NULL REFERENCES campaigns(id),
  applicant_id text NOT NULL REFERENCES applicants(id), position_id text NOT NULL,
  profile jsonb NOT NULL, status text NOT NULL CHECK (status IN ('submitted','shortlisted','rejected')),
  internal_note text NOT NULL DEFAULT '', submitted_at text NOT NULL,
  outcome text CHECK (outcome IN ('pass','fail')), outcome_published boolean NOT NULL DEFAULT false,
  cv_key uuid UNIQUE,
  FOREIGN KEY (position_id, campaign_id) REFERENCES positions(id, campaign_id),
  UNIQUE (campaign_id, applicant_id, position_id)
);
CREATE TABLE IF NOT EXISTS interviews (
  application_id text PRIMARY KEY REFERENCES applications(id), interviewer_id text NOT NULL REFERENCES users(id),
  room_id text NOT NULL, starts_at text NOT NULL, ends_at text NOT NULL, assessment jsonb
);
-- C11 in-app notifications, one per published outcome. IDs follow creation order: notif-1, notif-2, …
CREATE TABLE IF NOT EXISTS notifications (
  seq integer PRIMARY KEY CHECK (seq > 0), id text NOT NULL UNIQUE,
  user_id text NOT NULL REFERENCES users(id), application_id text NOT NULL REFERENCES applications(id),
  title text NOT NULL, message text NOT NULL, outcome text NOT NULL CHECK (outcome IN ('pass','fail')),
  read boolean NOT NULL DEFAULT false, created_at text NOT NULL
);
