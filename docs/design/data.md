# P03-01A/B/D • Data model for review

This is a PostgreSQL design, not an applied migration. Use [database conventions](../database/database-standards.md), [normalization rules](../database/normalization-integrity.md) and [BR01–BR17](../requirements/business-rules.md). The tuple notation below expands to physical column names and types.

## Logical ERD

```mermaid
erDiagram
  Tenant ||--o{ Principal : scopes
  Principal ||--o| Customer : represents
  Principal ||--o{ Assignment : receives
  Tenant ||--o{ Policy : versions
  Location ||--o{ Resource : hosts
  Resource ||--o{ CalendarRule : follows
  Service ||--|{ Requirement : needs
  Requirement ||--o{ EligibleResource : permits
  Resource ||--o{ EligibleResource : qualifies
  Customer ||--o{ Booking : requests
  Service ||--o{ Booking : fulfills
  Session ||--o{ Token : issues
  Booking ||--o| Token : identifies
  Booking ||--o{ Allocation : reserves
  Resource ||--o{ Allocation : supplies
  Resource ||--o{ Bucket : summarizes
  Booking ||--|{ Change : records
  Change ||--o{ Event : emits
  Event ||--o{ Delivery : triggers
```

A principal is a tenant-local actor, identified by issuer and opaque subject or a stable verified guest identity. An authenticated subject can occur independently in different tenants. Linking verifies both identities, locks both profiles and reconciles active commitments before consolidation. Staff principals need no customer profile. Identity resolution and abuse checks must survive guest session renewal.

## Physical ERD and dictionary

Render the [foreign-key diagram](physical.dot) with Graphviz. Reproduce it using `python3 scripts/check_design.py --dot`. The tenant parent applies to every scoped relation and is shown once to avoid overlapping lines.

Every row except tenants adds required tenant_id uuid referencing tenants.id. Every table adds id uuid and created_at timestamptz. Primary key (tenant_id,id), except tenants(id). Every arrow means a many-to-one FK from (tenant_id,column) to the target primary key, unique arrows are one-to-one. U means an additional unique key prefixed by tenant_id. No implicit defaults, nulls only where marked ?, no cascading deletion of authoritative history. UUID generation subject to ADR. Times are instants unless specified. All quantities integer, money excluded. Named keys follow the database conventions. No migration history exists yet.

| Relation | Columns beyond common fields | Candidate keys and integrity |
|---|---|---|
| tenants | state text, revision bigint | Active or suspended, explicit lifecycle under BR12 |
| policies | version bigint, effective_at timestamptz, horizon_days int, notice_min int, hold_min int, cutoff_min int, move_limit int, grace_min int, buffer_min int, missed_min int | U(version), U(effective_at). Immutable values within BR01–BR06 and BR10 ranges |
| principals | issuer text, subject text, state text | U(issuer,subject). No plaintext guest destination as subject |
| customers | principal_id → principals, contact_cipher bytea?, verified_at timestamptz? | U(principal_id). Contact optional following anonymization |
| challenges | destination_digest bytea, purpose text, verifier bytea?, expires_at timestamptz, failures int, consumed_at timestamptz? | BR11, failures 0–5, invalidate verifier after use, expiry or replacement |
| sessions | principal_id → principals, digest bytea, expires_at timestamptz, revoked_at timestamptz? | U(digest). No raw session secret |
| memberships | principal_id → principals, role text | U(principal_id,role). Role from reviewed permission matrix |
| locations | label text, zone text | Valid IANA zone, names need not be unique |
| resources | location_id → locations, label text, schedule_version bigint | Monotonic revision, serialize all calendar edits |
| assignments | membership_id → memberships, resource_id → resources | U(membership_id,resource_id) |
| services | label text, duration_mode text, revision bigint | Fixed or variable, changes create history |
| durations | service_id → services, minutes int | U(service_id,minutes). 5–1440 in multiples of five. Exactly one for fixed |
| requirements | service_id → services, slot text, units int | U(service_id,slot). Positive demand per required role |
| eligible_resources | requirement_id → requirements, resource_id → resources | U(requirement_id,resource_id) |
| calendar_rules | resource_id → resources, version bigint, kind text, weekday int?, local_date date?, start_min int, end_min int, timed_units int, queue_units int, effective_at timestamptz | Weekly day 1–7 xor dated exception. Split overnight at midnight. 0 ≤ start < end ≤ 1440. Nonnegative partition quotas bounded by effective capacity |
| capacities | resource_id → resources, effective_at timestamptz, total int | U(resource_id,effective_at). Aligned instant, total ≥0 |
| outages | resource_id → resources, begins_at timestamptz, ends_at timestamptz?, reason text | Open end until resolved. BR07 precedence |
| bookings | customer_id → customers, duration_id → durations, location_id → locations, policy_id → policies, mode text, state text, starts_at timestamptz?, ends_at timestamptz?, expires_at timestamptz?, revision bigint, moves int | Timed requires aligned range. Queue may lack service interval before start. Only held has active expiry. Moves 0–10 and policy bound |
| booking_resources | booking_id → bookings, eligibility_id → eligible_resources | U(booking_id,eligibility_id). Check service, location and complete requirement set transactionally |
| queue_sessions | location_id → locations, opens_at timestamptz, closes_at timestamptz, last_token bigint, state text | Positive window, nonnegative counter. Open or closed |
| tokens | booking_id → bookings, queue_session_id → queue_sessions, number bigint, called_at timestamptz? | U(booking_id), U(queue_session_id,number). Positive immutable number. State belongs to booking |
| allocations | booking_resource_id → booking_resources, starts_at timestamptz, ends_at timestamptz, units int, partition_kind text, released_at timestamptz? | Positive units and range. Timed or queue. Release marks end of active claim |
| buckets | resource_id → resources, starts_at timestamptz, partition_kind text, schedule_version bigint, quota int, reserved int | U(resource_id,starts_at,partition_kind). 0 ≤ reserved ≤ quota. Check sum against physical capacity |
| changes | booking_id → bookings, revision bigint, actor_id → principals, from_state text?, to_state text, reason text?, snapshot jsonb | U(booking_id,revision). Immutable before/after interval and resource history. Null prior state only at creation |
| operations | actor_id → principals, action text, key_digest bytea, intent_digest bytea, accepted_at timestamptz, outcome_code text, response_cipher bytea?, booking_id → bookings? | U(actor_id,action,key_digest). BR17. Never delete identity protection with response |
| outbox | aggregate_type text, aggregate_id uuid, revision bigint, ordinal int, event_type text, schema_version int, payload jsonb, published_at timestamptz? | U(aggregate_type,aggregate_id,revision,ordinal). Polymorphic correlation validated by writer. No PII snapshot |
| inbox | consumer text, event_id uuid, processed_at timestamptz | U(consumer,event_id). External event identity independent of outbox purge |
| devices | customer_id → customers, endpoint_cipher bytea, endpoint_digest bytea, revoked_at timestamptz? | U(endpoint_digest). Verify ownership on reassignment |
| preferences | customer_id → customers, channel text, category text, enabled boolean | U(customer_id,channel,category). Required notices follow BR14 |
| deliveries | customer_id → customers, event_id uuid, channel text, target_digest bytea, due_at timestamptz, state text, relevance_until timestamptz | U(event_id,channel,target_digest). BR14 state and eligibility |
| attempts | delivery_id → deliveries, ordinal int, result text, receipt_digest bytea? | U(delivery_id,ordinal). 1–5 attempts |
| approvals | actor_id → principals, intent_digest bytea, expires_at timestamptz, operation_id → operations? | U(operation_id) when consumed. BR15 single-use authorization |
| audit_entries | actor_id → principals, action text, object_ref text, correlation_id uuid, reason text?, result text, policy_version bigint?, delta jsonb? | Append only. Redacted field changes and resolution reason, no secrets |

