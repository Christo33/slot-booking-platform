# Slot Booking Platform
A planned reusable web and mobile scheduling platform for time-slot and queue-based reservations. The project targets secure multi-tenancy, configurable capacity, atomic resource allocation, reliable messaging and measurable performance with controlled operating costs.
**Status:** Foundation v1.2.1 merged; automation-first policy revision in review; application implementation not started. No application, deployment or benchmark results are available yet.
## Documentation
- [Project specification](PROJECT_SPECIFICATION.md): requirements and acceptance criteria.
- [Architecture](ARCHITECTURE.md): proposed stack, database, request flows, messaging and AI boundaries.
- [Development roadmap](DEVELOPMENT_PLAN.md): SDLC phases and visible deliverables.
- [Task backlog](TASKS.md) and [progress](PROGRESS.md): implementation tracking.
- [Contribution workflow](CONTRIBUTING.md), [testing strategy](TESTING_STRATEGY.md), [cost policy](COST_POLICY.md) and [risk register](docs/planning/risk-register.md).
## Engineering approach
Incremental vertical slices, real integrations, transactional correctness, least privilege, repeatable tests and reproducible measurements. PostgreSQL is the proposed booking authority; caches and asynchronous delivery cannot override committed capacity. The planned web/mobile clients use Next.js and React Native with NestJS APIs. Distributed infrastructure and optional components are validated before adoption.
Setup commands, actual screenshots, API examples and benchmark reports will be added when verified. Technical documentation will explain what each technology does, why and where it is used, internal operation, alternatives, failure behavior, real-world applicability, tests and measured tradeoffs. No unsupported production-scale claims.

## Planning gates
[Decision gates and documentation roadmap](docs/planning/design-gates.md) · [Business rules](docs/requirements/business-rules.md) · [Traceability](docs/requirements/traceability.md) · [Compatibility and environments](docs/planning/compatibility.md) · [Performance protocol](docs/testing/performance-protocol.md) · [Security governance](SECURITY.md).
Start with P00-01 software compatibility planning. Hardware inventory and infrastructure sizing are deferred; record the actual execution environment whenever measuring performance.

## Database engineering
[Standards and conventions](docs/database/database-standards.md) · [Normalization and integrity](docs/database/normalization-integrity.md) · [Data governance and quality](docs/database/data-governance.md) · [Migration and performance](docs/database/migration-performance.md) · [Standards alignment matrix](docs/database/standards-compliance-matrix.md). These are design requirements, not certification or completed implementation.

## Development sessions
Codex follows AGENTS.md and TASKS.md with explicitly advance-approved 30-minute bounded task batches. Policy approval does not authorize application coding; planning gates and separate approval for major decisions, spending, merge and deployment remain in force.

Routine verification uses reusable automated tests and CI, with AI focused on implementation and targeted failure diagnosis. Automation setup begins at P05; no application or CI implementation yet.
