#!/bin/bash
set -euo pipefail
psql -v ON_ERROR_STOP=1 -U postgres -d slot_guest <<'SQL'
\getenv guest_password SLOT_GUEST_DB_PASSWORD
CREATE ROLE slot_guest LOGIN PASSWORD :'guest_password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
REVOKE CONNECT ON DATABASE slot_guest FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT CONNECT ON DATABASE slot_guest TO slot_guest;
SQL
psql -v ON_ERROR_STOP=1 -U postgres -d slot_guest -f /br11/001-br11.sql
