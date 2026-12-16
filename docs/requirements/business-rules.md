# Owner decision register

**All 17 starting policies and the Batch 6A business rule baseline V1.0 are owner-approved on 2026-12-16.** The final section is the controlling baseline; earlier sections are historical decision records. Final P01-01 acceptance and separate gates remain open. Apply the [SRS invariants](srs.md) under every option. The [matrix](traceability.md) maps each decision to requirements and prospective tests.

## Decisions that change the booking promise

| ID | Recommended starting point and rationale | Alternative and tradeoff |
|---|---|---|
| BR10 | Use FIFO within a session and partition available units or service windows between timed and queue demand. Confirm position immediately, reserve service capacity before starting, and defer admission when service cannot fit safely. This makes the promise explainable and limits contention. | A shared pool with bounded service windows improves utilization but requires coordinated admission, overrun handling and starvation tests. Priority classes need audited eligibility. Decide session limits, token reset, withdrawal, missed calls, closure and whether a position guarantees eventual service. |
| BR03 | Start with the proposed five-minute timed hold, measured from authoritative acquisition. Exclude queue holds under the selected starting policy to avoid blocking the line. Display expiry and recheck before conversion. | Service-specific durations or queue holds help slower users but tie up capacity, increase expiry traffic and invite hoarding. Decide limits, renewal and whether policy changes affect existing holds. |
| BR17 | Retain scoped outcomes through the approved client retry window. Reject changed payloads and reconcile unknown results before a new attempt. This bounds storage while protecting ordinary retries. | Longer retention protects offline clients at extra privacy and storage cost. Decide duration, failed-result retention, expired-key behavior and evidence needed to resolve uncertainty. |

Example for BR10 review only — a single provider has a timed appointment at 10:00. At 09:50 a waiting customer needs 20 minutes. Starting immediately would overlap the commitment. A partitioned policy needs a later eligible window. A shared policy must also prevent that overlap. Decide what the customer sees if no window remains. Never silently displace the timed appointment.

## Schedule and lifecycle

| ID | Recommended starting point and rationale | Alternative and tradeoff |
|---|---|---|
| BR01 | Review a rolling 30-day horizon and service-specific minimum notice. Publish the earliest and latest eligible starts to reduce surprises. | Calendar-day limits match local planning but require explicit zone and inclusive boundary rules. Decide if end time must also fit. |
| BR02 | Review five-minute alignment, UTC instants and IANA location zones. Reject nonexistent times and require explicit offset choice for repeated times. Use elapsed duration for capacity. | Finer alignment increases interval work. Automatic shifts simplify input but risk unexpected appointments. Decide display and rounding rules. |
| BR04 | Permit owners and explicitly delegated staff to cancel before a published service cutoff. Audit exceptions to protect both parties. | Staff-only cancellation limits abuse but increases support costs. Decide deadline equality, late cases and notification duties. |
| BR05 | Recheck eligibility on every move and limit attempts per policy to contain contention. Keep the original if replacement fails. | Unlimited moves reduce friction but encourage churn. Decide limits, cutoff and whether service or resource substitutions are allowed. |
| BR06 | Require assigned staff to record completion or no-show after an explicit service-specific grace rule for absence. This reduces false no-shows. | Automatic marking saves effort but needs reliable attendance signals. Decide grace, missed-call handling and correction authority. |
| BR07 | Block new demand during downtime and surface affected commitments for authorized resolution. Require agreement before reassignment. | Automatic substitution speeds recovery but can breach customer expectations or provider access boundaries. |
| BR08 | Prefer explicit dated exceptions over weekly recurrence and reject unresolved equal-priority conflicts. This keeps availability deterministic. | Layered holiday and override priorities are flexible but require more precedence and DST tests. Decide recurrence horizon. |
| BR09 | Flag overlapping appointments for the same verified customer within a tenant and require an explicit permitted exception. | Hard rejection is simpler but can obstruct legitimate parallel services. Decide guest matching without cross-tenant disclosure. |
| BR13 | Reject conflicting reductions until commitments are resolved and revalidate concurrent edits. This prevents capacity debt. | Staged reductions preserve existing bookings but require versioned forecasts and additional reconciliation. |

