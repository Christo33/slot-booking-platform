# Software requirements • P01-01

Apply the [approved rules](business-rules.md) and [NFR01–NFR09 targets](nfr.md) as part of this specification. The [matrix](traceability.md) defines future acceptance evidence.

## Boundary and external interfaces

Web and mobile clients use the authoritative API for search, booking, history and administration. Show validation, denial, conflict and uncertain outcomes distinctly without disclosing another customer's data. On reconnect, refresh authoritative state before presenting success. Live updates can be missed. Neither cached availability nor a notification grants a reservation.

The identity provider authenticates users. The API establishes trusted tenant and actor context, validates roles and attributes, and authorizes each operation. Internal workers process committed events. Provider callbacks require verification and device ownership checks. Identity, policy, delivery and AI integrations remain subject to the [architecture](../../ARCHITECTURE.md) and adoption gates. Detailed contracts and permission assignments belong to P03.

## Functional requirements

| ID | Required behavior and boundary |
|---|---|
| FR01 | Authenticate registered users through OIDC. Verify guest control before granting scoped access. Require fresh proof for linking to an authenticated account. Never infer ownership from matching contact details. |
| FR02 | Support one or many tenants with the same schema and isolation checks. Reject cross-tenant customer, service and allocation references. Validate active membership or guest scope independently of supplied tenant headers. |
| FR03 | Let authorized providers manage assigned services, eligible resources, weekly hours and exceptions. Restrict capacity partitions to authorized tenant administrators. Detect conflicts with commitments before applying edits. |
| FR04 | For fixed services enforce the specified length. For variable services validate the selected length against allowed values. Offer only complete intervals within effective schedules with enough units on every required resource. |
| FR05 | Return an immediate committed result for eligible timed bookings and queue joins. Distinguish a unique session token from a service start guarantee. State the approved admission promise explicitly. |
| FR06 | Reserve the requested units on one or multiple eligible resources together. Apply net demand on moves. A conflict on any interval or resource leaves none of the new allocation committed. |
| FR07 | Allow direct confirmation without a preceding hold. Show hold expiry and support authorized confirmation or release. Only timed reservations may be held under BR03. |
| FR08 | Provide scoped appointment history with outcomes and changes. Permit authorized cancellation and atomic rescheduling only under current state and accepted policy deadlines. |
| FR09 | Enforce role, tenant, ownership, resource assignment and action checks server-side. Customers access their own records, providers act within assignment, administrators within granted tenant duties. No implicit support or worker access to all tenants. Deny absent authority. |
| FR10 | Allow scoped agent search, read and the BR15 action list through allowlisted APIs only. Require explicit confirmation of each mutation, reauthorize at execution, redact private context and enforce approved budgets. Preserve ordinary booking if AI fails. |
| FR11 | Support real in-app, push and email delivery under approved preferences. Deduplicate events, check the latest appointment before reminders and expose failed delivery to operations. Delivery failure cannot undo confirmation. |

## Lifecycle and integrity requirements

The [V1.0 lifecycle and configuration rules](business-rules.md) govern all state changes. Deny unlisted transitions. Bind edits to authorized roles and audit actor, reason, prior and new values, effective time and version. Retain the accepted cancellation, move and no-show terms for existing bookings. Always enforce current security, tenant state and physical safety.

- **Timed.** Create held or confirmed. Convert an eligible hold once without additional demand, or release once on cancellation or expiry. Confirmed bookings can move atomically, cancel, check in or reach staff-confirmed no-show. A grace flag alone has no release effect. Checked-in bookings proceed to service or authorized pre-service resolution. Complete service or audit interruption resolution. Corrections never silently restore capacity.
- **Queue.** Issue a unique increasing session token under BR10. Waiting advances to called, cancelled or expired. Called advances to service with secured capacity, missed, cancelled or expired. Close unserved tokens at session closure and explicitly resolve active service. Convert entitlement to usage once and enforce quotas plus physical limits. No borrowing, priority, automatic requeue or queue holds.
- **Changes.** Apply emergency closure before dated exceptions and weekly recurrence. Protect existing commitments. Check half-open intervals, customer overlap, all resource quantities and schedule versions atomically. Respect BR01 and BR02 at search and commit. Resolve ambiguous local times by explicit offset and reject gaps.

- **Capacity.** For each tenant, resource and affected half-open interval [start, end), sum active units including holds and any queue commitments exactly once. Require positive demand and total usage between zero and effective capacity. Adjacent intervals do not overlap. Reconcile counters to allocations. Mixed modes must respect the same physical limit even with separate quotas.
- **Concurrent edits.** Revalidate eligibility, schedule version, exceptions and capacity at commit, including first use of sparse intervals. A reduction below committed usage needs explicit resolution. Interpret local schedules in their location zone and preserve unambiguous instants. Apply BR02 and BR08 on recurrence changes.
- **Races.** Confirmation, release, cancellation and expiry compete for one valid transition. At or after expiry a hold cannot confirm. Two moves of the same version cannot both win. A partial failure rolls back every affected resource. Check suspension at commit and restrict resolution under BR12.
- **Replay and failure.** Scope keys by tenant, actor, operation and key. Reject changed intent under the same key. Commit booking state, allocations, idempotency outcome and outbox together from first exposure. Recover a lost response under BR17. At or after 24h reject execution and require authorized reconciliation. Limit transient retries, reconcile uncertain outcomes and never report an unverified success. Deduplicate consumer effects and authorize replay. External delivery may repeat.

## Data and operations

Keep identity, tenant membership, guest proof, schedules, allocations, queue history, command outcomes and event evidence distinguishable. Record actor, tenant, time, action and outcome for sensitive changes. Minimize contact data and restrict audit access. Apply [governance](../database/data-governance.md) to exports, deletion, backups and restored records. Apply conditional BR16 targets subject to legal and privacy review. Monitor conflicts, denied actions, delivery failures, lag and reconciliation discrepancies without logging credentials or unnecessary personal data.
