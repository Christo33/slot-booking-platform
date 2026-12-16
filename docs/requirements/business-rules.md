# Owner decision register

**All 17 decisions are open.** The first option in each row is a recommendation for discussion. No defaults are approved. Apply the [SRS invariants](srs.md) under every option. The [matrix](traceability.md) maps each decision to requirements and prospective tests.

## Decisions that change the booking promise

| ID | Recommended starting point and rationale | Alternative and tradeoff |
|---|---|---|
| BR10 | Use FIFO within a session and partition available units or service windows between timed and queue demand. Confirm position immediately, reserve service capacity before starting, and defer admission when service cannot fit safely. This makes the promise explainable and limits contention. | A shared pool with bounded service windows improves utilization but requires coordinated admission, overrun handling and starvation tests. Priority classes need audited eligibility. Decide session limits, token reset, withdrawal, missed calls, closure and whether a position guarantees eventual service. |
| BR03 | Start with the proposed five-minute timed hold, measured from authoritative acquisition. Exclude queue holds pending BR10 to avoid blocking the line. Display expiry and recheck before conversion. | Service-specific durations or queue holds help slower users but tie up capacity, increase expiry traffic and invite hoarding. Decide limits, renewal and whether policy changes affect existing holds. |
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