## Trust, communication and data

| ID | Recommended starting point and rationale | Alternative and tradeoff |
|---|---|---|
| BR11 | Use single-use, expiring contact challenges with scoped sessions, attempt limits and fresh proof plus authenticated account for linking. | Assisted verification improves recovery but adds staff access and fraud risk. Decide channels, proof lifetime, retry limits and recovery. |
| BR12 | Suspend new mutations, retain restricted, audited resolution access and review outstanding obligations before reactivation or deletion. | Full freeze limits exposure but blocks customer remedies. Decide actor exceptions and deletion dependencies with BR16. |
| BR14 | Separate required service notices from optional reminders. Respect preferences and suppress stale jobs. | More channels improve reach but increase disclosure risk and delivery cost. Decide mandatory events, consent, lead times and retry limits. |
| BR15 | Use a short-lived single-use confirmation bound to tenant, actor, action, resources, service and time or queue. Reconfirm changes to prevent unintended writes. | A longer validity window helps accessibility but increases replay exposure. Decide lifetime, allowed actions and budget limits. |
| BR16 | Set purpose-specific retention, restricted audit access and verified export/deletion with backup expiry review. Minimize stored identifiers. | Longer retention aids dispute resolution but increases breach exposure and storage cost. Decide jurisdiction, legal holds, periods and restoration safeguards. |

For each resolution record option, scope, exact limits and boundary behavior, rationale, approver, date, effective version and affected matrix tests. Resolve BR10 with BR03 and BR12 with BR16. Obtain separate approval for any architectural or security policy change. Unresolved decisions block affected acceptance.

## Owner selections — 2026-12-16

Owner approval in project review applies to starting policies only, not final acceptance, implementation or technology adoption. Effective for P01-01 requirements review; release applicability awaits final approval.

| ID | Selected policy | Remaining owner decisions | Acceptance mapping |
|---|---|---|---|
| BR10 | Partitioned capacity or service windows | Partition scope and quotas, window boundaries, borrowing, FIFO/priority, admission limits, service promise, token reset, missed calls, withdrawal, closure, overruns and downtime. | FR05, FR07, NFR01; AT05, AT07, AT12 |
| BR03 | Five-minute timed holds only; no queue holds | Fixed versus configurable TTL, allowed range, concurrent hold limits, renewal, abuse limits and policy changes for existing holds. | FR07, NFR01; AT07, AT12 |
| BR17 | 24-hour retry window with expired-key safeguards | Window origin, exact boundary, failed-result retention, durable reference/tombstone lifetime, offline retry and reconciliation contract, privacy and restore behavior. | NFR01, NFR08; AT12, AT19 |

### Required correctness and proposed refinements

- BR10: enforce physical capacity across both modes, including holds and all required resources. Reserve before service starts; reject or defer unsafe admission/start. Never silently displace confirmed timed bookings. Test simultaneous admission, boundary windows, overruns and concurrent schedule edits. A position-only promise, FIFO and no automatic borrowing are recommended but not yet approved.
- BR03: acquire all required capacity atomically; use authoritative database time; reject confirmation at or after expiry; convert without double counting; release exactly once despite delayed jobs and retries. Test before/at/after expiry and concurrent confirmation/cancellation. No renewal and one active hold per verified actor per tenant are proposed, not approved.
- BR17: scope keys by tenant, actor and operation; bind payload; authorize replay; atomically commit outcome, allocations and outbox; reconcile uncertain results before new intent. Expired retries must not silently create another operation. Define a durable identity or verifiable expiry mechanism that survives cleanup and recovery; deleting the only key record cannot establish safety. Proposed: 24 hours from first accepted request, no automatic extension, explicit reconciliation after expiry. Test lost responses, changed payload, concurrent retries, expiry, cleanup and restore. Exact retention and privacy policy remain open.

P01-01 remains awaiting owner decisions; NFR measurement thresholds are not approved. Preserve all existing adoption and security gates. No implementation authorized.

## Owner selections — scheduling and capacity (2026-12-16)

