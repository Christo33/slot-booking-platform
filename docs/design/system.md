# P02-01 • System design and threat review

[Requirements](../requirements/srs.md) and [approved policy](../requirements/business-rules.md) govern behavior. This document refines the [target architecture](../../ARCHITECTURE.md). It authorizes no provider, dependency, deployment or security policy. All ADRs below are proposed for owner review.

## HLD and trust boundaries

```mermaid
flowchart LR
  subgraph Public
    Web
    Mobile
  end
  subgraph Application
    Edge --> API
    Agent -->|scoped tools| API
    API -->|transactions| Primary
    API -->|optional reads| Cache
    Primary -->|committed outbox| Relay
    Relay --> Consumers
    Consumers -->|deduplicated changes| Primary
  end
  Web -->|TLS| Edge
  Mobile -->|TLS| Edge
  Edge --> Agent
  API -->|issuer validation| Identity
  Consumers -->|minimal delivery data| Providers
  Providers -->|verified callbacks| Edge
```

Clients, agent output, headers and callbacks are untrusted. Terminate TLS at the approved ingress, authenticate internal service identities and restrict outbound destinations. Edge strips forwarded identity, caps body size, rates and deadlines. API independently derives actor, tenant, operation and resource scope. PostgreSQL is the durable authority. Cache and replica reads are advisory. No browser, mobile or agent database credentials. Secrets cross only the approved secret-store boundary into the consuming process. Never embed privileged secrets in client bundles.

Use one modular API and one worker entry point as features arrive. The initial foundation needs clients, contracts and API only. Start real dependent services when required. Kafka relay, dedicated job store, distributed SQL, AI and external delivery follow their own gates. Do not require them to prove basic connectivity or substitute simulated responses.

## LLD and ownership

| Boundary | Inputs and owner | Output and failure contract |
|---|---|---|
| HTTP adapter | Parse versioned schema, reject unknown fields, enforce size and correlation limits | Typed command or sanitized error. Never accept role, policy version or prices as authority. |
| Identity and policy | Validate issuer, audience, expiry, signature, session and tenant membership. Guest proof is purpose-bound. | Immutable actor context and action decision. Deny on missing scope or unverifiable credentials. Recheck mutable grants in transaction. |
| Catalog and calendar | Provider assignment, versioned policy, exceptions, IANA zone and resource requirements | Eligible half-open intervals and revision. On stale revision recompute against current authority. |
| Availability | Calendar plus remaining partition quantities | Scoped read model with as-of time. Bypass cache on failure with bounded admission. Never allocate here. |
| Reservation coordinator | Validated commands and one transaction handle shared by capacity, queue and history modules | One definitive result, allocation deltas, audit and event intents. Only coordinator commits. No remote calls while holding locks. |
| Delivery and jobs | Committed event ID, aggregate version and channel eligibility | Persist processing identity, retry state and provider receipt. Drop obsolete work. Quarantine permanent failures. |
| AI gateway | Authenticated scoped identity, allowlisted tools and BR15 budget | Read through the same API. Bind single-use consent to the exact mutation and reuse the original operation identity on retry. Disable independently. |
| Observability | Bounded labels for operation, status class, dependency, latency and retry count | Correlated traces and redacted logs. Never label by contact, raw request, token or high-cardinality resource ID. |

Shared contracts contain serializable types and validation only. Clients depend on contracts and platform-specific transport. Domain logic takes a clock, policy snapshot and transaction interfaces. Persistence implements those interfaces. Workers call the same transition operations as interactive clients. No module edits another module's records outside the coordinator.

## End-to-end failure paths

