# Progress — foundation v1.2.1
Status: P01-01 documentation complete. No implementation or runtime acceptance.
| Task | Status | Evidence / next action |
|---|---|---|
| Foundation v1.0 | Completed | PR #1 initial commit |
| Planning audit | Completed | Static review of 11 documents |
| Foundation v1.1 | Published | Approved audit corrections committed |
| Foundation v1.2 | Merged | PR #1 database standards and governance |
| Foundation v1.2.1 | Merged | PR #1 R01–R08 cleanup |
| 60-minute bounded autonomy policy | Approved | Documentation policy only |
| P00-01 | Merged in PR #3 | Decision process and capability checklist |
| P00-02 | Merged in PR #3 | [Core evidence, adoption blockers and schedule](docs/planning/compatibility.md) |
| P01-01 | Documentation complete | [Approved rules](docs/requirements/business-rules.md) and [quality targets](docs/requirements/nfr.md) linked to [acceptance scenarios](docs/requirements/traceability.md) |
| P01-02 | Conditionally accepted for planning | [Applicability matrix](docs/database/standards-compliance-matrix.md) and [quality rules](docs/database/data-governance.md) |
| P02-01 | Design documented | [HLD, LLD, decisions and threat review](docs/design/system.md). Approval and implementation evidence pending. |
| P03-01 and P03-02 | Review pending | [Schema design](docs/design/data.md), [transactions](docs/design/transactions.md) and [API](docs/design/api.md). P03-01F has no owner sign-off. |
| P04-01 | Draft | [Journeys and wireframes](docs/design/ux.md). Approval and device evidence pending. |
| P05–P27 | Pending | Implementation and validation after applicable gates |
| Hardware inventory / sizing | Deferred | Only revisit for measured workload or deployment need |
Record task ID, status (pending/approved/in progress/blocked/in review/done), dependencies, commit/PR, commands, results, skipped checks, risk and next action. No task is done without evidence. Branch protection, CI, approved pins, physical schema, API and provider choices remain unverified or pending.

For each autonomous session record batch approval, task IDs, actual timing if available, status, verification, performance evidence, commits/PR and blockers.

## SESSION-001 — 2026-12-16 UTC

User approved P00-01 → P00-02 only. First recorded check 07:43:12, planning checkpoint 07:46:36. Clean branch docs/session-001-compatibility from fetched main b904a9f. Scope and authorized Git actions covered planning edits, commit, branch push and draft PR. Files are README.md, PROGRESS.md, docs/planning/{compatibility,risk-register}.md and docs/requirements/traceability.md.

- Passed (exit 0) — git fetch origin main, gh pr view 1 --json state (merged), docker info, docker compose version, gh api repos/Christo33/slot-booking-platform/actions/workflows --jq .total_count (0 workflows).
- python /tmp/s1verify.py (temporary checker, exit 0) asserted 19 exact npm versions/licenses, Expo archive integrity and bundled versions, Nx TypeScript range, RN compiler and Nest Fastify pins. Reproduce from the matrix via curl -fsSL against each version endpoint and compare the listed fields. Reviewed tagged sources and advisory ranges. HTTP 403 on three documentation sites (curl exit 22). Missing PATH commands (127) include tsc, nx, podman, psql, adb and xcodebuild.
- git diff --check and local Markdown target checks passed (0). No install, executable spike, app tests, benchmarks, screenshots, hardware assessment or paid provisioning. No runtime or cost claims.
- Block adoption of affected Fastify, refresh Node and verify vendor support before bootstrap. Owner review pending. Roll back by closing the draft or reverting the documentation commit. Stop here. Recommend P01-01 after review and separate approval.

## SESSION-002 — Historical checkpoint before owner approval

2026-12-16 UTC, first recorded check 08:06:36, review checkpoint 08:10:03. User authorized requirements documentation, verification, commit, feature push and draft PR on docs/session-002-requirements only. Clean start. git fetch origin main and gh pr view 3 --json state,mergeCommit succeeded (0). PR #3 merged at expected 96506083ef295bbfbd247cffd25762487dd4c6c9. P00 adoption, licensing and security restrictions remain.

Changed README.md, PROGRESS.md, docs/planning/risk-register.md and docs/requirements/{brd,srs,business-rules,traceability}.md. Acceptance review covers 11 functional and 9 non-functional requirements. The outstanding decisions at that checkpoint were superseded by Batches 6A and 6B.

