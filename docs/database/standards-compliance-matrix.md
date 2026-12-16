# Database standards applicability and evidence • P01-02

**Pending source-edition verification and owner review.** This is a planning assessment dated 2026-12-16. It establishes neither implementation evidence nor formal conformity. The checks are project requirements derived from the [SRS](../requirements/srs.md), [quality targets](../requirements/nfr.md) and [approved rules](../requirements/business-rules.md). Scenario IDs refer to the [unrun acceptance matrix](../requirements/traceability.md).

## Source record and limits

- The [ISO catalogue](https://www.iso.org/standards.html) requires follow-up. Requests to ISO standard pages and the catalogue service returned HTTP 403. **All eight ISO references below have unverified editions, parts, amendment status and normative text.** The numbers identify subjects from the existing baseline. Do not infer current editions or clause requirements. Record exact applicable parts, publication dates, amendments, official URLs, access date and reviewer disposition before closing P01-02. Use authorized texts for any clause mapping.
- RFC Editor and IETF Datatracker requests returned HTTP 403. The linked IETF Tools bibliographic records verified identifiers, titles and publication months only. Check authoritative text, updates and errata before claiming protocol conformance.
- The IANA distribution and version endpoints were inaccessible (HTTP 403). The linked upstream tag identifies a review example. No runtime tzdb version has been selected or verified.

## Technical references

| Reference and source | Applicability and requirements | Phase and proposed reviewer | Verification and required evidence | Remaining limit |
|---|---|---|---|---|
| ISO/IEC 9075 | SQL semantics for constraints, transactions and queries. FR02 FR06 NFR01 NFR09 | P03/P05/P10 database | AT06 AT12 AT20 compare supported behavior with documented dialect exceptions. Retain constraint review, transaction traces and portability ADRs. | Identify relevant parts. Prove PostgreSQL and Citus behavior separately. |
| ISO/IEC 11179 | Metadata concepts for names, definitions, value domains and lineage. FR03 NFR07 NFR09 | P03 and every change, steward | AT20 compare dictionary against design and changes. Retain owner sign-off and missing-definition report. | Select relevant parts. No metadata registry product requirement. |
| ISO/IEC 25012 | Quality model for integrity, completeness, confidentiality and recovery. NFR01 NFR04 NFR08 NFR09 | P03/P05/P23 steward | AT12 AT15 AT19 AT20 measure the [quality rules](data-governance.md) and retain counts and exception resolutions. | Project thresholds do not establish coverage of the whole model. |
| ISO 8601 | Calendar and time representation across schedules and exports. FR03 FR04 BR02 BR08 | P03/P08/P09 API | AT04 compare date-only values and explicit instants across round trips. Archive boundary fixtures and contract review. | Select relevant parts and precision. Local recurrence also requires zone rules. |
| [RFC 3339](https://github.com/ietf-tools/relaton-data-rfcs/blob/main/data/RFC3339.yaml) 2002-07 | Offset-bearing API timestamps. FR04 FR08 BR02 | P03/P09 API | AT04 AT08 verify offset parsing, serialization, equivalent instants and invalid inputs. Keep contract vectors. | Canonical output, fractional precision and leap-second policy require contract review. |
| [RFC 9562](https://github.com/ietf-tools/relaton-data-rfcs/blob/main/data/RFC9562.yaml) 2024-05 | Conditional UUID interoperability. NFR02 NFR09 | P03/P05/P21 database | AT13 AT20 check version/variant and cross-runtime round trips. Retain uniqueness checks and write/index comparisons. | UUIDv7 remains proposed. IDs confer neither authority nor reliable business chronology. |
| [RFC 3629](https://github.com/ietf-tools/relaton-data-rfcs/blob/main/data/RFC3629.yaml) 2003-11 | UTF-8 across client, API, database and exports. FR03 NFR05 NFR09 | P03/P05/P08 API | AT16 AT20 round-trip multilingual data and reject malformed input. Keep encoding and export results. | Collation and normalization are separate decisions. Never silently transform secrets. |
| [IANA timezone database](https://github.com/eggert/tz/blob/2026f/NEWS) upstream 2026f | Location-zone recurrence and civil time changes. FR04 BR02 BR08 | P08/P09 and updates, scheduling | AT04 reject gaps, require offset for folds, preserve committed instants on zone change. Record client/server versions and before/after expansion. | Reconcile differing runtime releases and review future schedule changes. |

## Organizational references

These inform governance beyond the database. Applicability to an organization, jurisdiction or certification scope requires separate review. No named reviewer is assigned by this document.

| Reference | Applicability and requirements | Phase and proposed reviewer | Verification and required evidence | Remaining limit |
|---|---|---|---|---|
| ISO/IEC 27001 | Information security management and risk treatment. FR09 NFR04 | P02/P23 security | AT09 AT15 trace risks to owners, treatments and residual decisions. Retain scope and risk review. | Management-system boundary and approval outstanding. |
| ISO/IEC 27002 | Control guidance for least privilege, protected logs and pooled tenant context. FR02 FR09 NFR04 | P02/P03/P07 security | AT02 AT09 AT15 test denied roles, reused connections and redaction. Keep control mapping and sanitized results. | Select controls with threat review, including separate OWASP review. |
| ISO/IEC 27701 | Privacy management for guest proof, export, deletion and restored copies. FR01 BR11 BR16 NFR04 | P02/P03/P23 privacy | AT01 AT15 AT19 follow a verified request through downstream copies and restore. Retain inventory, deadlines, hold decisions and access audit. | Legal basis, jurisdiction, organizational roles and retention approval remain open. |
| ISO 22301 | Business continuity for booking and durable events. NFR03 NFR08 | P05/P20/P23 operations | AT14 AT19 compare incident timeline, loss, reconciled outcomes and drills against conditional recovery objectives. Keep continuity plan and drill report. | Deployment topology, budget and organizational impact analysis pending. |

## Project engineering gates

| Gate | Review and evidence | Limitation |
|---|---|---|
| [Normalization and integrity](normalization-integrity.md) | P03 database review, NFR09 AT20. Record candidate keys, dependencies, 3NF, BCNF exceptions, lossless decomposition and any controlled denormalization ADR. | No physical design accepted. |
| Atomicity and isolation | P03/P10–P13, FR02 FR06 NFR01 AT02 AT06 AT12. Prove scoped keys, rollback, replay and ledger reconciliation under races. | Locking, isolation and distributed support need real tests. |
| [Migration and performance](migration-performance.md) | P05 onward, NFR02 NFR07 NFR08 NFR09 AT13 AT18 AT19 AT20. Compare clean install and upgrades, drift, recovery, locks and comparable workload reports. | No migration or benchmark executed. |

At P03, affected changes and release, append evidence with source edition, applicable requirement or verified clause, rationale, accountable owner, design artifact, test ID, commit, result, date, limitations and reviewer. Record exclusions with rationale. A library claim or design plan alone cannot close verification.