Owner approved the following starting policies for requirements review only. Exact limits and final acceptance remain pending.

| ID | Selected policy | Remaining limits and decisions | Acceptance mapping |
|---|---|---|---|
| BR01 | Configurable 30-day booking horizon | Minimum notice, allowed horizon range, rolling versus calendar boundary, whether end must fit, configuration authority and existing commitments on change. | FR04; AT04 |
| BR02 | Five-minute alignment, UTC instants, IANA timezones and explicit DST handling | Alignment origin, duration multiples, rounding/rejection, gap/fold behavior, timezone changes and recurrence expansion. | FR04; AT04 |
| BR07 | Block new bookings during downtime and explicitly resolve existing commitments | Emergency authority, affected holds and queue tokens, customer consent, notification, reassignment and reopening conditions. | FR03, FR05, FR08; AT03, AT05, AT08 |
| BR08 | Dated exceptions override recurring schedules; emergency downtime takes precedence | Equal-priority conflicts, overlapping exceptions, recurrence horizon, timezone changes and edit authority. | FR03, FR04; AT03, AT04 |
| BR13 | Reject reductions conflicting with existing commitments and atomically revalidate concurrent changes | Effective time, capacity zero semantics, partition quotas, active holds and queue entitlements, conflict resolution and authorization. | FR03, FR04, FR06, NFR01; AT03, AT04, AT06, AT12 |

### Correctness and proposed refinements

- BR01: enforce notice and horizon consistently at search and commit; proposed 1–90 day configuration range, service-specific notice and entire interval within horizon. Do not invalidate existing commitments silently.
- BR02: preserve unambiguous instants and half-open intervals; proposed five-minute duration multiples, reject nonexistent local times and require explicit offset for repeated times. No silent rounding. Exact alignment origin and DST rules await approval.
- BR07: emergency admission closure is distinct from reducing committed capacity. Block affected new demand, identify impacted bookings, holds and queue commitments, and resolve explicitly with audit and notification. Proposed authorized provider/admin control and customer agreement for reassignment. Never silently delete or move commitments.
- BR08: enforce approved precedence consistently in search and commit; proposed rejection of equal-priority conflicts. Revalidate schedule versions and sparse interval initialization under concurrent edits.
- BR13: enforce capacity across all affected intervals and modes including holds and queue commitments. Reject conflicting reductions; serialize or atomically revalidate edits with allocations. Proposed explicit effective timestamp and preservation of existing holds until expiry or authorized release. Emergency downtime follows BR07, not an unrecorded capacity reduction.

At batch 2, eight of 17 starting policies were selected; see batch 3 below. Detailed limits and NFR acceptance thresholds remain open. No implementation, merge or technology adoption authorized.

## Owner selections — booking lifecycle (2026-12-16)

Owner approved these starting policies for requirements review only. Exact limits and final acceptance remain pending.

| ID | Selected policy | Remaining limits and decisions | Acceptance mapping |
|---|---|---|---|
| BR04 | Configurable cancellation cutoff, default 60 minutes, authorized staff exceptions | Configuration range, cutoff equality, actor permissions, late and in-service cancellation, queue withdrawal, notice obligations and policy version for existing bookings. | FR08, FR11; AT08, AT11, AT12 |
| BR05 | Atomic rescheduling, default three successful moves per booking; preserve original on failure | Configuration range, cutoff, successful move counting, failed-attempt limits, service/provider substitution, booking identity and policy version. | FR06, FR08; AT06, AT08, AT12 |
| BR06 | Configurable ten-minute no-show grace period, automatic flag and authorized staff confirmation | Grace range and boundary, attendance proof, completion authority, late arrivals, correction, queue missed calls and capacity reuse. | FR05, FR08; AT05, AT08, AT12 |
| BR09 | Reject overlapping appointments within the same tenant by default, with audited authorized exceptions | Covered states and holds, verified guest matching, exception authority and reason, queue eligibility, adjacent intervals and policy changes. | FR04, FR08, FR09, NFR01; AT04, AT08, AT09, AT12 |

### Correctness and proposed refinements

