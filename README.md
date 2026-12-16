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

## Application foundation development

This foundation is under review on an isolated feature branch. The UI exposes
workspace sections and verifies the real API connection. Booking, schedules,
authentication and tenant administration are subsequent features.

Use Node **24.24.0** and pnpm **11.25.0**.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm api
pnpm web
```

The API is on `http://127.0.0.1:4000` and web on `http://127.0.0.1:3000`.
`GET /live` confirms the HTTP process is responsive. `GET /ready` performs a real
query when `DATABASE_URL` is supplied and returns HTTP 503 on failure.
Without a configured database the response explicitly reports `not_configured`.
Set `DATABASE_REQUIRED=true` to require a database at startup. Use `API_PORT`,
`API_HOST`, `API_CORS_ORIGIN` and web server-side `API_ORIGIN` to configure local
networking. Bind to loopback by default.

For a real local database, set a unique `SLOT_LOCAL_DB_PASSWORD` and start the
digest-pinned Docker Compose service.

```sh
docker compose -f infrastructure/local/compose.yaml up -d --wait
scheme=postgresql
export DATABASE_URL="$scheme://slot_local:$SLOT_LOCAL_DB_PASSWORD@127.0.0.1:55432/slot_foundation"
export TEST_DATABASE_URL="$DATABASE_URL"
pnpm test
```

Use a URL-safe password for this example. The fixture contains an empty local
database and the publisher's Citus extension. It introduces no application
schema. The [distributed compatibility regressions](docs/design/compatibility-spike.md)
remain required for relevant changes.

For Metro use `pnpm mobile --localhost`. Set `EXPO_PUBLIC_API_ORIGIN` to an API
origin reachable from the native target before starting Metro or exporting the
bundle. The public variable is bundled into the app. Android emulators can use
host forwarding or a reachable host address. Using a LAN address on a physical
device requires intentionally binding the API to that interface. Never expose
the local database port remotely.

```sh
pnpm format
pnpm lint
pnpm typecheck
pnpm test
pnpm exec nx affected -t typecheck --base=origin/test/session-006-compatibility
pnpm build
python3 scripts/smoke_foundation.py
```

The build compiles the API, creates a Next production build and exports an
Android bundle. Use `python3 scripts/check_foundation_web.py` with local Chromium
and Playwright against a running web server. Native installation and device
validation are separate.
