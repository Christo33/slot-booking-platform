# Requirements traceability matrix • P01-01

[BRD outcomes](brd.md) → [SRS definitions](srs.md) → [owner decisions](business-rules.md) → proposed tests below. All tests are **unrun**. F denotes confirmed [functional scope](../../PROJECT_SPECIFICATION.md) under V1.0. Q denotes owner-approved [Batch 6B targets](nfr.md), including explicitly conditional objectives. Rules apply across related scenarios, including enforcement through AI and suspended-tenant paths.

| ID | Source | Phase | Rules | Acceptance criterion | Proposed automated scenario | Required evidence |
|---|---|---|---|---|---|---|
| FR01 | F | P06 | BR11 | Only verified principals access or link owned records | AT01 race OTP use, resend, exhaust limits, swap account and expire guest/OIDC sessions | Redacted session and denial traces |
| FR02 | F | P07 | BR12 | Both tenant modes isolate all operations | AT02 switch tenants on pooled connections and race suspension with writes, stale jobs and reactivation | API and database denial report |
| FR03 | F | P08 | BR07 BR08 BR13 | Assigned provider edits valid schedules without displacing commitments | AT03 race leave, holiday override and reduction with reservation | Schedule versions and conflict log |
| FR04 | F | P09 | BR01 BR02 BR08 BR13 | Every offered interval fits duration, schedule and capacity | AT04 vary fixed/variable lengths at notice, horizon, DST gap/fold and adjacent boundaries | Expected versus returned intervals |
| FR05 | F | P10/P13 | BR10 BR06 BR07 BR09 BR13 | Immediate timed confirmation or unique token consistent with admission policy | AT05 race joins with timed demand, calls, missed calls, fragmented windows, overruns and closure | Token order, outcomes and usage timeline |
| FR06 | F | P10/P12 | BR05 BR13 | All required units commit together | AT06 conflict on final resource and reverse request order | Before/after allocations and rollback traces |
| FR07 | F | P10/P12/P13 | BR01 BR03 BR07 BR10 | Direct and held paths consume once and expired holds cannot confirm | AT07 race confirm, cancel and delayed expiry before, at and after deadline and reject queue holds | Transition history and reconciled counts |
| FR08 | F | P11 | BR04 BR05 BR06 BR09 | Authorized history reflects only valid transitions and failed moves preserve original | AT08 race moves with cancellation, overlap, cutoff and no-show boundaries | Version history and capacity deltas |
| FR09 | F | P03/P07 | BR04 BR09 BR12 BR16 | Only permitted role and resource combinations succeed | AT09 vary role, assignment, ownership and tenant header, audit policy edits and exceptions | Permission matrix with positive and negative results |
| FR10 | F | P19 | BR12 BR15 BR17 | Only exact confirmed actions execute within scope and budget | AT10 inject instructions, alter time, expire and replay confirmation, exhaust budget and interrupt AI | Redacted tool audit and token use |
| FR11 | F | P14/P15 | BR04 BR05 BR12 BR14 | Eligible current notices reach real channels and obsolete reminders are suppressed | AT11 replay events across consent changes, invalid destinations, outage, uncertain delivery, retries, cancellation and move | Provider receipts, device evidence and deduplication log |
| NFR01 | Q | P09–P13/P21 | BR03 BR04 BR05 BR06 BR09 BR10 BR13 BR17 | Zero overbooking, duplicates, partial effects and drift | AT12 run NFR01 counts, retry lost responses at BR17 boundaries, change payload, race sparse initialization and mixed demand | Invariant report, outbox and ledger reconciliation |
| NFR02 | Q | P05/P21 | — | Meet NFR02 latency and rate targets under approved mix | AT13 measure each latency class, eligible booking throughput and replay hot and distributed traffic at controlled rates | Raw percentiles, rates and error breakdown |
| NFR03 | Q | P17/P18/P20/P21/P23 | — | Meet scale and availability targets over approved window | AT14 measure rolling actors and error budget, load skewed tenants and interrupt a dependency | Dataset, SLI numerator and denominator, outage timeline |
| NFR04 | Q | P02 onward/P23 | BR11 BR12 BR16 | No unauthorized access, leaked secrets or prohibited retained data | AT15 scan credentials and sensitive logs, test export, deletion, restoration, redaction and access denial | Threat review, scan and lifecycle report |
| NFR05 | Q | P04/P22 | — | Meet approved accessibility, bundle and device criteria | AT16 measure startup, frames, PSS, download, crashes and web vitals, scan localized booking flows, measure compressed route and reconnect on Android | Bundle and device traces plus manual assistive review |
| NFR06 | Q | P00/P24 | BR14 BR15 | Compare successful operation cost against approved ceiling | AT17 exercise alerts and ceiling, vary notifications, retries and AI usage at equal successful volume | Usage, assumptions and cost breakdown |
| NFR07 | Q | All | — | Rebuild reproducibly with compatible contracts and reviewed trace links | AT18 verify CI, coverage and flake gates, repeat clean build and detect breaking contract fixture | Build logs, contract diff and review |
| NFR08 | Q | P05/P23 | BR17 BR16 | Restore within approved recovery objectives without duplicate effects | AT19 time NFR08 failure classes, retry deadlines and propagation, interrupt relay, restore backup and replay outstanding events | Recovery timestamps, loss and reconciliation report |
| NFR09 | Q | P01-02/P03/P05 onward | BR16 | Meet approved quality rules and document exceptions | AT20 run approved integrity checks after migration replay | Reviewed standards matrix and quality report |

Attach commit, environment, actual commands, outcomes, failures and sanitized evidence to each scenario when executed. Automated checks alone cannot establish accessibility, legal compliance or user acceptance. Preserve [P00 adoption blockers](../planning/compatibility.md) and follow the [measurement protocol](../testing/performance-protocol.md).

## Design evidence

[System boundaries and STRIDE](../design/system.md) cover FR01–FR11 and NFR01–NFR09. [Relational design](../design/data.md) and [transaction guards](../design/transactions.md) map to AT02–AT09, AT12 and AT19–AT20. The [operation and access contract](../design/api.md) supplies preconditions for AT01–AT12, AT15 and AT18. Static validation does not count as functional acceptance.

### Registered authentication evidence

FR01 and NFR04 have partial P06 implementation evidence. The local Keycloak
realm and browser smoke verify registered login and logout. The public-client
protocol smoke verifies PKCE and refresh, and rejects a real ID token at the
API. JWT and native session logic tests cover negative cases independently.
Native-device execution, production session infrastructure, BR11 guest
verification and P07 tenant authorization remain pending.

### BR11 guest email evidence

FR01, NFR04 and BR11 have local email guest evidence from real PostgreSQL,
Mailpit and Chromium. Tests cover OTP expiry and single use, concurrent
issuance and verification, rolling limits, blocked or uncertain delivery,
restricted identity, session expiry and revocation across independent API
instances sharing PostgreSQL. The native guest UI has
contract and storage logic tests and an Android bundle. Device execution,
phone verification, fresh-proof account linking and tenant authorization
remain pending. The registered identity endpoint returns issuer and subject,
which are inputs to tenant-local principal mapping. The current guest session
cannot resolve a tenant customer profile for the approved link transaction.
