# Compatibility and environment plan
SESSION-001 covers P00-01 and P00-02. These findings support planning review only. No install, executable spike, architecture decision or license choice is approved.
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

## P00-01 decision process

For each component below, record the exact release, upstream manifest, license and bundled notices, support window, security advisories, engine and peer constraints, owner and fallback before first use. Refresh at each upgrade. Reject unsupported combinations and unresolved applicable advisories. Escalate licensing, architecture, security or spend decisions to the owner. Keep the affected feature disabled until cleared.

After separate dependency and execution approval, pin versions, inspect the full dependency graph and licenses, audit advisories and reproduce a frozen install in clean CI. Require strict types, affected builds and real smoke tests below. Attach commands, exit codes and rollback evidence. A metadata match alone cannot authorize adoption.

## P00-02 evidence — 2026-12-16 UTC

Candidate versions only. For each npm row use the publisher manifest at `https://registry.npmjs.org/<package>/<version>` (include the scope). Inspect `license`, `engines`, `dependencies` and `peerDependencies`. Direct licenses below exclude transitive clearance. No lockfile exists.

| Candidate | License | Evidence and decision |
|---|---|---|
| Node.js 24.24.0 LTS | [MIT plus bundled notices](https://github.com/nodejs/node/blob/v24.24.0/LICENSE) | [Security release](https://github.com/nodejs/node/blob/v24.24.0/doc/changelogs/CHANGELOG_V24.md) newer than installed 24.22.3. Review and refresh before running project code. |
| pnpm 11.25.0 | MIT | Node >=22.13 accommodates both Node versions. |
| nx, @nx/js, @nx/next, @nx/nest, @nx/expo 24.1.1 | MIT | Keep plugins aligned. [Nx](https://registry.npmjs.org/nx/24.1.1) and @nx/js require TypeScript ^5.8.0 or ^6.0.0 when present. Nx declares no Node engine. Confirm vendor runtime support and Expo plugin behavior before bootstrap. |
| TypeScript 6.0.3 | Apache-2.0 | Matches Nx. Latest observed 7.0.2 falls outside the peer range. Check strict shared contracts on all targets. |
| Next 16.5.2, react and react-dom 19.3.0 | MIT | Node >=20.9, React ^19 allowed, @nx/next accepts Next >=14 and <17. [Next advisory](https://github.com/vercel/next.js/security/advisories/GHSA-7v27-pfr2-q832) lists 16.5.2 as patched. |
| expo 58.1.3, react-native 0.88.2, hermes-compiler 260318099.0.5 | MIT | [Expo package](https://registry.npmjs.org/expo/58.1.3) bundledNativeModules.json specifies RN 0.88.2 and React/DOM 19.3.0. Avoid independently selecting RN 0.89.1 or React 19.3.1. RN pins the compiler and accepts React ^19.3.0. Expo and RN accept Node ^24.3.0. Verify actual Hermes runtime on device. |
| @nestjs/common, @nestjs/core, @nestjs/platform-fastify 12.7.1 and fastify 5.12.8 | MIT | Node >=20 and @nx/nest major range fit. **Blocked** by the [adapter's exact Fastify pin](https://registry.npmjs.org/@nestjs/platform-fastify/12.7.1). See below. |
| rxjs 7.8.2 and reflect-metadata 0.2.2 | Apache-2.0 | Satisfy Nest core ^7.1.0 and ^0.2.0 respectively and @nx/nest ranges. |
| PostgreSQL 18.7 | [PostgreSQL License](https://github.com/postgres/postgres/blob/REL_18_7/COPYRIGHT) | [Citus 14.4.1 changelog](https://github.com/citusdata/citus/blob/v14.4.1/CHANGELOG.md) records PG18 support. Check actual extension build, patch advisories and [AGPLv3](https://github.com/citusdata/citus/blob/v14.4.1/LICENSE) obligations before adoption. No database access performed. |

Fastify 5.12.8 is affected by [header validation bypass](https://github.com/fastify/fastify/security/advisories/GHSA-5qj4-j8jg-phhx), [timeout denial of service](https://github.com/fastify/fastify/security/advisories/GHSA-fqjj-x8w6-f5vq) and [body memory amplification](https://github.com/fastify/fastify/security/advisories/GHSA-5jx6-q7gq-p2vm). All three list 5.12.9 as fixed. A top-level 5.12.10 dependency would not guarantee replacement of the nested pin. Require an upstream compatible adapter, inspect every resolved copy and test these failure paths before API use. No override proposed.

### Cloud capability checks

| Check | Observed | Remaining proof |
|---|---|---|
| Source and registry | Git 2.56.1 fetched main. GitHub API and npm metadata reachable. Expo archive SHA-512 matched registry integrity. | nx.dev, docs.expo.dev and postgresql.org returned HTTP 403. Used publisher packages and upstream GitHub sources. Recheck support tables before adoption. |
| Runtime | node 24.22.3, npm 11.19.1, pnpm 11.25.0 available. nx and tsc absent from PATH. | Approved project-local toolchain and frozen install required. |
| Services | Docker CLI and daemon 29.9.2, Compose 2.40.3. No psql or matching local postgres/citus image seen. | Pull, service startup, migration and real integration checks pending approval. |
| Clients | Chromium 156.0.8078.79 and OpenJDK 21.0.13 available. adb and xcodebuild absent. | Browser automation untested. Use approved Android runner and macOS runner for native builds. |
| CI and secrets | GitHub API reported zero workflows. GitHub authentication worked. | P05-02 must verify required checks and least-privilege secret injection using non-sensitive probes before relying on CI. No provider credentials validated. |

### Validation schedule

| Before | Required evidence in addition to the decision process |
|---|---|
| P03 schema approval | Citus distribution keys, composite FKs, RLS, atomic transactions and CDC feasibility. Obtain separate approval for any real spike. |
| P05-02 then P05-01 | Governance first. Check test tooling, telemetry and secrets before use. Build web/mobile/API, load a page, run native smoke and Expo dependency checks, verify API against real PostgreSQL and restore a backup. |
| P06–07 and P09 | Keycloak/OPA token and tenant denial tests before protected routes. Redis invalidation and stale-read tests before caching. |
| P14–15 | Kafka replay, BullMQ isolation/no eviction, retries and real provider delivery. Keep P10 outbox atomic from first booking. |
| P17–18 | Pooling context leakage, replica failover, gateway, cluster and infrastructure tool compatibility and rollback. |
| P19–20 | AI protocol, authorization and cost controls, telemetry export and retention. Validate any earlier instrumentation, storage, optional CDC or comparison tools before first use. |

Hardware inventory and infrastructure sizing remain deferred.

## SESSION-005 • Pre-adoption recheck

2026-12-16. npm view @nestjs/platform-fastify@latest version dependencies.fastify returned 12.7.1 and exact 5.12.8. npm view fastify version returned 5.12.10. GitHub upstream Fastify security advisories still list 5.12.9 as the fixed version for the three findings above. The blocking adapter has not been installed. Preserve the upstream compatibility and negative-test gate. GitHub reported main unprotected and no required status checks. The proposed Foundation workflow uses the GitHub checkout action v7.0.1 at its resolved immutable commit (MIT). No application adoption is implied.

## SESSION-006 • Adoption remains gated

Registry metadata on 2026-12-16 still shows NestJS adapter 12.7.1 and legacy 11.2.14 pinning Fastify 5.12.8. The next prerelease 12.0.0-alpha.7 pins 5.12.1. Upstream advisories still list 5.12.9 as the first fixed release for the three recorded findings. No secure supported pair was found among these candidates. Keep the adapter blocked. A newer direct Fastify dependency alone leaves the nested pin unresolved.

Nx 24.1.1 still declares TypeScript ^5.8 or ^6.0, excluding latest 7.0.2. Next 16.5.2 accepts React 19 and requires Node ≥20.9. Preserve the Expo 58.1.3 bundled RN 0.88.2 and React 19.3.0 pairing above despite newer individual releases. pnpm 11.25.0 and Node 24.22.3 were observed locally. Refresh the Node security patch and prove the complete dependency resolution, audit, lockfile and smoke tests before selection. No application dependencies selected or installed during this review.

## SESSION-007 • NestJS and Fastify compatibility

The publisher registry lists supported NestJS common, core and platform-fastify 12.7.2. The adapter pins Fastify 5.12.10. The reviewed Fastify advisories affecting 5.12.8 list 5.12.9 as fixed. With Node 24.22.3 and npm 11.19.1, an isolated probe pinned all three Nest packages, reflect-metadata 0.2.2 and RxJS 7.8.2. Lock-only resolution, npm ci --ignore-scripts --no-audit and npm ls --all passed. The installed graph contained one Fastify 5.12.10 and 76 dependencies. A Nest server using FastifyAdapter listened on an ephemeral loopback port and returned HTTP 200 with the expected JSON from /live. npm audit --audit-level=low reported zero vulnerabilities at execution. Verify the eventual workspace lockfile and audit again before adoption.
