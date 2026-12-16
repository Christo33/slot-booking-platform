# Development roadmap
Iterative vertical slices: requirement → ADR → real implementation → security/tests → measure → visual verification → docs → reviewed Git checkpoint. All phases required before first complete release; testing and observability start early, not deferred to final phases.
| Phase | Scope | Visible deliverable |
|---|---|---|
| P00 | Feasibility, hardware, budget, risk | Planning report |
| P01 | BRD/SRS/NFR/RTM and business rules | Approved requirements |
| P02 | HLD/LLD/ADR/STRIDE | Architecture diagrams |
| P03 | Physical ERD, SQL, migrations, API and permission contracts | Reviewed schema and flows |
| P04 | User journeys, wireframes, tokens, accessibility | Web/mobile designs |
| P05 | Nx/pnpm, Docker, CI, environments | Running web/mobile and API |
| P06 | Keycloak/OIDC sessions | Real login |
| P07 | Tenancy/RBAC/ABAC/RLS | Access dashboard |
| P08 | Resources/services/schedules | Provider UI |
| P09 | Availability/capacity/cache | Calendar |
| P10 | Atomic booking/idempotency | Confirmed booking |
| P11 | History/cancel/reschedule | Appointments UI |
| P12 | Holds/multi-resource | Hold countdown |
| P13 | Queue/token | Live queue |
| P14 | Kafka/BullMQ/outbox/inbox | Event dashboard |
| P15 | Push/email/SSE | Notification center |
| P16 | Rate limits/retries/breakers/backpressure | Failure demo |
| P17 | Citus/replication/pooling | DB dashboard |
| P18 | Kubernetes/gateway/autoscaling | Scaling demo |
| P19 | ADK/MCP/AI evaluations | Controlled assistant |
| P20 | OTel/SRE/alerts | Real Grafana dashboards |
| P21 | Load/stress/soak/regression | Reproducible benchmarks |
| P22 | Low-end web/mobile optimization | Device results |
| P23 | Security/chaos/backup/recovery | Recovery evidence |
| P24 | FinOps and AI cost | Cost dashboard |
| P25 | Release/UAT/deployment | Release candidate |
| P26 | Maintenance/governance/retirement | Runbooks |
| P27 | Final documentation and portfolio | Verified showcase |
P0 fundamentals: client/server/DB, latency/throughput, ACID, indexing, auth, idempotency, rate limits. P1: caching, load balancing, replicas, pooling, queues, CDN, breakers, monitoring. P2: sharding, consistency/CAP/PACELC, consensus fundamentals, distributed transactions, outbox/inbox, backpressure, HA, autoscaling, chaos, DR, tracing and FinOps. Demonstrate concepts without unnecessary permanent services.
## SDLC gates
Discovery and feasibility; formal requirements and traceability; UX and design; implementation; verification and validation; release; operations; continuous improvement; continuity; retirement. GitHub Issues/Projects for backlog and milestones; lightweight Kanban. API versioning/deprecation, feature flags (OpenFeature proposed), validated configuration, kill switches, expand–migrate–contract, immutable artifacts, SemVer, rolling/canary/blue-green demonstrations where justified. Mobile compatibility. Privacy classification, consent, export/deletion, retention, masking, backup expiry and applicable legal review. SRE SLI/SLO, error budgets, MTTD/MTTR/RTO/RPO, incident response and actual recovery drills. Dependency upgrades, technical debt, decommissioning and billing cleanup. Independent UAT requires actual participants.
