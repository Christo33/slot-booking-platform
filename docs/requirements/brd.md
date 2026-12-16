# Business requirements • P01-01

**Owner-approved business rules and quality targets.** The [project specification](../../PROJECT_SPECIFICATION.md) confirms scope. The [SRS](srs.md) and [acceptance matrix](traceability.md) define acceptance under [V1.0](business-rules.md) and the [quality baseline](nfr.md).

## Outcomes and stakeholders

| Business objective | User story | Success evidence for owner review |
|---|---|---|
| Reduce uncertainty for customers | As a registered customer or verified guest, I want to see eligible times or join a queue and know exactly what was confirmed, even after a lost response. | FR01, FR04, FR05, FR07, FR08. The customer can recover one authoritative result and distinguish a hold, a timed commitment and a queue position. |
| Protect scarce resources | As a provider, I want a service to secure every required resource for its full duration so competing requests cannot create an impossible appointment. | FR03, FR06, NFR01. Contention produces zero excess or partial allocations. Schedule edits surface conflicts. |
| Operate across organizations | As a tenant administrator, I want to manage memberships and access within my organization while protecting other tenants and private customer history. | FR02, FR09, NFR04. Authorized journeys succeed in both deployment modes and every forbidden access case is denied. |
| Keep customers informed and in control | As a customer, I want current reminders and optional assisted booking so I can act without delegating unrestricted authority. | FR10, FR11. Changed appointments invalidate stale reminders and unconfirmed agent actions have no effect. |
| Sustain service within approved costs | As an operator, I need observable failures and recoverable records. As a product owner, I need evidence of usability, capacity and operating cost before release. | NFR02, NFR03, NFR05–NFR09. Review comparable load, device, restoration, quality and cost reports against approved criteria. |

## Scope and constraints

The first complete release covers P0/P1/P2 incrementally across web and mobile. Include service and schedule management, fixed and variable durations, single and multiple resources, direct and held reservations, queue operations, lifecycle history, real notifications and controlled AI assistance. A queue token confirms FIFO admission without a guaranteed start or eventual service. Holds apply only to timed reservations.

Exclude payments, accounting, pricing features, recommendation engines and medical records. Optional messaging channels need separate adoption review. Hardware surveys and infrastructure sizing are outside this work.

Product owners decide policies and success thresholds. Security and privacy reviewers assess identity, data handling and access. Engineering and operations supply reproducible evidence. These responsibilities do not assign permissions or appoint individuals. No paid resource without approval. Preserve [technology and license gates](../planning/compatibility.md), including the vulnerable Fastify pin, and [security gates](../../SECURITY.md).

Acceptance requires recorded owner decisions, reviewed requirements and traceability. Product release separately requires real integration results, independent user acceptance and applicable [design gates](../planning/design-gates.md). No results are claimed here.
