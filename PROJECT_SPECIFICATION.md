# Project specification — requirements baseline
## Purpose and scope
A reusable slot booking platform demonstrating production-oriented engineering with low business complexity. All P0/P1/P2 engineering capabilities are in scope for the first complete release, delivered incrementally. No payments, accounting, complex pricing or recommendation engine. No medical records required.
## Confirmed functional requirements
| ID | Requirement | Acceptance |
|---|---|---|
| FR01 | Secure login and registered/guest customers | Verified identity and scoped sessions; guest linking requires verification |
| FR02 | Single and multi-tenancy | Same schema; no cross-tenant access or bookings |
| FR03 | Resources, services, schedules and exceptions | Authorized provider can configure and view them |
| FR04 | Fixed and variable duration; configurable capacity | Availability respects duration, capacity and schedules |
| FR05 | Timed and queue/token bookings | Confirm timed bookings or queue admission immediately. No guaranteed queue service |
| FR06 | Single and multiple resource allocation | All required resources allocated atomically or none |
| FR07 | Direct booking and temporary holds | Expiry, confirmation and cancellation preserve capacity |
| FR08 | Appointment history, cancel and reschedule | Authorized operations; reschedule atomic |
| FR09 | RBAC and ABAC | Tenant/resource ownership enforced server-side |
| FR10 | Controlled AI reads and BR15 actions | Same authorization as normal APIs; confirmation before mutation |
| FR11 | Notifications | Real in-app, push and email; SMS/WhatsApp optional |
## Approved requirements and pending gates

Use the [BRD](docs/requirements/brd.md), [SRS](docs/requirements/srs.md), [V1.0 business rules](docs/requirements/business-rules.md) and [Batch 6B targets](docs/requirements/nfr.md) together. The [traceability matrix](docs/requirements/traceability.md) links requirements to phases and evidence. All performance targets are unmeasured. Start continuous verification with applicable features and consolidate in P21–P25.

Security, integrity and tenant isolation are mandatory. UUIDv7, tenant sharding and Read Committed with explicit locks remain proposals requiring design and compatibility review. Apply [database standards](docs/database/database-standards.md) before P03 approval. Legal review, technology adoption, spending and runtime feasibility remain separate gates. No conformity claim or hardware sizing prerequisite.