- BR04: authorize and validate deadline and current state atomically; release remaining capacity exactly once; retain history and invalidate obsolete reminders. Proposed: allow at exact cutoff, deny after unless authorized exception with recorded reason. Define in-service and queue paths separately. No cancellation charges.
- BR05: atomically validate net demand across old and new intervals/resources; failed replacement leaves original unchanged; concurrent move/cancel/replay cannot create multiple active versions or increment counters twice. Proposed: count committed successful moves only, preserve booking ID and version history, same cutoff as cancellation, separate failed-attempt rate limits. Service/provider substitution rules remain open.
- BR06: elapsed grace alone flags review, never confirms absence or releases capacity. Require authorized staff and valid attendance/state checks; completion and no-show cannot both win; correction must preserve audit and never restore capacity unsafely. Proposed: flag at exactly ten minutes, assigned staff records attendance and completion. Queue missed-call grace and additional checked-in/in-service states are not approved by this selection.
- BR09: enforce tenant-scoped verified customer overlap checks atomically across resources, including concurrent requests and reschedules. Proposed: include active timed holds and confirmed appointments, allow adjacent half-open intervals, require explicit authorized exception with reason. Exceptions never bypass physical capacity or tenant isolation. No cross-tenant identity lookup; queue tokens without assigned intervals need separate eligibility rules.

At batch 3, twelve of 17 starting policies were selected; see batch 4 below. Detailed limits, NFR thresholds and final P01-01 acceptance remain pending. All adoption and security gates remain active. No implementation or merge authorized.

## Owner selections — identity, tenancy and privacy (2026-12-16)

Owner approved starting policies for requirements review only. Exact limits, legal applicability and final acceptance remain pending.

| ID | Selected policy | Remaining limits and decisions |
|---|---|---|
| BR11 | Single-use expiring email or mobile OTP, scoped guest sessions, abuse protection and fresh identity proof for account linking | Channel selection and fallback, challenge lifetime, attempt/resend limits, session scope and expiry, recovery, linking conflicts, provider outage and messaging budget. |
| BR12 | Block new business activity during tenant suspension; preserve restricted audited resolution access; separately authorize reactivation and deletion | Suspension reasons and authority, security lockdown exceptions, exact actor-operation matrix, effective boundary, existing holds/tokens, worker behavior, reactivation reconciliation and deletion prerequisites. |
| BR16 | Purpose-specific retention, data minimization, authorized export and deletion, controlled anonymization, backup expiry and restoration safeguards | Applicable jurisdictions and legal obligations, data inventory and owners, retention periods and triggers, export/deletion deadlines, legal holds, anonymization criteria, downstream copies, backup rotation and durable idempotency evidence. |

### Correctness and proposed refinements

- BR11: bind challenge to tenant, destination and purpose; use secure randomness and keyed digest, never log OTP; atomically consume once and enforce expiry/attempt limits. Prevent enumeration and destination flooding using layered controls. Scope guest access to verified authorized operations; contact possession is not legal identity. Linking requires authenticated account plus fresh proof and conflict checks, never automatic contact-only merge. Proposed six digits, five-minute expiry, five attempts, 60-second resend cooldown, three requests per five minutes per destination plus layered limits, 30-minute guest session; all exact limits pending. Email-first where practical; provider and spend approval separate.
- BR12: enforce tenant state at authorization and mutation commit with a defined ordering against suspension; stale tokens, caches, connections, AI and jobs must not bypass restrictions. Preserve existing commitments and safe cleanup; resolution permissions must be narrowly scoped and audited. Security incident lockdown may require stricter access. Reactivation requires authorization and reconciliation; deletion is separate and subject to BR16. Proposed no automatic deletion and suspension until explicit reactivation. Exact permission matrix and authority pending.
- BR16: minimize collection, encrypt sensitive data, mask PII in telemetry, enforce tenant-scoped export/correction/deletion, preserve applicable legal holds, verify deletion across live stores and downstream copies, and prevent restored backups from re-exposing deleted PII before reopening access. Anonymization must resist reidentification; pseudonymization alone is not anonymization. Retain only necessary deletion evidence and reconcile BR17 expired-key safeguards with privacy. Proposed retention for review: notification/application logs 30 days, traces 7 days, detailed metrics 30 days, aggregate metrics 12 months, security audit 12 months, booking history 24 months after terminal state, inactive PII review after 12 months, no persistent raw AI content by default, AI tool audit metadata 90 days, backups 30 days; full idempotency response 24 hours subject to BR17 and privacy review. These are not legally validated or approved periods. Determine applicability of India's DPDP framework, GDPR where applicable, and other jurisdiction-specific duties before deployment; no compliance claim.

