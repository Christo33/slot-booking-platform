#!/usr/bin/env bash
set -euo pipefail

image=${1:?Supply a locally pulled Citus image digest}
case "$image" in
  citusdata/citus@sha256:*) ;;
  *) echo 'Use the publisher image and an immutable digest' >&2; exit 2 ;;
esac
network=$(docker network create --internal "citus-spike-$$")
containers=()
cleanup() {
  for id in "${containers[@]}"; do
    docker stop "$id" >/dev/null
    docker rm -v "$id" >/dev/null
  done
  docker network rm "$network" >/dev/null
}
trap cleanup EXIT
for name in coordinator worker-a worker-b; do
  id=$(docker run --pull=never -d --network "$network" --network-alias "$name" \
    -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=spike "$image")
  containers+=("$id")
done
for id in "${containers[@]}"; do
  for ((attempt=0; attempt<60; attempt++)); do
    if docker exec "$id" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi
    sleep 1
  done
  docker exec "$id" psql -X -U postgres -d spike -v ON_ERROR_STOP=1 \
    -c 'CREATE EXTENSION IF NOT EXISTS citus'
done
sql() {
  docker exec -i "${containers[0]}" psql -X -U postgres -d spike -v ON_ERROR_STOP=1 "$@"
}
sql <<'SQL'
CREATE EXTENSION IF NOT EXISTS citus;
SELECT current_setting('server_version'), citus_version();
SELECT citus_set_coordinator_host('coordinator');
SELECT citus_add_node('worker-a',5432);
SELECT citus_add_node('worker-b',5432);
SET citus.shard_count = 4;
CREATE TABLE capacity (tenant int, resource int, remaining int NOT NULL CHECK (remaining>=0),
 PRIMARY KEY(tenant,resource));
CREATE TABLE allocation (tenant int, id int, resource int, PRIMARY KEY(tenant,id),
 FOREIGN KEY(tenant,resource) REFERENCES capacity);
SELECT create_distributed_table('capacity','tenant');
SELECT create_distributed_table('allocation','tenant',colocate_with=>'capacity');
INSERT INTO capacity VALUES (1,1,10),(1,2,10),(2,1,10);
SELECT logicalrelid,colocationid FROM pg_dist_partition ORDER BY logicalrelid::text;
CREATE ROLE booking LOGIN NOBYPASSRLS;
GRANT SELECT ON capacity TO booking;
ALTER TABLE capacity ENABLE ROW LEVEL SECURITY;
ALTER TABLE capacity FORCE ROW LEVEL SECURITY;
CREATE POLICY scoped ON capacity TO booking
 USING (tenant::text = current_setting('spike.tenant',true));
BEGIN;
SET LOCAL ROLE booking;
SET citus.propagate_set_commands='local';
SET LOCAL spike.tenant='1';
SELECT 1/(count(*)=2 AND min(tenant)=1)::int FROM capacity;
COMMIT;
SET ROLE booking;
SELECT 1/(count(*)=0)::int FROM capacity;
BEGIN;
SET LOCAL spike.tenant='2';
SELECT 1/(count(*)=1 AND min(tenant)=2)::int FROM capacity;
COMMIT;
SELECT 1/(count(*)=0)::int FROM capacity;
RESET ROLE;
BEGIN;
UPDATE capacity SET remaining=remaining-1 WHERE tenant=1;
INSERT INTO allocation VALUES (1,1,1),(1,2,2);
ROLLBACK;
SELECT 1/(sum(remaining)=30)::int FROM capacity;
SELECT 1/(count(*)=0)::int FROM allocation;
SQL
reject() {
  local expected=$1 statement=$2 output
  if output=$(sql -c "$statement" 2>&1); then
    echo "Unexpected success: $statement" >&2
    exit 1
  fi
  printf '%s\n' "$output"
  [[ "$output" == *"$expected"* ]]
}
reject 'permission denied' 'SET ROLE booking; UPDATE capacity SET remaining=0 WHERE tenant=1'
reject 'foreign key' 'INSERT INTO allocation VALUES (2,1,2)'
reject 'duplicate key' 'INSERT INTO capacity VALUES (1,1,10)'
reject 'check constraint' 'UPDATE capacity SET remaining=-1 WHERE tenant=1'
reject 'non-partition columns' 'CREATE UNIQUE INDEX global_resource ON capacity(resource)'
reserve() {
  sql -Atq <<'SQL'
BEGIN;
SELECT resource FROM capacity WHERE tenant=1 ORDER BY resource FOR UPDATE;
UPDATE capacity SET remaining=remaining-1 WHERE tenant=1
  AND (SELECT min(remaining) FROM capacity WHERE tenant=1)>0;
COMMIT;
SQL
}
pids=()
for ((attempt=0;attempt<16;attempt++)); do
  reserve >/dev/null &
  pids+=("$!")
done
for pid in "${pids[@]}"; do wait "$pid"; done
sql -c 'SELECT 1/(count(*)=2 AND sum(remaining)=0)::int FROM capacity WHERE tenant=1'
sql -c 'SELECT 1/(remaining=10)::int FROM capacity WHERE tenant=2'
