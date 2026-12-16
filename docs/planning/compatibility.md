# Compatibility and environment plan
No versions or runtime compatibility are verified by this documentation PR. At P00-02 validate core development dependencies and environment using official release notes, licenses, security advisories and approved reproducible smoke tests. Schedule advanced components for validation before their respective adoption; do not block unrelated core work. Retain early Citus design/constraint compatibility validation before P03 schema approval. Validate auth before P06/P07, cache before P09, Kafka/BullMQ before P14, notification providers before P15, distributed deployment before P17/P18, AI SDKs before P19, and advanced observability before P20; validate foundational instrumentation and any earlier dependencies before first use. Record exact version, source/date, compatibility constraints, decision and evidence. No dependency installation or executable spike without separate task approval.
| Component group | Validation |
|---|---|
| Node/TS/Nx/pnpm/Next/Nest/Fastify | Supported runtime, peer dependencies, build and lockfile |
| React Native/Expo/Hermes | SDK alignment, native builds and shared contracts |
| PostgreSQL/Citus/PgBouncer | Extension versions, tenant keys/FKs, RLS, transaction pooling, failover |
| Redis/BullMQ/Kafka | Client/server compatibility, no-eviction job store, delivery/retry semantics |
| Keycloak/OPA | OIDC flows, policy enforcement, tenant context and token validation |
| ADK/MCP/Vercel AI SDK | Runtime/language, tool protocol, identity propagation, overlapping responsibilities |
| Kubernetes/Envoy/Argo/Terraform | API versions, controller compatibility and reproducible manifests |
| OTel/Prometheus/Grafana/Loki/Tempo | Instrumentation/exporter compatibility and retention |
| OpenBao/S3/CDN/providers | Auth, licenses, credentials, actual use case and cost approval |
| Test/security tools | Supported runtime, CI integration, license and nonduplicative coverage |
| MongoDB/Debezium | Optional comparison/CDC only after compatibility evidence |
## Profiles
A lightweight: web/mobile/API, real PostgreSQL and required auth; enable only needed real services. B integration: Redis, Kafka, BullMQ and real service tests. C distributed: Citus, replicas, pooling, gateway, Kubernetes and observability. D performance/showcase: load generators, autoscaling, chaos/recovery and cost evidence. Optional NoSQL comparison isolated. Profiles are additive where required; disabled functionality must be explicit, never fake success. Use on-demand services and cleanup.
Codex capability checklist: repository access, runtime/package manager, network/dependency access, service containers, database extensions, browser/mobile tooling, CI fallback and secret injection. Record unavailable capabilities; use approved local/CI alternatives. Hardware inventory and infrastructure sizing are deferred; benchmark runs record their actual environment.
