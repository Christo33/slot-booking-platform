# Requirements traceability matrix • P01-01

[BRD outcomes](brd.md) → [SRS definitions](srs.md) → [owner decisions](business-rules.md) → proposed tests below. All tests are **unrun**. Each row inherits the approval status in its source code. Detailed acceptance and the matrix await owner review.

- **F** — [project specification](../../PROJECT_SPECIFICATION.md), confirmed functional scope only.
- **G** — existing integrity or security gate from the [architecture](../../ARCHITECTURE.md) and [security policy](../../SECURITY.md). No runtime validation.
- **T** — proposed quality objectives from the specification and [test strategy](../../TESTING_STRATEGY.md). Numeric targets remain unmeasured.
- **D** — database quality requirement in the specification. Applicability and criteria pending.

| ID | Source | Phase | Open decisions | Acceptance criterion | Proposed automated scenario | Required evidence |
|---|---|---|---|---|---|---|
| FR01 | F | P06 | BR11 | Only verified principals access or link owned records | AT01 replay guest proof, swap account and expire OIDC session | Redacted session and denial traces |
| FR02 | F | P07 | BR12 | Both tenant modes isolate all operations | AT02 switch tenants on pooled connections and attempt suspended writes | API and database denial report |
| FR03 | F | P08 | BR07 BR08 BR13 | Assigned provider edits valid schedules without displacing commitments | AT03 race leave, holiday override and reduction with reservation | Schedule versions and conflict log |
| FR04 | F | P09 | BR01 BR02 BR08 BR13 | Every offered interval fits duration, schedule and capacity | AT04 vary fixed/variable lengths at notice, horizon, DST gap/fold and adjacent boundaries | Expected versus returned intervals |
| FR05 | F | P10/P13 | BR10 BR06 | Immediate timed confirmation or unique token consistent with admission policy | AT05 race joins with timed demand, calls, missed calls and closure | Token order, outcomes and usage timeline |
| FR06 | F | P10/P12 | BR13 | All required units commit together | AT06 conflict on final resource and reverse request order | Before/after allocations and rollback traces |
| FR07 | F | P10/P12/P13 | BR03 BR10 | Direct and held paths consume once and expired holds cannot confirm | AT07 race confirm, cancel and delayed expiry before, at and after deadline including queue eligibility | Transition history and reconciled counts |
| FR08 | F | P11 | BR04 BR05 BR06 BR09 | Authorized history reflects only valid transitions and failed moves preserve original | AT08 race moves with cancellation, overlap, cutoff and no-show boundaries | Version history and capacity deltas |
| FR09 | F | P03/P07 | BR12 BR16 | Only permitted role and resource combinations succeed | AT09 vary role, assignment, ownership and tenant header | Permission matrix with positive and negative results |
| FR10 | F | P19 | BR15 | Only exact confirmed actions execute within scope and budget | AT10 inject instructions, alter time, expire and replay confirmation | Redacted tool audit and token use |
| FR11 | F | P14/P15 | BR14 | Eligible current notices reach real channels and obsolete reminders are suppressed | AT11 replay events after preference change, cancellation and move | Provider receipts, device evidence and deduplication log |
| NFR01 | G | P09–P13/P21 | BR03 BR10 BR13 BR17 | Zero overbooking, duplicates, partial effects and drift | AT12 retry lost responses, change payload, race sparse initialization and mixed demand | Invariant report, outbox and ledger reconciliation |
| NFR02 | T | P05/P21 | — | Meet SRS latency and rate targets under approved mix | AT13 replay hot and distributed traffic at controlled rates | Raw percentiles, rates and error breakdown |
| NFR03 | T | P17/P18/P20/P21/P23 | — | Meet scale and availability targets over approved window | AT14 load skewed tenants and interrupt a dependency | Dataset, SLI numerator and denominator, outage timeline |
| NFR04 | G | P02 onward/P23 | BR11 BR12 BR16 | No unauthorized access, leaked secrets or prohibited retained data | AT15 test export, deletion, restoration, redaction and access denial | Threat review, scan and lifecycle report |
| NFR05 | T | P04/P22 | — | Meet approved accessibility, bundle and device criteria | AT16 scan localized booking flows, measure compressed route and reconnect on Android | Bundle and device traces plus manual assistive review |
| NFR06 | T | P00/P24 | BR15 | Compare successful operation cost against approved ceiling | AT17 vary retries and AI usage at equal successful volume | Usage, assumptions and cost breakdown |
| NFR07 | T | All | — | Rebuild reproducibly with compatible contracts and reviewed trace links | AT18 repeat clean build and detect breaking contract fixture | Build logs, contract diff and review |
| NFR08 | T | P05/P23 | BR17 BR16 | Restore within approved recovery objectives without duplicate effects | AT19 interrupt relay, restore backup and replay outstanding events | Recovery timestamps, loss and reconciliation report |
| NFR09 | D | P01-02/P03/P05 onward | BR16 | Meet approved quality rules and document exceptions | AT20 run approved integrity checks after migration replay | Reviewed standards matrix and quality report |

Attach commit, environment, actual commands, outcomes, failures and sanitized evidence to each scenario when executed. Automated checks alone cannot establish accessibility, legal compliance or user acceptance. Preserve [P00 adoption blockers](../planning/compatibility.md) and follow the [measurement protocol](../testing/performance-protocol.md).
