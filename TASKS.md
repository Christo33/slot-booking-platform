# Task backlog
Foundation v1.2.1 is a documentation review baseline; implementation tasks remain pending. Dependencies follow phase order unless explicitly approved; each row is a planning work package to split into small PR-sized tasks before coding. Acceptance requires actual evidence, relevant tests, documentation and approval. No task automatically authorizes the next unless both are explicitly included in the same advance-approved batch and dependencies are satisfied.
| ID | Task | Acceptance evidence |
|---|---|---|
| P00-01 | Software compatibility and development-first planning | Version/license validation plan, decision gates, environment capability checklist |
| P00-02 | Validate core stack and Codex environment; schedule later adoption checks | Core compatibility evidence and phased validation matrix; defer hardware sizing |
| P01-01 | Formalize requirements and business rules | Approved FR/NFR/RTM, queue sharing and hold policy |
| P02-01 | HLD/LLD, boundaries and threat model | ADRs, trust boundaries and mitigations |
| P03-01 | Physical schema and transaction design | DDL review, constraints, lock order, tenant keys, lifecycle |
| P03-02 | API and access matrix | OpenAPI contracts, roles and negative cases |
| P04-01 | UX and design system | Accessible screen flows and reusable tokens |
| P05-02 | Git/CI governance bootstrap | Protected main, initial documentation/secret checks, required checks and documented commands |
| P05-01 | Monorepo and real local environment | Reproducible build, web/mobile/API smoke; extend CI to actual application checks |
| P06-01 | Auth and guest verification | Real OIDC and negative tests |
| P07-01 | Tenant and policy enforcement | Cross-tenant denial tests |
| P08-01 | Catalog and schedule management | Authorized CRUD and real UI |
| P09-01 | Availability engine | Schedule/capacity correctness and cache tests |
| P10-01 | Atomic reservation, idempotency and outbox | Concurrent capacity invariant, replay and rollback in one transaction |
| P10-02 | Booking UI integration | P10-01 API and all gates passed; real confirmation, replay and conflict handling in clients |
| P11-01 | Appointment lifecycle | Atomic reschedule/cancel and history |
| P12-01 | Holds and multi-resource | Expiry races and all-or-nothing allocation |
| P13-01 | Queue engine | Unique tokens, state transitions, admission policy |
| P14-01 | Outbox relay and Kafka | Existing transactional outbox, broker outage/replay and inbox deduplication |
| P14-02 | BullMQ jobs | Crash recovery and expiry reconciliation |
| P15-01 | Notification delivery | Real device/email delivery and preferences |
| P16-01 | Reliability controls | Rate limits, overload and dependency failures |
| P17-01 | Distributed DB | Shard skew, pooling, replica and failover evidence |
| P18-01 | Deployment and scaling | Reproducible cluster and measured scaling |
| P19-01 | Controlled AI tools | Confirmation, authorization, cost and adversarial evals |
| P20-01 | Observability and SRE | Real traces, metrics, alerts and SLO definitions |
| P21-01 | Benchmark suite | Reproducible baseline and comparison |
| P22-01 | Device optimization | Actual device/bundle metrics |
| P23-01 | Security and recovery | Threat tests, restore drill, RTO/RPO measurements |
| P24-01 | Cost analysis | Cost per successful operation and resource profiles |
| P26-01A | Pre-release operational readiness | Approved runbooks, retention, upgrade and retirement plans |
| P25-01 | Release candidate | P26-01A complete; migration, rollback, smoke and UAT evidence |
| P26-01B | Post-release operational lifecycle | Maintain runbooks, execute approved upgrades and lifecycle procedures |
| P27-01 | Final documentation | Verified screenshots, architecture explanations and limitations |
## Task template
ID, requirement IDs, dependencies, scope/out of scope, affected files, risks, acceptance criteria, exact verification commands, evidence, rollback, documentation, approval. First executable task after planning review: P00-01. No implementation before design gates.

