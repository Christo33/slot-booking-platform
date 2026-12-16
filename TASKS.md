# Task backlog
All tasks pending except repository read inspection. Dependencies follow phase order unless explicitly approved; each row is a planning work package to split into small PR-sized tasks before coding. Acceptance requires actual evidence, relevant tests, documentation and approval. No task automatically authorizes the next.
| ID | Task | Acceptance evidence |
|---|---|---|
| P00-01 | Inventory machine, OS, budget and environments | Measured resources and approved spending ceiling |
| P00-02 | Validate stack versions/licenses and Codex environment | Compatibility matrix, risks, real service smoke plan |
| P01-01 | Formalize requirements and business rules | Approved FR/NFR/RTM, queue sharing and hold policy |
| P02-01 | HLD/LLD, boundaries and threat model | ADRs, trust boundaries and mitigations |
| P03-01 | Physical schema and transaction design | DDL review, constraints, lock order, tenant keys, lifecycle |
| P03-02 | API and access matrix | OpenAPI contracts, roles and negative cases |
| P04-01 | UX and design system | Accessible screen flows and reusable tokens |
| P05-01 | Monorepo and real local environment | Reproducible build, web/mobile/API smoke |
| P05-02 | Git/CI foundation | Required checks, protected main, documented commands |
| P06-01 | Auth and guest verification | Real OIDC and negative tests |
| P07-01 | Tenant and policy enforcement | Cross-tenant denial tests |
| P08-01 | Catalog and schedule management | Authorized CRUD and real UI |
| P09-01 | Availability engine | Schedule/capacity correctness and cache tests |
| P10-01 | Atomic capacity reservation | Concurrent capacity invariant and rollback |
| P10-02 | Idempotency and booking UI | Same-key replay, changed payload conflict, real confirmation |
| P11-01 | Appointment lifecycle | Atomic reschedule/cancel and history |
| P12-01 | Holds and multi-resource | Expiry races and all-or-nothing allocation |
| P13-01 | Queue engine | Unique tokens, state transitions, admission policy |
| P14-01 | Outbox and Kafka | Broker outage/replay and inbox deduplication |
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
| P25-01 | Release candidate | Migration, rollback, smoke and UAT evidence |
| P26-01 | Operational lifecycle | Runbooks, retention, upgrades, retirement |
| P27-01 | Final documentation | Verified screenshots, architecture explanations and limitations |
## Task template
ID, requirement IDs, dependencies, scope/out of scope, affected files, risks, acceptance criteria, exact verification commands, evidence, rollback, documentation, approval. First executable task after planning review: P00-01. No implementation before design gates.
