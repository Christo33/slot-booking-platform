#!/bin/bash
set -euo pipefail
psql -v ON_ERROR_STOP=1 --username postgres --dbname postgres <<'SQL'
 \getenv identity_credential SLOT_IDENTITY_DB_PASSWORD
CREATE ROLE slot_identity LOGIN PASSWORD :'identity_credential' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
CREATE DATABASE slot_identity OWNER slot_identity;
REVOKE CONNECT ON DATABASE slot_identity FROM PUBLIC;
SQL
