# Software requirements • P01-01

**Draft for owner review.** FR scope comes from the [specification](../../PROJECT_SPECIFICATION.md). Detailed acceptance cases are proposed. Existing authorization, integrity and atomicity constraints apply throughout. See the [matrix](traceability.md) for evidence and the [register](business-rules.md) for unresolved choices.

## Boundary and external interfaces

Web and mobile clients use the authoritative API for search, booking, history and administration. Show validation, denial, conflict and uncertain outcomes distinctly without disclosing another customer's data. On reconnect, refresh authoritative state before presenting success. Live updates can be missed. Neither cached availability nor a notification grants a reservation.

The identity provider authenticates users. The API establishes trusted tenant and actor context, validates roles and attributes, and authorizes each operation. Internal workers process committed events. Provider callbacks require verification and device ownership checks. Identity, policy, delivery and AI integrations remain subject to the [architecture](../../ARCHITECTURE.md) and adoption gates. Detailed contracts and permission assignments belong to P03.

## Functional requirements

| ID | Required behavior and boundary |
|---|---|
| FR01 | Authenticate registered users through OIDC. Verify guest control before granting scoped access. Require fresh proof for linking to an authenticated account. Never infer ownership from matching contact details. |
| FR02 | Support one or many tenants with the same schema and isolation checks. Reject cross-tenant customer, service and allocation references. Validate active membership or guest scope independently of supplied tenant headers. |
| FR03 | Let authorized providers manage assigned services, eligible resources, weekly hours, exceptions and capacity. Detect conflicts with commitments before applying edits. |
| FR04 | For fixed services enforce the specified length. For variable services validate the selected length against allowed values. Offer only complete intervals within effective schedules with enough units on every required resource. |
| FR05 | Return an immediate committed result for eligible timed bookings and queue joins. Distinguish a unique session token from a service start guarantee. State the approved admission promise explicitly. |
| FR06 | Reserve the requested units on one or multiple eligible resources together. A conflict on any interval or resource leaves none of the new allocation committed. |
| FR07 | Allow direct confirmation without a preceding hold. Show hold expiry and support authorized confirmation or release. Queue hold eligibility awaits BR03 and BR10. |
| FR08 | Provide scoped appointment history with outcomes and changes. Permit authorized cancellation and atomic rescheduling only under current state and deadline rules. |
| FR09 | Enforce role, tenant, ownership, resource assignment and action checks server-side. Customers access their own records, providers act within assignment, administrators within granted tenant duties. No implicit support or worker access to all tenants. Deny absent authority. |
| FR10 | Allow scoped agent search, read and booking through allowlisted APIs only. Require explicit confirmation of the exact action, reauthorize at execution, redact private context and enforce approved budgets. Preserve ordinary booking if AI fails. |
| FR11 | Support real in-app, push and email delivery under approved preferences. Deduplicate events, check the latest appointment before reminders and expose failed delivery to operations. Delivery failure cannot undo confirmation. |

## Lifecycle and integrity requirements

The following describes allowed effects for review. State labels are conceptual. Optional paths depend on the cited decisions. Reject unlisted transitions without changing capacity. Replaying a successful command returns its recorded outcome after authorization.

| From | Event and guard | Result |
|---|---|---|
| No reservation | Eligible direct request or hold acquisition | Confirmed or held respectively. Reserve full demand once. |
| Held | Authorized confirmation before database expiry | Confirmed. Convert the same allocation without adding demand. |
| Held | Expiry reached or authorized cancellation wins | Expired or cancelled. Release once. A delayed expiry job cannot extend eligibility. |
| Confirmed | Permitted cancellation under BR04 | Cancelled. Release remaining reservation once and invalidate reminders. |
| Confirmed | Permitted move under BR05 | Confirmed at replacement time. Check net demand across old and new resources, preserve history and invalidate stale reminders. Failure leaves the original intact. |
| Confirmed | Authorized completion or no-show under BR06 | Completed or no-show. Preserve historical usage and reject further booking changes. |
| No token | Eligible join under BR10 | Issue one unique token within the tenant and queue session. Record the admission entitlement atomically. |
| Waiting token | Authorized call, withdrawal or session closure | Proposed called, cancelled or expired path under BR10. Retain entitlement on call and release it once on withdrawal or expiry. |
| Called token | Eligible start or missed call | Proposed in service only with secured capacity, or missed with one release under BR06/BR10. |
| In service | Authorized completion | Proposed completed. Close active usage once. |

