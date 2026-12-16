# Design gates and documentation roadmap
All artifacts below are required before their affected implementation or release gate, not empty files to create now. Decisions are proposed until owner approval. Hardware assessment and infrastructure sizing are deferred.
| Gate | Required substantive artifacts | Exit evidence |
|---|---|---|
| P00 | Software compatibility matrix, environment capability plan, risk register | Core versions/licenses verified or explicit blockers; later adoption checks scheduled; no hardware survey |
| P01 | BRD/SRS/NFR, business rules, RTM, user stories | Approved affected rules and measurable acceptance |
| P02 | HLD/LLD, ADR index, STRIDE threat model | Trust boundaries, alternatives, failure modes and decision status |
| P03 | Logical/physical ERD, data dictionary, constraints, indexes, migration and lifecycle plan, transaction/lock algorithms, queue admission, sharding and DB permissions, API contracts and permission matrix | Reviewed schema, state machines, tenant keys, Citus compatibility and negative cases |
| P04 | Journeys, wireframes, tokens, accessibility and error/empty/offline flows | Approved web/mobile designs |
| P05 | Environment matrix, CI, repo governance, baseline instrumentation, backup readiness | Reproducible build and actual checks |
| P06–P16 | Auth, booking, queue, messaging and reliability ADRs; API versioning, event contracts, notification preferences | Real feature tests, performance evidence, traceability |
| P17–P24 | Distributed topology, capacity plan, SLO, runbooks, recovery and cost reports | Measured scaling, failure, recovery and regression results |
| P26-01A | Pre-release runbooks, retention, upgrade and retirement plans | Approved operational readiness before P25 |
| P25 | Release checklist, migration/rollback, UAT, privacy and operational readiness | Actual acceptance and owner release approval |
| P26-01B/P27 | Post-release maintenance, retention/deletion, retirement, changelog, portfolio evidence | Verified procedures and honest limitations |
ADR format: ID, status (proposed/accepted/superseded), context, alternatives, decision, consequences, compatibility evidence, security/performance/cost impact, rollback and approver. Initial decisions to resolve: enforcement of [approved timing and partition rules](../requirements/business-rules.md), schedule versioning, lock ordering, tenant distribution, ORM/query layer, OPA/RLS boundaries, event relay, AI runtime and provider selection. License requires owner decision.
Database gate: specify all columns, composite keys/FKs, constraints, indexes, partitioning, transaction isolation, lock order, retry limits, sparse initialization, ledger reconciliation, capacity reduction, queue admission and migration compatibility. API gate: OpenAPI, auth, errors, correlation IDs, pagination, quotas, idempotency, versioning/deprecation, mobile compatibility and webhook contracts. Security gate: role/permission matrix, threat model, privacy classification and least privilege.

V1.2 P03 gate also requires database standards review, normalization evidence, data dictionary, data quality rules, governance, migration safety and standards matrix applicability. P01-02 defines applicability; P03-01A–F produce reviewed designs. Actual evidence follows implementation. No formal conformity or certification implied.
