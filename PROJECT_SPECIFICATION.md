# Project specification — proposed baseline v1.2.1
## Purpose and scope
A reusable slot booking platform demonstrating production-oriented engineering with low business complexity. All P0/P1/P2 engineering capabilities are in scope for the first complete release, delivered incrementally. No payments, accounting, complex pricing or recommendation engine. No medical records required.
## Confirmed functional requirements
| ID | Requirement | Acceptance |
|---|---|---|
| FR01 | Secure login and registered/guest customers | Verified identity and scoped sessions; guest linking requires verification |
| FR02 | Single and multi-tenancy | Same schema; no cross-tenant access or bookings |
| FR03 | Resources, services, schedules and exceptions | Authorized provider can configure and view them |
| FR04 | Fixed and variable duration; configurable capacity | Availability respects duration, capacity and schedules |
| FR05 | Timed and queue/token bookings | Both modes support instant confirmation |
| FR06 | Single and multiple resource allocation | All required resources allocated atomically or none |
| FR07 | Direct booking and temporary holds | Expiry, confirmation and cancellation preserve capacity |
| FR08 | Appointment history, cancel and reschedule | Authorized operations; reschedule atomic |
| FR09 | RBAC and ABAC | Tenant/resource ownership enforced server-side |
| FR10 | Controlled AI search/read/book | Same authorization as normal APIs; confirmation before mutation |
| FR11 | Notifications | Real in-app, push and email; SMS/WhatsApp optional |
## Nonfunctional targets (not measured)
10M registered users; 100k concurrent active users; 10k read RPS; 1k booking RPS across resources; cached read p95 <100ms; booking p95 <500ms; zero overbooking; 99.99% availability target; initial compressed web JS <150KB; test on 2GB RAM Android. Define workload, SLI, measurement boundaries and actual test environment before accepting performance results. Hardware inventory and infrastructure sizing are deferred; spending approval is required only when expenditure is proposed. No claim of scale without reproducible evidence.
Security: OIDC, least privilege, tenant isolation, TLS, encryption at rest, audit, privacy and threat modeling. Accessibility target WCAG 2.2 AA; responsive web/mobile, localization, timezone handling and network recovery. Reliability: bounded retries, idempotency, outbox/inbox, failover, backups, recovery drills and graceful degradation. Cost: free/open-source first, measured resource use and no unnecessary subscriptions. Every stage must show real working functionality or engineering evidence.
## Proposed defaults requiring ADR approval
5-minute aligned time buckets, 30-day horizon, 5-minute holds, FIFO queue, UTC instants plus IANA timezone, UUIDv7, tenant sharding, Read Committed with explicit locks. Queue/timed resource sharing and queue hold policy unresolved. Confirm business rules, API contracts, retention, RTO/RPO, legal obligations and applicable business policies before affected implementation. Hardware assessment and infrastructure sizing are deferred.
## Traceability
FR01→P06; FR02/09→P07; FR03→P08; FR04→P09; FR05/06/07→P10/P12/P13; FR08→P11; FR10→P19; FR11→P15. Each task must link requirement IDs to implementation, tests and evidence. NFR verification is continuous, consolidated in P21–P25.

## Requirement decision status
Confirmed scope remains FR01–FR11 and P0/P1/P2 for the first complete release. Proposed defaults are not approved business rules. Resolve affected rules in docs/requirements/business-rules.md and map requirements to acceptance evidence in docs/requirements/traceability.md. NFR targets are hypotheses until measured. Define SLI denominators, workload distribution, latency boundary, device/network conditions and regression tolerances before the relevant test. Security and capacity invariants are release gates, not negotiable performance targets.

NFR09: database standards alignment and data quality. Apply the database engineering guidelines and evidence matrix under docs/database/ before approving P03 design; verify relevant controls continuously. No formal ISO conformity claim without applicable normative requirements, scope and independent evidence. Hardware sizing remains deferred.