### Acceptance extensions

Extend existing matrix scenarios mapped to BR11, BR12 and BR16: concurrent OTP consumption, expired challenge, abuse limits, unauthorized linking and guest access; suspension racing booking commit, stale credentials, prohibited jobs, unauthorized reactivation; tenant-scoped export/deletion, retention eligibility, legal holds, downstream cleanup, restore safeguards and expired-key reconciliation. Verify exact requirement/test IDs against the traceability matrix during final P01-01 review; no tests executed here.

At batch 4, fifteen of 17 starting policies were selected; see batch 5 below. Detailed limits, privacy obligations, NFR thresholds and final P01-01 acceptance remain pending. All adoption and security gates remain active. No implementation or merge authorized.

## Owner selections — notifications and AI (2026-12-16)

Owner approved starting policies for requirements review only. Exact limits and final acceptance remain pending.

| ID | Selected policy | Remaining limits and decisions | Acceptance mapping |
|---|---|---|---|
| BR14 | Asynchronous event-based notification delivery; required service and security notices, optional reminders, consent-aware channel preferences, stale notification suppression, deduplication and bounded retries; booking independent of delivery | Mandatory event classification, channel eligibility and consent, reminder timing, queue alert threshold, retry intervals and deadlines, uncertain delivery reconciliation, fallback authority, delivery retention and spending ceilings. | FR11; AT11, AT12, AT17, AT19 |
| BR15 | Authorized reads without additional confirmation; explicit short-lived single-use action-bound confirmation for AI-initiated business mutations; server-side reauthorization and revalidation, replay protection, restricted tools, bounded budgets and independent AI failure handling | Exact allowed actions, confirmation lifetime and boundary, actor/session binding, tool/step/token limits and accounting, deadlines, user/tenant budgets, model escalation, privacy and audit retention. | FR10; AT10, AT12, AT17, AT19 |

### Correctness and proposed refinements

- BR14: commit authoritative booking and outbox atomically; delivery failure must not reverse booking. Deduplicate internal processing, recover durable pending work, revalidate current booking version, relevance and channel eligibility before dispatch/retry; suppress obsolete reminders. Bound retries and stop permanent failures; distinguish provider acceptance from actual delivery, reconcile uncertain outcomes where supported, and do not promise exactly-once external delivery. Validate provider callbacks and minimize message PII. Proposed: reminders 24 hours and one hour before, queue alert three positions remaining (not a wait-time guarantee), five total delivery attempts for retryable failures, exponential backoff with jitter, explicit SMS fallback, 30-day delivery logs subject to BR16. Required notices do not override applicable consent or channel restrictions. Exact deadlines, fallback and costs pending; technology/provider adoption and spend approval separate.
- BR15: enforce authorization outside the model; treat retrieved content as untrusted; allowlist tools, validate arguments and prohibit direct database/secret access. Bind confirmation to tenant, actor/session, exact action and payload, booking/version where applicable, resources/time/queue/hold and operation identity. Material changes require fresh approval; expired approval cannot authorize a new mutation. Consume approval atomically with execution or a durable operation claim; replay may reconcile the original outcome but never create a new effect. Reauthorize and revalidate capacity/state at commit. Distinguish committed, failed and unknown outcomes; reconcile unknown via BR17. Confirmation alone does not reserve capacity. Report authoritative API results only. Enforce bounded deadlines and budgets outside the model; AI outage or kill switch must not disable normal booking. Proposed: two-minute confirmation, five tool calls and five agent steps per interaction, 4096 context and 512 output tokens (accounting and feasibility pending), ten requests/minute/user plus tenant limits, no persistent raw AI content by default subject to BR16. Exact action allowlist, budgets, model/provider adoption and security policy approval remain open.

