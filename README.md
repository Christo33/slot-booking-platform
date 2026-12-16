# Slot Booking Platform
A planned reusable web and mobile scheduling platform for time-slot and queue-based reservations. The project targets secure multi-tenancy, configurable capacity, atomic resource allocation, reliable messaging and measurable performance with controlled operating costs.
**Status:** [Quality targets](docs/requirements/nfr.md) and business rules approved for planning. No implementation, deployment or benchmark results.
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
Start with the [business requirements](docs/requirements/brd.md) and [software requirements](docs/requirements/srs.md). Review the [owner decisions](docs/requirements/business-rules.md) alongside the [acceptance matrix](docs/requirements/traceability.md). The [P00 adoption gates](docs/planning/compatibility.md) remain active, including the vulnerable Fastify pin. Hardware assessment and sizing remain deferred.

## Database engineering
[Standards and conventions](docs/database/database-standards.md) · [Normalization and integrity](docs/database/normalization-integrity.md) · [Data governance and quality](docs/database/data-governance.md) · [Migration and performance](docs/database/migration-performance.md) · [Standards alignment matrix](docs/database/standards-compliance-matrix.md). These are design requirements, not certification or completed implementation.

## Development sessions
Codex follows AGENTS.md and TASKS.md with explicitly advance-approved 60-minute bounded task batches. Policy approval does not authorize application coding; planning gates and separate approval for major decisions, spending, merge and deployment remain in force.