python /tmp/session002.py (temporary documentation checker) and git diff --cached --check passed (0). Compared unique SRS and matrix IDs with the baseline, checked all 17 decisions mapped, 20 unique proposed test IDs, table widths and 55 local links. No application tests, simulations, performance measurements, UI evidence or paid provisioning. Roll back by closing the draft or reverting the documentation commit.

## SESSION-003 • Requirements and standards review

2026-12-16 UTC, first check 10:05:08. Owner authorized Batches 6B–6D then P01-02, documentation, validation, commits and updates to docs/session-002-requirements and draft PR #4. Clean branch fast-forwarded to verified 29d6609. No merge to main.

P01-01 documentation passed at 10:08 UTC. Updated README, project specification, architecture policy references, testing strategy, progress, design gates, risk register, BRD, SRS, business rules, NFRs, traceability and performance protocol. Added scripts/check_requirements.py. The approved rules through configuration governance match 29d6609 exactly. Superseded recommendations remain in Git history.

- python3 scripts/check_requirements.py passed (0) after correcting a case-sensitive checker literal. 14 documents, 75 local links, 11 FR, 9 NFR, 17 BR, 20 AT and 10 workload profiles. python3 /tmp/review003.py (temporary staged diff and baseline comparison) and git diff --cached --check passed (0).
- No application, benchmark, UI, compliance or production evidence. No paid resources. SESSION-004 restores network parameters, manual accessibility checks and testing cadence. Detailed security checks remain subject to review. Preserve adoption, legal, security, topology and spending gates. Revert the documentation checkpoint to roll back.

P01-02 followed documentation checkpoint 9a9125b. At 10:12 UTC the applicability review covered 12 references and five measurable quality rules. Updated the standards matrix, database conventions, normalization, data governance, validator and this record. Source editions and owner review block completion. ISO, RFC Editor, Datatracker and IANA requests via curl -fsSL returned HTTP 403 even on retry. IETF Tools metadata for RFC 3339, 9562 and 3629 and upstream tz tag 2026f were accessible (0). No normative text or ISO edition verified.

python3 scripts/check_requirements.py passed (0) across 19 documents and 88 local links. python3 /tmp/check003_negative.py passed (0) with a clean control and eight rejected mutations in temporary copies. git diff --cached --check and git diff --check origin/main passed (0). No schema or runtime changes. Revert this documentation commit for rollback. Next, verify ISO parts and editions and obtain owner review before P02.

## SESSION-004 • Requirements and standards closure

2026-12-16 UTC, first check 12:35:14. Owner authorized documentation and validation updates on docs/session-002-requirements and draft PR #4. Clean local, fetched and PR heads matched 272d7a8. Reviewed P01-02 applicability and DQ01–DQ05 against NFR09. No threshold changes.

Updated the performance protocol with the approved Batch 6B network, manual accessibility and frequency details. The standards matrix records eight families, 14 base publications and seven changes. Direct ISO, IEC and national catalogue requests and ISO feed retrieval via curl returned HTTP 403 including retries. python3 /tmp/s004/compare.py (temporary snapshot comparison) passed (0) for 21 records across two ISO Open Data extracts and the matrix URLs. Publisher verification was outstanding at this checkpoint. No purchase or conformity claim.

python3 scripts/check_requirements.py and git diff --check passed (0). No application tests, performance measurements, UI evidence, infrastructure or spending. Revert the session documentation commits in reverse order for rollback.

Validation checkpoint 12:40 UTC. Extended scripts/check_requirements.py and retained scripts/test_check_requirements.py. Run python3 scripts/check_requirements.py and python3 scripts/test_check_requirements.py from the repository. Both passed (0) across 19 documents, 88 local links, all 20 requirement and scenario mappings, 17 business rules, 10 workload profiles, 12 references, five quality rules, five network profiles and seven triggers. The control passed and 18 mutations failed as intended in isolated temporary copies. git diff --check 272d7a8 and git diff --exit-code 272d7a8 -- docs/requirements passed (0). Documentation checks cannot verify publisher status. That checkpoint preceded conditional acceptance in SESSION-005.

## SESSION-005 • Planning acceptance