All revisions increase per aggregate. All interval ends exceed starts. Validate equal-priority schedule conflicts, BR02 gap/fold rules and alignment in the authoritative writer. State vocabularies and guards follow the [lifecycle](../requirements/business-rules.md). JSON is confined to immutable evidence or versioned transport. No authorization decision depends on parsing audit history.

## Dependencies and normalization

Each declared candidate key determines the non-key fields in its row. A tenant alone determines neither user nor booking. In bookings, duration determines service through durations, so do not copy service or its current duration into a booking. Treat duration and eligibility definitions used by commitments as immutable, retire via versioned catalog changes. The resource determines its location, while a booking location constrains all selected resources. Never derive identity from display labels. Multivalued assignments, durations, eligibility, attempts and history decompose along parent keys with lossless joins. Keep absence of optional dependents explicit in outer reads.

Review nontrivial dependencies against candidate keys at DDL review. The decomposition targets 3NF and BCNF. Nullable operation references are conditional uniqueness, not candidate keys. Conditional, cross-row and temporal dependencies require the coordinator. Exceptions are bucket summaries, token high-water marks, move counts and historical snapshots. Maintain them with their source transaction, compare to allocations, issued tokens and changes after migration and recovery, rebuild under a write fence with audited reconciliation. Never decrement the token high-water mark after retention. Require measured benefit and exception ADR before production.

## Index and partition plan

Tenant first on every tenant index. Add partial unique customer indexes for state held and separately for queue mode in waiting, called or in service. Guard overlaps under the customer lock across all active timed states. Index booking history by customer_id, created_at DESC, id DESC and assigned work via booking_resources(eligibility_id,booking_id). Include active allocation ranges by booking_resource_id, starts_at, ends_at, open holds by expires_at,id and unpublished outbox by created_at,id. Index referencing columns not already left prefixes before high-volume deletes or joins. Verify selectivity, write cost, sparse bucket plans and keyset scans. No time partitioning until tested with uniqueness and retention. Distribution candidate is tenant_id across colocated tables. See [transaction review](transactions.md).

## Data custody

| Owner and authoritative source | Relations and sensitivity | Lifecycle and access |
|---|---|---|
| Identity and privacy, verified claims | principals, customers, challenges, sessions, devices, preferences. Restricted | BR11 expiry, BR16 inactive review and lawful deletion. Identity writer only, delivery sees eligible target only |
| Tenant administration, authorized edits | tenants, policies, memberships, assignments. Confidential | Preserve referenced versions. Separate platform suspension, tenant grants and governance actions |
| Catalog, approved configuration | locations, resources, services, durations, requirements, eligible_resources, calendar_rules, capacities, outages. Internal | Publish only eligible fields. Preserve commitment dependencies until resolved |
| Reservation coordinator, committed transitions | bookings, booking_resources, allocations, queue_sessions, tokens, changes, operations. Restricted | BR16 history and BR17 response limits. Scoped read by owner or assignment |
| Operations, committed intents | buckets, outbox, inbox, deliveries, attempts. Confidential | Rebuild projections. Minimize payloads. Keep replay evidence past retry horizon subject to privacy approval |
| Security, explicit consent and audit | approvals, audit_entries. Restricted | BR15 approval expiry and BR16 audit periods. Separate audit reader, no ordinary update grants |

All fields inherit row classification unless a reviewed projection reduces disclosure. Apply [retention and restoration rules](../database/data-governance.md) across replicas, exports and backups. Legal basis, durable duplicate evidence lifetime, final owners, schema history and per-column exceptions need review before processing.
