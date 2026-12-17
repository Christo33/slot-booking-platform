BEGIN;
CREATE SCHEMA guest_auth;
REVOKE ALL ON SCHEMA guest_auth FROM PUBLIC;
CREATE TABLE guest_auth.challenges (
  id uuid PRIMARY KEY,
  tenant uuid NOT NULL,
  destination_key bytea NOT NULL CHECK (octet_length(destination_key) = 32),
  proof bytea CHECK (octet_length(proof) = 32),
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL CHECK (expires_at = created_at + interval '5 minutes'),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  CHECK (attempts < 5 OR proof IS NULL)
);
CREATE INDEX guest_challenge_destination ON guest_auth.challenges (tenant,destination_key,created_at);
CREATE INDEX guest_challenge_expiry ON guest_auth.challenges (expires_at);
CREATE TABLE guest_auth.events (
  scope text NOT NULL,
  happened_at timestamptz NOT NULL
);
CREATE INDEX guest_event_window ON guest_auth.events (scope,happened_at);
CREATE INDEX guest_event_expiry ON guest_auth.events (happened_at);
CREATE TABLE guest_auth.sessions (
  digest bytea PRIMARY KEY CHECK (octet_length(digest) = 32),
  subject uuid NOT NULL UNIQUE,
  tenant uuid NOT NULL,
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL CHECK (expires_at = created_at + interval '30 minutes')
);
CREATE INDEX guest_session_expiry ON guest_auth.sessions (expires_at);
GRANT USAGE ON SCHEMA guest_auth TO slot_guest;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA guest_auth TO slot_guest;
COMMIT;