Cancelled, expired, completed, missed and no-show outcomes are terminal in this draft. Queue paths beyond issuance and any queue hold transition require owner approval. Token issuance alone must never authorize conflicting use.

- **Capacity.** For each tenant, resource and affected half-open interval [start, end), sum active units including holds and any queue commitments exactly once. Require positive demand and total usage between zero and effective capacity. Adjacent intervals do not overlap. Reconcile counters to allocations. Mixed modes must respect the same physical limit even with separate quotas.
- **Concurrent edits.** Revalidate eligibility, schedule version, exceptions and capacity at commit, including first use of sparse intervals. A reduction below committed usage needs explicit resolution. Interpret local schedules in their location zone and preserve unambiguous instants. Gap, repeated-hour and recurrence choices require BR02 and BR08.
- **Races.** Confirmation, release, cancellation and expiry compete for one valid transition. At or after expiry a hold cannot confirm. Two moves of the same version cannot both win. A partial failure rolls back every affected resource.
- **Replay and failure.** Scope keys by tenant, actor, operation and key. Reject changed intent under the same key. Commit booking state, allocations, idempotency outcome and outbox together from first exposure. Recover a lost response using the same key. Limit transient retries, reconcile uncertain outcomes and never report an unverified success. Deduplicate consumer effects and authorize replay. External delivery may repeat.

## Data and operations

Keep identity, tenant membership, guest proof, schedules, allocations, queue history, command outcomes and event evidence distinguishable. Record actor, tenant, time, action and outcome for sensitive changes. Minimize contact data and restrict audit access. Apply [governance](../database/data-governance.md) to exports, deletion, backups and restored records. Retention periods remain open. Monitor conflicts, denied actions, delivery failures, lag and reconciliation discrepancies without logging credentials or unnecessary personal data.

## Non-functional requirements

All numerical performance figures below are **proposed, unmeasured**. Follow the [performance protocol](../testing/performance-protocol.md). Approve the open measurement choices before evaluating targets.

| ID | Measure and acceptance basis | Outstanding definition |
|---|---|---|
| NFR01 | Zero overbooking, partial commits, duplicate effects or unexplained ledger differences under contention, retries and failure. | Approve mixed admission rules and contention profiles. |
| NFR02 | Proposed 10k read RPS, 1k booking RPS across resources, cached read p95 <100ms and booking p95 <500ms. Report p99 and admitted, successful, rejected and failed rates separately. | Define offered versus completed rates, simultaneous mix, cache hit ratio, hot keys, warmup, duration, latency endpoints, timeout treatment and regression tolerance. |
| NFR03 | Proposed 10M registered users, 100k concurrent active users and 99.99% availability. Report good eligible requests divided by total eligible requests by journey, including failover. | Define activity window, think time, tenant skew, observation window, good response deadline, exclusions and error budget. |
| NFR04 | Zero unauthorized effects or disclosures in the access suite. Verify TLS, encryption at rest, least privilege, rate limits, secret scanning, redaction and privacy lifecycle. | Approve role matrix, threat cases, abuse limits, jurisdictions and retention. |
| NFR05 | Proposed WCAG 2.2 AA and initial compressed web JS <150KB. Test responsive, localized flows and network recovery on web and 2GB RAM Android. Report startup, FPS, memory and task completion. | Specify routes, compression, byte unit, device/OS, network, locale, assistive technology and mobile budgets. |
| NFR06 | Report resource use and cost per successful operation with retries and idle costs included. Track AI tokens separately. Free/open-source first. | Approve cost basis, accounting window, ceilings and spend before expenditure. |
| NFR07 | Track reproducible builds, failing affected checks, incompatible contract changes and requirements without test links. Require reviewed traceability and passing required checks. | Define supported versions, regression limits and review responsibilities. |
| NFR08 | Measure disruption to restored service and data loss relative to last durable commit. Reconcile after restore, failover and bounded replay. | Approve RTO, RPO, retry budgets and drill cadence by failure class. |
| NFR09 | Track invalid references, duplicate identities within defined keys, counter drift and unresolved quality exceptions against reviewed rules. | Standards applicability and quality thresholds remain for separate review. No certification claim. |