2026-12-16 13:08:58 UTC. Owner authorized P01-02 through P05 in dependency order with gated implementation. Clean requirements branch f269d54 matched draft PR #4. Owner conditionally accepted P01-02 based on the 21 catalogue records and reviewed quality rules. Updated this record, database standards and applicability matrix. Direct publisher confirmation moves to the relevant design reviews. No normative, legal, security, licensing, adoption or spending approval follows.

python3 scripts/check_requirements.py, python3 scripts/test_check_requirements.py and git diff --check origin/main passed (0). No runtime, UI or performance tests apply to this checkpoint. No expenditure. Revert the planning commit to restore the previous gate. Keep subsequent design work separate from PR #4.

### P02-01 • Design checkpoint

13:10 UTC. Separate docs/session-005-design branch from PR #4 at 64f7dd0. Added docs/design/system.md, linked ARCHITECTURE.md, expanded scripts/check_requirements.py and updated progress. python3 scripts/check_requirements.py and python3 scripts/test_check_requirements.py passed (0), including the clean control and 18 mutations. No runtime evidence, paid resources or UI changes. Owner decisions remain pending. Revert this checkpoint for rollback.

### P03 review checkpoint

13:16 UTC. Added docs/design/{data.md,transactions.md,physical.dot,api.md,openapi.yaml}, scripts/check_design.py and updated the negative-test fixture, traceability, standards matrix and progress. python3 scripts/check_design.py --schema /tmp/openapi005.json passed (0) against the [OAI 3.0.3 schema](https://github.com/OAI/OpenAPI-Specification/blob/3.0.3/schemas/v3.0/schema.json) using existing PyYAML and jsonschema. 33 relations, 35 explicit FKs and 26 operations. Graphviz dot -Tsvg rendered the ERD. python3 scripts/check_requirements.py passed. python3 scripts/test_check_requirements.py initially failed on missing YAML in its temporary fixture and passed after including YAML and DOT. No SQL or product tests, measurements or paid resources.

P03-01A–E and P03-02 are proposals. Owner approval, DDL review, real PostgreSQL/Citus compatibility spike authorization and evidence, permission review and publisher confirmation remain open. No change to authoritative requirements. Revert this checkpoint for rollback. Independent UX studies and governance checks can use approved FR/NFRs and existing docs without selecting a schema or starting application scaffolding.

### Independent P04-01 study

13:18 UTC. Added docs/design/{ux.md,wireframes.html,tokens.css}, scripts/check_wireframes.py and updated the documentation fixture and progress. python3 scripts/check_wireframes.py initially encountered Chromium local file navigation policy. Rendering the static HTML and CSS as in-memory content in offline mode passed (0) at 320, 390, 768 and 1280 CSS pixels plus 320 at 200% text. Verified three responsive panel layouts, no document overflow, navigation minimum height and Tab order. python3 scripts/check_requirements.py and python3 scripts/test_check_requirements.py passed (0). Static wireframes only. No application, device, WCAG, performance or UAT acceptance. Revert this draft to roll back. No expenditure.

### Independent P05-02 governance proposal

13:19 UTC. Branch ci/session-005-governance based on the design draft. Added .github/workflows/foundation.yml and scripts/scan_tracked.py. Updated CONTRIBUTING.md, compatibility evidence and progress. No settings changes. The local commands in CONTRIBUTING.md passed (0) including five synthetic secret detections and one clean control. Hosted execution and enforced required checks need separate confirmation. GitHub branch API reported main unprotected and no required checks. Actions permissions lookup returned HTTP 403. npm view initially failed with an unwritable default cache and succeeded with npm_config_cache=/tmp/npm005. The adapter still pins affected Fastify 5.12.8. No application or benchmark executed. No paid resources. Revert this checkpoint to remove the workflow proposal.

Application scaffolding is blocked by design and security review, separate repository settings approval, effective protection and required CI, and dependency gates. See draft PR #5 for design review. No automatic progression.

## SESSION-006 • Compatibility and merge gates

Owner authorized scoped design review, local disposable database testing, governance enforcement and ordered merges after acceptance. Initial heads matched PR #4 64f7dd0, #5 28ab7f8 and #6 c7fc864. Main at 9650608. The spike and review checkpoint uses test/session-006-compatibility from PR #6.

P02-01 is conditionally accepted as a design baseline. P04-01 journeys and responsive wireframes are accepted for foundation planning. Production security, accessibility and device testing remain. P03-01F and P03-02 remain pending full DDL and runtime authorization, failure and migration evidence. The [spike review](docs/design/compatibility-spike.md) records findings and commands. Publisher, legal, licensing and normative evidence requirements remain.

GitHub returned HTTP 403 to both branch protection PUT and ruleset POST with "Resource not accessible by integration". Branch and effective rules APIs confirmed main unprotected and zero rules. PR #6's push and PR Foundation checks succeeded at its current head. PR #4 at 64f7dd0 had zero check runs and zero commit statuses. Keep the PR stack intact until the required CI and enforcement path is available. No authorized-prerequisite merge or scaffolding has occurred.

Local checks passed for design, wireframes, requirements, negative documentation tests, secret screening and Git whitespace. PR #4's exact archived head passed its requirements validator and negative tests locally. Both Citus runs and actual version details are recorded in the spike review. No application tests or performance measurements. Revert this checkpoint to remove the test harness and evidence.

## SESSION-007 • CI bootstrap and adapter verification

PR #4 gained the unchanged reviewed Foundation workflow and scanner from PR #6 at fe713a8. Hosted push and PR Foundation checks passed on that head. PR #5 must be retargeted and checked against main after the first merge. GitHub still reports main unprotected with no effective rules at 9650608. Branch protection PUT returned HTTP 403, Resource not accessible by integration. No merges or application scaffolding. The governance requirement applies to both frontend and backend. Changing that sequencing would require an explicit roadmap change.

Reviewed PR #7 and preserved the prior PostgreSQL/Citus results without repeating the spike. Documented mandatory scope reset, role and transaction regressions. Verified NestJS 12.7.2 and Fastify 5.12.10 in a disposable probe. See compatibility notes for commands and scope. No application performance measurements.

## SESSION-008 • Isolated application foundation

Owner approved feature-branch P05-01 development from the reviewed stack before
main protection and prerequisite merges. The exception is documented in
CONTRIBUTING.md. The branch starts at PR #7 commit 2aff9c1. PR #4's later
fe713a8 adds the same workflow and secret scanner already present in the stack.
Integration and deployment gates remain.

DEV-01–DEV-06 implemented Nx/pnpm, strict TypeScript, the Nest/Fastify health
API, the Next and Expo shells, minimal shared contracts and validation, local
Citus configuration, and application CI. The API uses a real PostgreSQL query
for configured readiness. The web fetches it through a same-origin server
route, and the native shell accepts an explicit reachable API origin.
Authentication, booking and tenant administration are future work.

Node 24.24.0, pnpm 11.25.0, Nx 24.1.1, TypeScript 6.0.3, NestJS 12.7.2,
Fastify 5.12.10, Next 16.5.2, Expo 58.1.3, React Native 0.88.2, React 19.3.0,
and pg 8.22.0. The frozen workspace resolves one Fastify version. Dependency
audit identified two moderate and one low minimatch advisories in the Expo/Nx
dependency graph, with zero high or critical findings. No overrides or
advisory exclusions were added.

Frozen install, formatting, lint, all three type checks and builds, the five
HTTP/configuration tests with the local database, documentation validators,
contract checker and Chromium layout and keyboard checks passed locally.
Expo Metro returned packager-status:running. Android export produced a
1,497,525-byte Hermes bundle in the measured run. Native runtime,
physical-device results and mobile API round-trip evidence remain open.

DEV-07 local measurements used Linux x86-64, Node 24.24.0 and five visible CPUs.
The workspace build in one run took 21.65 seconds including pnpm overhead.
scripts/smoke_foundation.py measured the first HTTP response at 1,175 ms for
the built API and 1,001 ms for the built web server. Fifty sequential
loopback liveness requests had median 1.58 ms and p95 2.65 ms. The initial HTML
referenced 177,169 gzip-compressed bytes of JavaScript response bodies.
Measured process RSS was 107,524 kB for API and 142,744 kB for web.
These smoke measurements are separate from Brotli, production workload and
device acceptance.

## SESSION-009 • Foundation verification

PR #8 began at 1bc6612. Android launch is pending because this machine has no
ADB, emulator, sdkmanager, SDK directory, Android SDK environment variables,
USB device path or /dev/kvm. Android export remains the supported build check.
Native connectivity, resume, device startup and PSS await a device. Added a
reproducible native checklist in README.

The status moved to a server component with a standard refresh form. The
same-origin status route and page share the upstream readiness helper.
Chromium verified readiness, retry, keyboard navigation, five viewport/text
configurations and reload/retry with JavaScript disabled. The server waits up
to the existing 2.5-second upstream deadline when rendering the page.

| Production route measurement | Before, each of 3 runs | After, each of 3 runs |
|---|---|---|
| Requested JavaScript including framework and shared chunks | 116,817 bytes | 116,215 bytes |
| Inline scripts, measured together | 1,530 bytes | 1,558 bytes |
| Inclusive Brotli equivalent | 118,347 bytes | 117,773 bytes |

Local Linux x86-64, Node 24.24.0, Chromium 156.0.8078.79, Next 16.5.2.
Used one discarded warmup and three fresh Chromium contexts per production
build with the same real API and database. The measurement script collects all
initial requested script bodies and compresses each independently with Node
Brotli quality 11. It compresses the inline script text separately. This is a
Brotli-equivalent payload measurement rather than deployed transfer encoding.
The removed 602-byte status chunk accounted for the external reduction. The
React hydration chunk and Next router/shared chunk remained at 61,504 and
42,539 bytes. The inclusive result is 32,227 bytes below the 150,000-byte
budget. No NFR latency or device acceptance is claimed.

Backend now coalesces concurrent probes and keeps the 750 ms acquisition and
750 ms query limits. Invalid database configuration errors omit input values.
Unapproved origins receive no CORS allow header. Logs omit raw request paths.
Integration tests covered a stalled handshake with eight requests sharing
one connection, a real PostgreSQL startup outage, disconnect, recovery,
stalled query timeout, and pool and listener closure.

### Dependency review

Updated TypeScript ESLint 8.65.0 to 8.76.0 and refreshed resolution within
supported ranges. The ESLint and TypeScript ESLint paths now resolve patched
minimatch 11.0.13. Frozen install passed. Audit still reports zero high or
critical, two moderate and one low. No override or exclusion.

| Advisory | Remaining path and exposure | Remediation |
|---|---|---|
| GHSA-g3hv-75wg-m249 | Expo 58.1.3 → @expo/fingerprint 0.22.0 → minimatch 10.2.6. Glob-pattern amplification at optimization level 2 or above can consume build resources. No foundation HTTP endpoint passes user input to this tool. | Fix begins at minimatch 11.0.1. Wait for a supported Expo fingerprint dependency range that accepts the fixed major. |
| GHSA-c859-jr93-m5j4 | Same Expo toolchain path. Escaped patterns may match more or less than intended, affecting tool file selection. | Fix begins at 11.0.8, outside the current fingerprint range. |
| GHSA-3924-r96c-gp9w | Nx 24.1.1 pins minimatch 11.0.8. Crafted matcher keys can bypass cache weighting in tooling. | Fix begins at 11.0.10. Upgrade when a supported Nx release updates the exact pin. |

Remediation owner is the repository maintainer. Review upstream releases by
2026-12-23 and on the next toolchain upgrade. Treat untrusted build inputs as a
separate exposure from application HTTP traffic. Native evidence and
repository governance still gate P05 acceptance. P06 remains pending.

## SESSION-010 • Isolated registered authentication

Started at verified P05 head 49d94f0 under the narrow owner sequencing
exception in CONTRIBUTING.md. Keycloak 26.8.3 and PostgreSQL 18.7 ship as
digest-pinned local-only containers. Provider readiness, discovery and JWKS
passed. The dedicated role has no superuser, role creation, database creation
or replication permissions. Quarkus reported 29.149 seconds on first start
and 7.957 seconds after restart.

NestJS verifies RS256 access tokens with jose 6.3.1. Next uses openid-client
6.9.1 for confidential Code + PKCE, state, nonce and signature verification.
Chromium passed real sign-in, logout, same-origin enforcement, invalid state,
invalid nonce and Secure/HttpOnly/SameSite cookies. Local login including
browser automation was 535 ms in one run. A real public-client browser
protocol smoke passed PKCE, refresh and ID-token rejection. Its first protected
API request took 39.40 ms and 25 warm requests measured 0.83 ms median and
1.69 ms p95. This is loopback endpoint latency, separate from P05 liveness.

The native shell uses Expo AuthSession 58.0.20, SecureStore 58.0.4 and
WebBrowser 58.1.0. The native logic handles callback validation, cancellation,
expiry, refresh failure and local credential removal before provider logout.
Native runtime testing remains pending because no ADB, SDK, emulator or device
is available. BR11 guest OTP and linking remain open without any development
bypass. P05 and P06 acceptance, P07 authorization, governance and deployment
remain pending. Reviewed upstream Keycloak release and advisory records.
The workspace audit reported zero high or critical and the same two moderate
and one low minimatch findings documented above.

Additional local evidence used Node 24.24.0 and Linux x86-64. With a fresh
compiled API process the first protected request was 30.71 ms. Twenty-five
warm loopback requests had median 0.95 ms and p95 1.51 ms. The live Keycloak
container sample was 1.864 GiB. Chromium Brotli-equivalent route measurement
was 117,782 bytes in each of three fresh contexts after one warmup, compared
with 117,773 on P05. This is below 150,000 bytes. Android Hermes export was
1,606,192 bytes versus 1,497,501 on P05. One workspace build took 12.18 seconds
with a warm local toolchain cache. Build duration is a smoke observation.

## SESSION-011 • Guest email verification

P06 continued on the isolated authentication branch from e1cd9cb. Added the
BR11 PostgreSQL migration and a dedicated DML-only guest role. Email proofs
use keyed SHA-256 HMAC over tenant, challenge, destination digest and code.
Destinations are canonicalized ASCII email values. Application tables retain
destination and session digests and contain no plaintext OTP or address.
The transaction checks database time after taking a serialization lock,
counts attempts atomically, enforces destination and system/IP/tenant
windows and consumes one successful proof. No registered or tenant privileges
are derived. The absolute guest session expires after thirty minutes and
logout revokes it in PostgreSQL. Cleanup removes expired proofs, windows and
sessions. This locking design and transport are scoped to local evidence.

Mailpit 1.35.1 and PostgreSQL 18.7 ship as digest-pinned loopback containers.
Reviewed published Mailpit advisories against the pinned release. Nodemailer
10.6.7 sends actual SMTP with bounded waits and never retries an uncertain
delivery. Refusal and timeout consume the send quota. The capture inbox is
development-only and retains a bounded set of disposable messages. No paid
provider messaging occurred. The nominal path uses one SMTP attempt per
accepted initial verification, with resends bounded to three sends in any
rolling five-minute destination window. A successful session may have
required retries, so one smoke sample is not a provider-cost estimate.

Local tests confirmed exact expiry equality on the runtime eligibility
predicate, incorrect and expired codes, concurrent single use, resend races,
five attempts, destination mismatch, replay, timeout, cooldown, rolling cap
and session expiry/revocation. Chromium exercised guest email entry, actual
inbox OTP, origin rejection, secure cookies and revoked-cookie replay.
Mobile implements the same email flow and stores bound credentials in SecureStore.
Native execution remains pending. Registered callbacks claim the flow once
and discard completion if the flow was cancelled during the exchange.
The registered session store is still capped and process-local.

Observed one local SMTP request plus inbox capture in 112.5 ms, a two-request
verification race in 31.2 ms and session identity at 2.8 ms. Instrumentation
counted 13 database statements for an accepted request, 12 for one successful
verification and 1 for a session read. These are smoke observations under
loopback conditions. Capture latency includes the inbox query. Delivery
latency and pricing for external providers have not been measured.

Phone OTP, fresh-proof account linking, production delivery and production
session/abuse infrastructure remain pending. No P07 authorization or booking
changes. P05 and P06 acceptance and repository governance remain pending.

## SESSION-012 authentication reliability

Guest rate admission reads all shared scopes in one grouped query under the
existing PostgreSQL transaction lock. Initial requests skip the prior-challenge
lookup. Resends still check the prior ID and preserve broad rate charges before
destination admission. The integration suite validates revocation between two
independent NestJS instances sharing the same database and checks the original
expiry, concurrency, replay and delivery-failure cases. The Chromium test also
verified that a separate production API process accepted the guest credential
before web logout and rejected it afterward. CI runs that two-process check.
No DDL changed.

Native registered sessions serialize SecureStore operations so overlapping
reads use the rotated credential and queued logout clears it. A delayed
unauthorized response can clear only the credential it used. The logic test
exercises refresh overlap and logout ordering. The Keycloak Chromium public
client test exercised real PKCE and refresh. Native device execution remains
pending because Android SDK, ADB, emulator and connected devices were unavailable.

Verified with Node.js 24.24.0, pnpm 11.25.0 and loopback PostgreSQL 18.7,
Mailpit 1.35.1 and Keycloak 26.8.3. Frozen install, format, lint, type checks,
all 16 tests with local databases, Chromium registered and guest flows,
requirements, contracts and tracked secret screening passed. Use
`pnpm exec tsx --tsconfig apps/api/tsconfig.json --test apps/api/test/guest.test.ts`
against a fresh disposable fixture to reproduce SQL instrumentation. Three
runs each at 929fab0 and f23a166 produced 13 → 10 statements for an accepted
request, 12 → 10 for a successful verification and 1 → 1 for a session read.
Median loopback smoke times in milliseconds were 125.9 → 73.0 for request plus
SMTP capture, 19.2 → 25.5 for the concurrent verification pair and 2.7 → 2.9
for a session read. The first flow in each fresh fixture includes setup and
capture polling. These samples establish query counts and do not establish a
latency improvement or external email delivery performance.

An uncached Nx task build took 11.63 seconds with warm toolchain caches
(`EXPO_NO_TELEMETRY=1 CI=true pnpm exec nx run-many -t build --skip-nx-cache`).
The Android Hermes export was 1,611,369 bytes. The production home route
measured 117,781 JavaScript bytes in each of three fresh Chromium contexts
after one warmup with `scripts/measure_web_brotli.py`, including requested
framework chunks and inline JavaScript at Brotli quality 11. The 150,000-byte
target remains unchanged.

Trivy 0.77.0 scanned locally installed image OS packages using its GHCR
database snapshot updated 2026-12-18 01:19 UTC. The counts below are package
findings. They may repeat a CVE across related packages. The scan did not
assess runtime exploitability.

| Image | Manifest digest (SHA-256) | Critical / high / medium / low / unknown |
| --- | --- | --- |
| PostgreSQL 18.7 | `768da55bc59463b98ff61568830df30af8bd092a37cd58b96de65ce3ceb8b2a1` | 1 / 73 / 153 / 152 / 26 |
| Keycloak 26.8.3 | `d4b6ba7b426d96b94d4b47d631d6eaa435c86a4857785491522aec92c51bc222` | 0 / 1 / 29 / 32 / 0 |
| Mailpit 1.35.1 | `1f1a10999bb1ff72519f4d2693b1e08d878dd90f3beeb6abb5ecf1889f960721` | 0 / 3 / 6 / 3 / 0 |
| Citus 15.0 | `b6c0eedfe3fb7ec3d9d4567b816451738e28eea79df3c8a0b06728140fc6cf94` | 1 / 85 / 191 / 176 / 26 |

Reproduce with `trivy image --db-repository ghcr.io/aquasecurity/trivy-db:2 --image-src docker --scanners vuln --pkg-types os --format json IMAGE@sha256:DIGEST`.
Prioritize libxml2 CVE-2026-6653 in the Debian images and OpenJDK
CVE-2026-91403 in Keycloak, for which this snapshot listed no fixed package.
The Mailpit image reports BusyBox CVE-2026-124747 with Alpine fix 1.38.0-r12.
Security/tooling must review the vendor fixes and rescan supported candidate
digests before release acceptance. No image was replaced. The workspace
audit reported zero high or critical findings, two moderate minimatch
findings under Expo fingerprinting, and one low under Nx. Published Expo
fingerprinting 0.22.0 remains on minimatch 10 and Nx 24.1.1 pins 11.0.8.
No override was applied.

Account linking remains disabled. The approved transaction needs the tenant
principal and customer-profile mappings and a way to reconcile commitments.
The current temporary guest session contains neither a durable profile key
nor the destination binding needed to authorize consolidation, so the public
guest proof is not accepted for linking. Eligible isolated P07 mapping work
could use verified issuer and subject plus the approved tenant design after
owner authorization and dependency review. P05 and P06 acceptance remain
pending native-device execution, registered distributed sessions and
revocation, production delivery and abuse controls, phone verification,
account linking, image security and repository governance. Roll back this
batch by reverting its code commit. No stored data migration is required.
