# Requirements traceability baseline
This is a planned RTM, not evidence of implementation. All tests below are pending. Link actual test IDs, commands, commit and results as tasks complete.
| Requirement | Design/task | Acceptance evidence |
|---|---|---|
| FR01 identity/guest | P06, BR11 | OIDC, guest verification, session negative tests |
| FR02 tenancy | P07, BR12 | Cross-tenant API/DB denial and pooled context tests |
| FR03 catalog/schedule | P08, BR07/08/13 | Authorized CRUD and concurrent schedule change |
| FR04 duration/capacity | P09, BR01/02/13 | Boundary, DST, sparse initialization and capacity invariants |
| FR05 timed/queue | P10/P13, BR10 | Instant confirmation, unique tokens, mixed admission |
| FR06 multi-resource | P10/P12 | All-or-nothing allocation and rollback |
| FR07 direct/hold | P10/P12, BR03 | Confirm/expire/cancel races |
| FR08 lifecycle | P11, BR04/05/06/09 | History, ownership and atomic reschedule |
| FR09 RBAC/ABAC | P07/P03 | Permission matrix and negative cases |
| FR10 AI | P19, BR15 | Scoped tools, confirmation, injection and cost eval |
| FR11 notifications | P14/P15, BR14 | Real delivery, retry, dedup and invalidation |
| NFR01 correctness | P09–P13/P21 | Zero overbooking, duplicate commit and ledger drift in tests |
| NFR02 latency/throughput | P05 onward/P21 | Defined workload, p95/p99, success/error rates |
| NFR03 scale/availability | P17/P18/P20/P21/P23 | Skew, failover, SLI/error budget and recovery evidence |
| NFR04 security/privacy | P02 onward/P23, BR16 | Threat tests, least privilege, retention and secret checks |
| NFR05 UX/accessibility | P04 onward/P22 | WCAG target, device/network and bundle evidence |
| NFR06 cost | P00 onward/P24 | Resource and cost per successful operation |
| NFR07 maintainability | All phases | Review, docs, contracts, regression and reproducibility |
| NFR08 recovery | P05 onward/P23 | Actual restore, reconciliation and RTO/RPO |
| NFR09 database standards and quality | P01-02/P03-01A–F/P05 onward | Reviewed applicability matrix, normalization, dictionary, constraints, quality checks, migration/recovery and performance evidence |
Define measurable thresholds and exact test IDs before affected execution; do not mark passed until verified. Target values remain in PROJECT_SPECIFICATION.md.

[P00-01 and P00-02 planning evidence](../planning/compatibility.md) supports NFR06 through staged service activation and explicit cost approval. No operating cost measurement yet. API security validation remains blocked on the Fastify pin.