### Acceptance extensions

Test duplicate events, obsolete reminders, provider outage, invalid destinations, consent restrictions, uncertain delivery and worker recovery. Test prompt injection, unauthorized and cross-tenant tools, missing/expired/changed confirmations, concurrent replay, lost committed response, budget exhaustion and AI outage. Verify exact matrix mappings during final P01-01 review; no tests executed here.

All 17 starting policies are selected. Detailed limits, privacy obligations, NFR measurement thresholds, consolidated SRS/traceability consistency and final P01-01 acceptance remain pending. All unresolved technology adoption and security gates remain active. No implementation or merge authorized.

## Business rule baseline V1.0 — Batch 6A owner approval (2026-12-16)

Owner approved all eight groups, no exclusions or corrections, for requirements planning. This section supersedes conflicting historical recommendations. No implementation, merge, spending, legal compliance, security design or technology adoption approval. SRS and RTM synchronization follows in Batch 6C.

| ID | Approved detailed baseline |
|---|---|
| BR01 | Rolling elapsed 30-day horizon, configurable 1–90 days; minimum notice default zero, range 0–10080 minutes; start at or after notice boundary and entire interval within horizon. Revalidate at search and commit, including hold conversion; disclose eligibility may change. |
| BR02 | Five-minute alignment and duration multiples; fixed service length or service-defined allowed variable lengths, initial supported duration 5 minutes–24 hours. UTC instants, IANA location zone, reject nonexistent DST times, explicit offset for repeated times, no silent rounding, half-open intervals. |
| BR03 | Timed holds only, default five minutes, configurable 2–10 minutes; one active hold per verified actor per tenant, no renewal, five requests/minute/actor plus layered abuse controls. Authoritative acquisition time; reject conversion at or after expiry, release once, convert without double counting. Configuration changes do not silently shorten existing holds or invalidate confirmed bookings. |
| BR04 | Cancellation default cutoff 60 minutes, range 0–10080 minutes; equality permitted, late cancellation only authorized staff with audited reason. No charges. Customer cancellation stops after check-in; staff may resolve before service; ordinary cancellation prohibited after service starts. |
| BR05 | Atomic reschedule, default three successful moves, range 0–10, same cutoff as cancellation; failed or replayed move does not increment count, failure preserves original, preserve booking ID/version history. No service substitution initially; eligible provider replacement requires customer approval. Ordinary rescheduling stops after check-in. |
| BR06 | No-show grace default ten minutes, range 0–60; flag at or after deadline, authorized assigned staff confirms absence or completion. Checked-in and in-service lifecycle states included; interrupted service requires audited resolution. Correction audited, no automatic capacity restoration; release only when safe. |
| BR07 | Assigned provider or authorized tenant administrator can declare emergency downtime; block new demand, preserve and flag confirmed bookings, deny affected hold conversion and authorize release, stop affected queue calls/starts and resolve tokens. No automatic reassignment; customer consent required. Reopen only with authorization and reconciliation. |
| BR08 | Emergency downtime overrides dated exceptions, which override weekly recurrence. Reject equal-priority conflicts. Expand recurrence within configured horizon; timezone edits preserve committed instants. Revalidate schedule version at commit. Planned conflicting edits rejected until resolution. |
| BR09 | Reject same-tenant verified customer overlap across active timed holds and confirmed/active appointments; adjacent intervals allowed. Authorized staff exception with reason/audit; never bypass physical capacity or tenant isolation. No cross-tenant identity lookup. Recheck overlap before queue service. |
| BR10 | FIFO within session, no priority or automatic borrowing initially; explicit capacity partitions or service windows, no queue holds. One active queue token per verified customer per tenant. Unique increasing token per session, no reuse. Admission bounded by remaining eligible windows, duration and all required resources, not universal queue length. Planning buffer default five minutes, range 0–30; missed-call grace default five minutes, range 1–15. Withdrawal before service, no automatic requeue. Confirm admission, not guaranteed start or eventual service. |
| BR11 | Email/mobile six-digit single-use OTP, five-minute validity, maximum five failed attempts/challenge, 60-second resend cooldown, three requests per rolling five minutes/destination; resend invalidates previous challenge. Layered destination/IP/actor/tenant/system abuse controls, no guessing-limit bypass via resend. Guest session absolute 30 minutes, fresh verification for renewal. Linking requires authenticated account and fresh proof, no contact-only merge or guest admin access. |
| BR12 | Explicit authorized suspension; no automatic reactivation/deletion. Deny new bookings/holds/tokens, ordinary moves, resource creation/expansion and AI mutations. Restricted authorized own-history access, cancellation/completion for resolution, system expiry/reconciliation, eligible required notices; export/deletion separately authorized. Security lockdown may restrict further. Reactivation separately authorized after reconciliation; deletion subject to BR16. |
| BR13 | Positive integer demand, configured capacity minimum zero (no new allocation), explicit aligned effective timestamp. Reject reduction below commitments including holds and applicable queue entitlements; atomically revalidate multi-resource edits and partition quotas. Emergency closure separate under BR07; no overbooking override. Maximum supported complexity remains design/benchmark gate. |
| BR14 | Async event-based required service/security notices and optional reminders. Support in-app, mobile/web push and email; SMS/WhatsApp optional. Reminders 24h and 1h before; queue alert three positions remaining. Five total attempts, retry delays 30s/2m/10m/30m with up to ±20% jitter; stop permanent failures. Suppress obsolete reminders by appointment start or earlier, queue alerts on relevant state change. Ordinary non-time-sensitive automated retry lifetime maximum 24h; shorter relevance deadlines for time-sensitive notices. SMS fallback disabled unless explicitly enabled. Consent/channel eligibility enforced, delivery logs 30 days subject to BR16. Distinguish queued, attempted, provider-accepted, verifiably delivered, failed and suppressed; no exactly-once external guarantee. |
| BR15 | Authorized reads without extra confirmation. Explicit single-use action-bound approval for create timed booking, acquire/release hold, cancel, reschedule, join/withdraw queue. Two-minute validity, reject at or after expiry, fresh approval for renewal/material change. Five tool calls and five steps per interaction; initial context 4096 and output 512 tokens, model accounting/feasibility gate; 30-second interaction deadline excluding user confirmation wait; ten requests/minute/user plus mandatory configurable tenant spending ceiling. Account for repeated calls, schemas/results, billable reasoning and retries. Original operation identity only for mutation retry. No direct DB or admin tools initially; independent kill switch. |
| BR16 | Purpose-specific minimization, authorized export/correction/deletion, controlled anonymization and restore safeguards. Retention targets below are conditional on legal/privacy review. Acknowledge verified privacy requests within 72h, complete eligible requests within 30 days subject to applicable deadlines, verification and lawful exceptions. |
| BR17 | 24h from first accepted request, no extension; tenant/actor/operation/key scope and payload binding. Authorized same-intent replay returns original outcome; changed intent rejected. Concurrent identical requests at most one effect; transient precommit failure safe retry same identity; retain definitive business rejection within window. At or after 24h reject new execution, allow authorized reconciliation; unknown outcome reconciled before new intent. Durable identity or verifiable expiry must survive cleanup/restore; storage mechanism and privacy-reviewed evidence lifetime remain gates. |