## Explicit dependency gates
P00-01 → P00-02 → P01-01 → P01-02 → P02-01 → P03-01/P03-02 → P04-01 → P05-02 → P05-01. P00-02 validates core dependencies and schedules later checks; each later technology must pass its own compatibility gate before adoption, with early Citus design validation retained. P03 requires approved affected business rules, tenant keys and Citus compatibility design; executable compatibility spikes require separate approval. P06/P07 before protected endpoints; P08/P09 before P10. P10-01A–J below are internal work packages, not independently exposed production features. P11/P12/P13 require booking invariants and approved lifecycle/queue rules. P14 consumes the outbox created in P10. P15 requires event/job contracts. P17 validates distributed behavior already designed for; P25 requires all release gates including P26-01A; P26-01B follows release and does not block it. Independent tasks may run in parallel only with explicit dependency review.
| Subtask | Scope | Acceptance evidence |
|---|---|---|
| P10-01A | Transaction design | Approved lock order, state machine and failure cases |
| P10-01B | Capacity constraints | Migration and invariant tests |
| P10-01C | Allocation repository | Atomic multi-bucket rollback |
| P10-01D | Idempotency | Concurrent replay, mismatch and retry tests |
| P10-01E | Domain service | Booking state and authorization boundaries |
| P10-01F | Outbox persistence | Same transaction, rollback and event identity |
| P10-01G | Concurrency suite | Capacity, deadlock, retry and reconciliation evidence |
| P10-01H | Authorized booking API implementation | A–G passed, auth, replay/conflict and contract tests; no public exposure until applicable I–J gates pass |
| P10-01I | Performance baseline | Repeatable workload and profile evidence |
| P10-01J | Documentation/review | Traceability, actual results and approved PR |
## Executable task contract
```yaml
task_id:
requirement_ids: []
status: pending
dependencies: []
objective:
scope:
out_of_scope:
allowed_files: []
acceptance_criteria: []
verification_commands: []
security_checks: []
performance_checks: []
cost_impact:
rollback_plan:
documentation_updates: []
approval_required: true
batch_id:

```
Populate fields with concrete values before implementation; blank template is not authorization. Batch approval satisfies routine task approval for explicitly listed IDs only. Split broad work packages just in time. P00-01 is the next planning task, not a hardware survey.

## Database standards work packages (v1.2)
These are planning work packages, pending separate task approval; no application code authorized.
| ID | Scope | Acceptance evidence |
|---|---|---|
| P01-02 | Standards applicability and quality requirements | Reviewed matrix, source editions, scope, measurable quality rules |
| P03-01A | Logical model and normalization | Candidate keys, dependencies, 3NF/BCNF analysis and justified exceptions |
| P03-01B | Physical model and dictionary | Types, naming, constraints, tenant keys, Citus compatibility plan |
| P03-01C | Integrity and concurrency | State machines, lock order, invariants, reconciliation and negative tests planned |
| P03-01D | Governance and permissions | Classification, retention, ownership, access matrix and audit design |
| P03-01E | Migration and performance design | Expand/contract, recovery, workload and benchmark plan |
| P03-01F | Design review | Standards matrix evidence, ADRs and owner approval |
P01-02 precedes P03 review; P03-01A–F refine P03-01, not new parallel implementation. P03-02 API contracts must agree with dictionary and timestamp rules. P05 establishes actual migration checks. Every DB task updates relevant evidence.

## Session batch contract
Record batch ID, explicit task IDs, dependency order, objective, scope/out of scope, allowed files/branch, acceptance checks, permitted Git actions, 30-minute target, approval reference and stop conditions. Record actual start/end if available, completed/blocked/unfinished tasks and evidence. Do not include tasks whose design or mandatory approval gates are unresolved. Policy approval is not batch approval.

Each implementation batch specifies affected automated checks, mandatory broader checks, CI evidence and pending-check handling. Keep scope small enough for the 30-minute target; do not mark tasks done before required results are available.