1. Read through the edge, derive access scope, validate the requested zone and service, query only eligible resources and return the revision. Cache keys include tenant, entitlement scope, query and schedule revision. Never cache private history publicly. On a missed live event refresh from the API.
2. Mutation validates scope and intent, claims the operation, locks affected state in canonical order, checks policy and demand, then commits outcome and outbox with state. Return only after commit. A disconnected client reconciles by original identity. A precommit transient failure gets at most two additional attempts within the original NFR08 deadline. Never retry a definitive rejection as a new operation.
3. Publish committed events at least once using tenant and aggregate as ordering key. A crash after publish may duplicate messages. Consumers use event IDs and version checks, recovering gaps from authority. Issue a delivery intent before external dispatch. Verify signatures, timestamps and device ownership on callbacks. Record uncertain delivery separately from a verified receipt. BR14 governs retries.
4. Reject new writes when the primary is unavailable. Drain traffic on readiness loss. Pause dispatch on broker failure, retain durable backlog, alert on lag and bound admission before exhaustion. Isolate AI and notification outages. On recovery validate deletion tombstones, outcomes, ledger and outbox before reopening. Measure recovery against conditional NFR08 objectives.

## Decision register

Each decision is reversible only through review. Compatibility evidence and adoption blockers are in [P00](../planning/compatibility.md). Approver for every row is the project owner, pending.

| ADR and context | Recommendation and alternative | Security, performance and cost consequences | Verification and rollback |
|---|---|---|---|
| 001 service boundaries | Modular API with local calls over independent per-domain services initially | Fewer network credentials, hops and idle processes. Shared failure domain requires limits. | Contract and load tests AT13 AT18. Extract behind the same port only after measured need. |
| 002 authoritative allocation | One PostgreSQL transaction over cache locks or asynchronous compensation | Tenant-scoped integrity and fewer services. Hot writers serialize and WAL grows. | AT06 AT12 AT20 on real topology. Roll back optimization to the last proven lock protocol or stop writes. |
| 003 event delivery | Transactional outbox and deduplicated consumers over dual writes | Limits lost events at cost of storage, lag and replay permissions. | AT11 AT19 with broker and worker loss. Pause relay and resume from committed intents. |
| 004 identity boundary | OIDC plus server-side domain checks and scoped database roles over client claims | Extra verification latency and issuer dependency. Fail closed. No policy service adoption here. | AT01 AT02 AT09 AT15. Revoke affected scopes and restore prior reviewed policy. |
| 005 query layer | Parameterized SQL for critical transactions over implicit ORM write cascades | Explicit predicates and lock order, more review effort. Driver, pool and license unselected. | AT12 AT13 AT20. Restore prior reviewed query with compatible schema. |
| 006 distribution | Prove tenant-local keys on primary before Citus over immediate sharding | Avoids early distributed coordination and spend. Single hot tenant remains a limit. | Compare AT14 AT19 on approved topology. Keep authoritative single-primary path until migration and recovery proven. |

## STRIDE review

| Class | Boundary and failure | Required control | Verification and residual exposure |
|---|---|---|---|
| Spoofing | Forged tenant header, recycled guest proof or callback | Trusted identity, scoped challenge consumption, signed callback freshness | AT01 AT02 AT11. Compromised accounts require revocation. |
| Tampering | Changed quantity, stale move, replayed approval | Strict schemas, version checks, intent binding, atomic ledger and single-use consent | AT06 AT08 AT10 AT12. Reconcile privileged changes. |
| Repudiation | Staff override or replay without attribution | Protected actor, tenant, decision, reason, version and correlation audit | AT09 AT15. Review audit access and retention. |
| Information disclosure | Pooled context leak, cache collision, log or backup exposure | Transaction-local scope, restricted roles, private cache isolation, encryption and redaction | AT02 AT15 AT19. Verify restore before serving. |
| Denial of service | Hot slots, OTP floods, unbounded jobs and model calls | Layered quotas, bounded work, admission control, deadlines and independent kill switches | AT07 AT10 AT13 AT14. Measure false rejection and skew. |
| Elevation of privilege | Overbroad worker, suspended tenant or agent acting as admin | Default deny, scoped worker grants, reauthorize at commit, no arbitrary tools | AT02 AT09 AT10. Review grants after policy changes. |

Security owner review must cover secret injection and rotation, key compromise, incident contacts, token storage, session revocation, CORS and CSRF for cookie deployments, dependency advisories and audit access before implementation. Browser credentials require secure HttpOnly cookie handling if used, native tokens require OS-protected storage. No threat mitigation is verified by this document.
