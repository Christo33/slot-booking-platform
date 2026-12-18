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

### Native Android smoke on a machine with an SDK and device

Run the API locally, then verify a connected Android target and set up USB
forwarding. Use a development build that permits loopback HTTP or provide a
device-trusted HTTPS API origin.

```sh
adb devices -l
adb reverse tcp:4000 tcp:4000
export EXPO_PUBLIC_API_ORIGIN=http://127.0.0.1:4000
pnpm --filter @slot/mobile exec expo run:android --device
adb shell am start -S -W -n com.slotbooking.foundation/.MainActivity
adb shell dumpsys meminfo com.slotbooking.foundation
```

Check all three navigation sections and the connectivity message. Stop the
local API and retry to verify unavailability. To exercise timeout, point a
development build at a controlled local listener that accepts a connection
without replying. Restore the healthy endpoint and retry. Background via
`adb shell input keyevent KEYCODE_HOME`, relaunch without force-stop, then
verify selection persists and retry reports current connectivity. Capture
`TotalTime` from three cold launches and process PSS after the UI settles.
Record the device, Android version, build type and network route. Expo export
and Metro results are separate evidence.

For the web budget, build and start Next in production, then run
`python3 scripts/measure_web_brotli.py http://127.0.0.1:3000` with Chromium,
Playwright, Node and a running API. The script reports three cold browser
contexts after one warmup and applies a 150,000-byte inclusive Brotli-equivalent
budget.

### Keycloak development authentication

Use the following local-only stack. Bootstrap a disposable identity for the
browser smoke. Keep the generated directory private and outside the checkout.

```sh
python3 scripts/setup_local_identity.py /tmp/slot-auth-local --test-user
docker compose --env-file /tmp/slot-auth-local/.env -p slot-auth-local -f infrastructure/local/identity/compose.yaml up -d --wait
set -a
. /tmp/slot-auth-local/.env
set +a
pnpm api
```

Source the same environment in another terminal and run `pnpm web`. Open
`http://127.0.0.1:3000/account` using the same host as configured. The local
realm issuer is `http://127.0.0.1:8180/realms/slot`. API identity is
`GET /v1/identity/me` with a verified `slot-api` access token. The fixtures do
not contain deployed accounts. Use the generated test credentials locally.
Stop both app processes and use the same Compose command with `stop` to stop
only the identity service and its database.

The local Compose binds the provider to loopback and uses a dedicated PostgreSQL
database. Set HTTPS origins and issuer for production environments with vetted
secrets, production Keycloak configuration and a reviewed shared web session
store. The local in-memory session store is process-scoped and capped.
Secure HttpOnly cookies remain enabled on localhost. Cleartext OIDC is allowed
only for explicitly configured loopback development origins. Web sessions
expire at the access token deadline or five minutes, whichever comes first.

For Chromium use `python3 scripts/check_auth_web.py` and
`python3 scripts/check_public_oidc.py` with Playwright, Chromium and the sourced
fixture environment. Generate a separate fixture with
`--test-user --test-token-seconds 20` to exercise expired-session replay. A
physical native development build uses the `slotbooking` URL scheme. Set
`EXPO_PUBLIC_AUTH_ISSUER` and `EXPO_PUBLIC_API_ORIGIN`. For USB development,
reverse both ports 8180 and 4000 with ADB and set
`EXPO_PUBLIC_AUTH_LOOPBACK_HTTP=true`. Release builds require HTTPS. Complete
native-device verification before approval.

Identity responses include only issuer and subject. Tenant membership,
authorization and BR11 guest verification are separate tasks.

### Local BR11 guest email verification

The isolated guest stack uses PostgreSQL and Mailpit, with ports published only
on loopback. Mailpit captures real SMTP messages and has no external relay.
Use disposable addresses. Captured messages contain test codes and age out
after one hour. Keep the inbox private.

```sh
python3 scripts/setup_local_guest.py /tmp/slot-guest-local
docker compose --env-file /tmp/slot-guest-local/.env -p slot-guest-local -f infrastructure/local/guest/compose.yaml up -d --wait
set -a
. /tmp/slot-guest-local/.env
set +a
pnpm api
```

Source the guest environment in the web terminal and run `pnpm web`.
To run registered login in the same processes, also load the Keycloak
environment there. Open `http://127.0.0.1:3000/guest` and read the disposable
message at `http://127.0.0.1:8025`. The guest API shares the app port and uses
the generated tenant scope. Use the same Compose command with `stop` to stop
the fixture. The initialization migration runs only against a fresh named
volume. Keep different fixtures in distinct projects and preserve their
generated variables together. Use a fresh fixture for repeated integration
runs so earlier sends do not consume the test IP's rolling quota.

For real transaction tests, use the disposable guest database owner, never an
application or production administrator. Keep the connection string private.

```sh
scheme=postgresql
export GUEST_TEST_ADMIN_URL="$scheme://postgres:$SLOT_GUEST_DB_ADMIN_PASSWORD@127.0.0.1:55433/slot_guest"
pnpm exec tsx --tsconfig apps/api/tsconfig.json --test apps/api/test/guest.test.ts
python3 scripts/check_guest_web.py
```

To exercise cross-process logout, start a second API with the same guest
environment on a different loopback port and set `GUEST_TEST_PEER_ORIGIN`
to its origin when running the Chromium check.

Mobile development builds can set `EXPO_PUBLIC_GUEST_TENANT_ID` to the
fixture tenant, `EXPO_PUBLIC_API_ORIGIN` to the API and
`EXPO_PUBLIC_GUEST_LOOPBACK_HTTP=true` for USB-forwarded loopback HTTP.
Device verification remains pending. Phone delivery and account linking
are disabled. Linking needs tenant-local principal and customer-profile
mapping before operation-bound proof can authorize consolidation. The
isolated implementation uses one configured tenant and
a database serialization lock. Production tenant scope resolution, ingress
actor attribution, durable abuse policy, trusted delivery and session
infrastructure require separate review.
