# Development roadmap
Iterative vertical slices: requirement → ADR → real implementation → security/tests → measure → visual verification → docs → reviewed Git checkpoint. All applicable pre-release gates required before first complete release; post-release maintenance continues afterward; testing and observability start early, not deferred to final phases.
| Phase | Scope | Visible deliverable |
|---|---|---|
| P00 | Software compatibility, decision gates, risk | Compatibility and development plan |
| P01 | BRD/SRS/NFR/RTM and business rules | Approved requirements |
| P02 | HLD/LLD/ADR/STRIDE | Architecture diagrams |
| P03 | Physical ERD, SQL, migrations, API and permission contracts | Reviewed schema and flows |
| P04 | User journeys, wireframes, tokens, accessibility | Web/mobile designs |
| P05 | Nx/pnpm, Docker, CI, environments | Running web/mobile and API |
| P06 | Keycloak/OIDC sessions | Real login |
| P07 | Tenancy/RBAC/ABAC/RLS | Access dashboard |
| P08 | Resources/services/schedules | Provider UI |
| P09 | Availability/capacity/cache | Calendar |
| P10 | Atomic booking/idempotency/outbox | Confirmed booking |
| P11 | History/cancel/reschedule | Appointments UI |
| P12 | Holds/multi-resource | Hold countdown |
| P13 | Queue/token | Live queue |
| P14 | Kafka relay/BullMQ/inbox | Event dashboard |
| P15 | Push/email/SSE | Notification center |
| P16 | Rate limits/retries/breakers/backpressure | Failure demo |
| P17 | Citus/replication/pooling | DB dashboard |
| P18 | Kubernetes/gateway/autoscaling | Scaling demo |
| P19 | ADK/MCP/AI evaluations | Controlled assistant |
| P20 | Advanced OTel/SRE/alerts | Real Grafana dashboards |
| P21 | Full load/stress/soak/regression | Reproducible benchmarks |
| P22 | Low-end web/mobile optimization | Device results |
| P23 | Security/chaos/backup/recovery | Recovery evidence |
| P24 | FinOps and AI cost | Cost dashboard |
| P26-01A | Pre-release operational readiness | Approved runbooks and lifecycle plans |
| P25 | Release/UAT/deployment | Release candidate |
| P26-01B | Post-release maintenance/governance/retirement | Maintained runbooks and lifecycle evidence |
| P27 | Final documentation and portfolio | Verified showcase |
P0 fundamentals: client/server/DB, latency/throughput, ACID, indexing, auth, idempotency, rate limits. P1: caching, load balancing, replicas, pooling, queues, CDN, breakers, monitoring. P2: sharding, consistency/CAP/PACELC, consensus fundamentals, distributed transactions, outbox/inbox, backpressure, HA, autoscaling, chaos, DR, tracing and FinOps. Demonstrate concepts without unnecessary permanent services.
## SDLC gates
Discovery and feasibility; formal requirements and traceability; UX and design; implementation; verification and validation; release; operations; continuous improvement; continuity; retirement. GitHub Issues/Projects for backlog and milestones; lightweight Kanban. API versioning/deprecation, feature flags (OpenFeature proposed), validated configuration, kill switches, expand–migrate–contract, immutable artifacts, SemVer, rolling/canary/blue-green demonstrations where justified. Mobile compatibility. Privacy classification, consent, export/deletion, retention, masking, backup expiry and applicable legal review. SRE SLI/SLO, error budgets, MTTD/MTTR/RTO/RPO, incident response and actual recovery drills. Dependency upgrades, technical debt, decommissioning and billing cleanup. Independent UAT requires actual participants.

## Cross-cutting sequencing (v1.1)
P00: core software compatibility, licenses, environment capability and risk; schedule advanced technology validation before respective adoption; no hardware inventory or infrastructure sizing gate. P01: resolve business rules and traceability. P02–P03: threat model, tenant authorization, physical schema, early Citus compatibility design/spike and transactional invariants. Executable spikes require separate approval after planning; no application code in this PR.
P05: governance bootstrap P05-02 before monorepo setup P05-01; extend CI as application checks become available; reproducible environment, basic logs/metrics/traces, baseline build and API performance, secret checks and backup/restore readiness for persistent data. P06–P07: endpoint rate limits, auth and tenant isolation. P08–P09: schedule versioning and sparse capacity correctness before booking. P10: allocation, booking state, idempotency and outbox in one transaction before exposing API. P11–P13: lifecycle, holds, multi-resource and queue admission. P14: asynchronous relay/consumers and job reconciliation; not first outbox persistence.
Every slice: security, accessibility where applicable, correctness, baseline/profile/optimize/retest, cost awareness and docs. P16–P24 deepen reliability, distributed deployment, observability, benchmarks, device optimization, recovery and FinOps; they do not postpone foundational controls. P25 release gate requires actual evidence. P26-01A maintenance/retirement planning must be reviewed before P25 release; P26-01B maintains and executes approved lifecycle procedures afterward. Hardware and infrastructure sizing are deferred until a measured workload or deployment decision requires them; paid spend still requires approval.

V1.2: P01 defines data quality requirements and applicable standards; P02 reviews security/privacy scope; P03 requires normalized logical/physical models, naming, data dictionary, constraints, migration and governance design, and standards matrix review. P05 establishes migration and quality checks; every subsequent DB change updates evidence. P21/P23/P25 consolidate performance, recovery and release evidence. No hardware assessment prerequisite.

## Execution cadence
Use explicitly advance-approved 30-minute bounded task batches under AGENTS.md and TASKS.md. Preserve all phase dependencies, design gates and continuous correctness/security/performance checks. Routine in-scope operations do not need repeated approval; major decisions and merge/deployment remain separately approved. Stop at the batch or time boundary and report evidence. No automatic next batch.

Automation-first testing is established in P05-02/P05-01 and expanded with each slice. AI focuses on implementation, reusable test creation and targeted failure diagnosis; deterministic scripts and CI execute routine checks. Preserve all applicable correctness, security and performance gates.