### Lifecycle, conflict resolution and universal guards

- Timed lifecycle: no booking to held or confirmed; held to confirmed before expiry, expired or cancelled; confirmed to cancelled, checked in or staff-confirmed no-show; checked in to in service or authorized pre-service resolution; in service to completed or audited interruption resolution. Reschedule updates confirmed version atomically. Terminal corrections preserve audit and never restore capacity unsafely.
- Queue lifecycle: waiting to called/cancelled/expired; called to in service only with secured capacity, missed/cancelled/expired as eligible; in service to completed or explicit resolution. Closure expires unserved tokens; active service explicitly resolved. Admission entitlement and active allocation conversion atomic, counted once. Reject/defer unsafe admission/start; account for fragmented windows, active services, resource combinations and overruns; never silently displace timed commitments.
- Hold validity does not override downtime, current notice/horizon or capacity. Cancellation/move/expiry races allow one valid version transition. Attendance flags do not release capacity. Emergency admission closure is distinct from reducing committed capacity. Enforce partition quotas and physical limits together.
- Fresh authorization required for reconciliation after guest expiry. Suspended tenants retain narrowly scoped resolution notices/cleanup. Reauthorize AI actions at commit; valid AI approval cannot override expired hold. Revalidate notification version/relevance before dispatch/retry. Privacy deletion must preserve safe duplicate prevention; apply deletion safeguards before restored access.
- Guard hierarchy: identity/tenant isolation, authorization/tenant state, resource safety, business eligibility, intent/state validity, atomic business effect, asynchronous processing. This is not database lock order. Authorized replay recovers original outcome without re-executing current business rules. Commit booking, allocations, outcome and outbox atomically. No override bypasses isolation, physical capacity or integrity.

