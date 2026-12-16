# Batch 6B • Engineering acceptance targets

Owner-approved requirements baseline, 2026-12-16. These are unmeasured targets. Proposed controls and conditional recovery objectives retain their stated status. Use the [performance protocol](../testing/performance-protocol.md) and [acceptance matrix](traceability.md). No SLA or runtime acceptance is implied.

## NFR01 — Correctness

Zero observed integrity violations. Run 10,000 competing single-unit attempts separately against capacities 1 and 10. Never exceed capacity. With sufficient eligible demand reaching a healthy allocator, fill exactly the available units. Separate policy rejections from allocator results. Send 1,000 identical eligible requests under one idempotency identity and verify one committed effect and consistent authorized replay. Test multi-resource rollback, hold conversion versus expiry/release, cancellation versus move, attendance, queue conversion and schedule changes. Reconcile ledger, counters, outcomes and outbox after each run.

## NFR02 — Latency and throughput

Offer 10,000 reads/s and 1,000 booking requests/s. In a dedicated healthy, eligible, non-conflicting nominal booking run require at least 999 successful bookings/s, unexpected failures ≤0.1% of attempts and no capacity-related throttling. Report mixed writes separately since cancellations and hold requests do not all create bookings. Each latency percentile must be strictly below its limit.

| Journey | P95 ms | P99 ms |
|---|---|---|
| Cached availability | 100 | 250 |
| Uncached availability | 300 | 750 |
| Search and history, each | 200 | 500 |
| Ordinary booking mutations and queue issuance | 500 | 1,000 |
| Rescheduling | 750 | 1,500 |
| Administrative reads | 500 | 1,000 |

## NFR03 — Scale and availability

Use a 10 million registered-user dataset. Count 100,000 distinct active actors with activity in a rolling five-minute window, independently of concurrent requests. Architectural objective 99.99%. Request SLI = correct definitive responses within the journey deadline divided by eligible requests. Availability and search ≤1s, booking, cancellation and queue join ≤2s, rescheduling ≤3s.

Count legitimate in-scope attempts including dependency failures, timeouts, overload and incorrect responses. A timely correct business rejection is definitive. An uncertain outcome is not. Report exclusions separately with reasons and counts. Exclude demonstrably out-of-scope traffic such as malformed probes from the customer journey population. Do not silently omit outages or retries. Fix classification, observation period and aggregation before measurement. For N eligible requests the budget is 0.0001 × N bad responses, rounded down to whole requests. Publish counts by journey and total, budget consumed and remaining. A short run cannot establish sustained availability.

## NFR04 — Security and privacy

Zero observed unauthorized access, cross-tenant disclosure, authentication or replay bypass, exposed credentials or prohibited sensitive logging. Zero unresolved high or critical security findings. Proposed limits per minute are 5 logins/account, 120 availability requests/user, 10 bookings/user and 60 history reads/user. Retain [BR03, BR11 and BR15](business-rules.md) limits and layered abuse controls independently. Verify TLS, encryption at rest, least privilege, protected audit, data minimization, lawful retention and deletion. OWASP and ISO applicability, threat review and final security design remain gates.

## NFR05 — Accessible and constrained-device journeys

- WCAG 2.2 AA. Web LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. Initial critical-route Brotli JavaScript <150,000 bytes and initial compressed transfer ≤500 KB. Form interaction P95 ≤200ms excluding network. Constrained-network usability P95 ≤5s.
- Reference 2GB RAM Android device. Cold/warm startup P95 ≤3s/1.5s respectively. Median scrolling ≥55 FPS at 60Hz. At most 5% of frames above 32ms. Steady/peak PSS ≤200/300 MB. Compressed device-specific download ≤50 MB. Observed crash-free sessions ≥99.9%.
- Require physical-device and field evidence, accessible localized journeys, network recovery and manual accessibility checks. Preserve route, locale, device, network, sample size and session denominator with results.

## NFR06 — Cost

Zero unauthorized paid expenditure or untracked paid resources. Count idle capacity, retries, failures, infrastructure, notifications, AI and observability. Divide total attributable cost by successful operations in the same period, documenting assumptions and reporting zero successes separately. Alert at 70% and 90% of approved budgets. At the ceiling stop new optional paid work while preserving safety-critical services. Monetary ceilings remain pending. No spend is authorized.

## NFR07 — Maintainability and release quality

All required CI checks pass. Require two clean builds, zero type or lint errors, unapproved warnings, unresolved critical/high release defects, unmapped requirements or unresolved required-test flakiness. Changed-code line/branch coverage ≥80%/75%. Booking and security-critical modules ≥90%/85%. Always test invariants and failures explicitly. Require reviewed contracts, traceability and reproducible evidence.

## NFR08 — Recovery and reliability

Proposed recovery objectives depend on approved topology and budget. Measure interruption to restored service and reconcile actual loss against the last durable outcome.

| Failure | RTO | RPO or loss boundary |
|---|---|---|
| API instance | 30s | Zero committed loss |
| Worker | 2min | Zero durable work loss |
| Redis | 5min | Zero authoritative loss |
| Database primary | 60s | Zero acknowledged booking loss |
| Kafka | 5min | Zero durable event loss |
| Backup restoration | 60min | ≤5min |
| Regional disaster | 4h | ≤15min |

AI and notification outages must leave core booking available. Read/mutation deadlines are 2s/3s. Allow at most two additional internal transient retries inside the original deadline using the same operation identity. A deadline does not extend an SLI threshold. Reconcile unknown outcomes under BR17. Distinguish operation retries from BR14 asynchronous delivery attempts.

Healthy hold cleanup and outbox lag each P99 ≤5s. In-app processing P95 ≤5s and queue propagation P95 ≤2s. Cleanup lag never extends hold validity. When deployed, verify backups daily, drill restoration and failover monthly and exercise disaster recovery quarterly.

## NFR09 — Data quality

Zero invalid mandatory or tenant references, unique-key violations, invalid lifecycle states, negative counters, unexplained allocation drift, missing mandatory fields, invalid intervals, unapproved schema drift or critical data-quality exceptions. Require reviewed ownership, dictionary definitions, normalization, controlled denormalization, migrations, permissions and reconciliation under the [database standards](../database/database-standards.md).