### Retention targets (BR16; legal applicability remains open)

| Category | Target |
|---|---|
| OTP secret material | Remove promptly after consumption/expiry |
| Guest session | 30-minute validity |
| Full idempotency response | 24 hours subject to BR17 |
| Application and notification delivery logs | 30 days |
| Distributed traces | 7 days |
| Detailed metrics | 30 days |
| Aggregated metrics | 12 months |
| Security audit | 12 months |
| Booking history | 24 months after terminal outcome |
| Inactive customer PII | Review after 12 months |
| Raw AI conversation | No persistent storage by default |
| AI tool audit metadata | 90 days |
| Database backups | Rolling 30 days |
| Durable duplicate-prevention evidence | Separate privacy-reviewed policy |

Apply safeguards to downstream copies, caches, search projections, notification and AI data, backups and legal holds. No compliance claim.

### Configuration governance

Authorized tenant administrator: horizon/notice, cancellation/move limits, hold duration within platform bounds, capacity partitions. Assigned provider or administrator: schedules and emergency downtime. Platform security administrator: OTP security bounds. Platform administrator: AI security/budget ceilings and tenant suspension/reactivation. Authorized data-governance administrator: retention. Permanent deletion separately authorized. Exact RBAC/ABAC matrix remains P02/P03 gate. Record actor, reason, old/new value, effective time and policy version. Existing booking cancellation, reschedule and no-show terms retain accepted confirmation policy version; new bookings use latest effective policy. Current security, authorization and resource safety always apply.

### Acceptance extensions (all unrun)

| Scenario | Extension |
|---|---|
| AT01 | OTP boundaries, resend, linking, guest expiry |
| AT02 | Suspension races and stale authorization |
| AT03 | Downtime, precedence, concurrent capacity changes |
| AT04 | Horizon, notice, duration, DST, interval boundaries |
| AT05 | Admission, FIFO, missed calls, closure, overruns |
| AT06 | Atomic multi-resource and net demand |
| AT07 | Hold acquisition, expiry, release and confirmation races |
| AT08 | Cancellation, move, attendance and overlap |
| AT09 | Configuration authority and audited exceptions |
| AT10 | AI confirmation, injection, expiry, replay, budgets |
| AT11 | Notification retries, consent, deduplication, stale suppression |
| AT12 | Mixed concurrency, idempotency, ledger invariants |
| AT15 | Privacy, export, deletion, retention |
| AT17 | Notification and AI cost accounting |
| AT19 | Restore, deletion safeguards, operation reconciliation |

AT13/14/16/18/20 remain applicable. Batch 6B defines NFR measurement, availability, RTO/RPO and cost ceilings; Batch 6C synchronizes SRS/RTM/BRD/risk register; Batch 6D validates documentation and seeks final acceptance. Legal applicability, full security design, lock order/isolation, expired-key mechanism, maximum capacity/complexity, technology compatibility, spending approval and P01-02 standards applicability remain separate gates. Exact event-specific delivery deadlines and security/model budget details not established by this baseline remain subject to those gates. No application tests or benchmarks executed.
