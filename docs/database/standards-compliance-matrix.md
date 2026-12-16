# Database standards applicability and evidence • P01-02

**Owner accepted P01-02 conditionally for planning in SESSION-005.** This is a planning assessment dated 2026-12-16. It establishes neither implementation evidence nor formal conformity. The checks are project requirements derived from the [SRS](../requirements/srs.md), [quality targets](../requirements/nfr.md) and [approved rules](../requirements/business-rules.md). Scenario IDs refer to the [unrun acceptance matrix](../requirements/traceability.md).

## Source record and limits

### ISO catalogue evidence • accessed 2026-12-16

**Bibliographic cross-check.** The [ISO Open Data portal](https://www.iso.org/open-data.html), catalogue and national-body routes including EVS and ANSI were inaccessible from this environment (HTTP 403 on catalogue probes and both direct metadata feed formats). The links in the table identify official catalogue destinations from the records. Direct page contents were not verified.

Compared two independently hosted extracts of the same ISO Open Data source, the [Relaton records](https://github.com/relaton/relaton-data-iso/tree/36ec0f2766038c98d778851c27fea08074f9ffbe/data) ([10 December crawl](https://github.com/relaton/relaton-data-iso/blob/36ec0f2766038c98d778851c27fea08074f9ffbe/provenance.json)) and [11 November ISO Monitor snapshot](https://github.com/szkoleniaauditor-cmd/iso-monitor/blob/5dd094aff4d6660466fe64c499b440c719635f7e/state/iso_snapshot.csv). All 21 IDs, designations, editions, dates and stage codes agree. These are derivative records, not independent publisher attestations. A dash means no associated change identified in the extracts for that edition. At P03 design review confirm SQL, metadata, quality and time editions and changes directly with publishers. At affected security, privacy and continuity reviews confirm organizational references. Record official URLs, dates, changes and impact before design sign-off. Conditional planning acceptance does not waive these checks.

| Catalogue designation | Edition | Applicable subject | Amendment or corrigendum |
|---|---|---|---|
| [ISO/IEC 9075-1:2023](https://www.iso.org/standard/76583.html) | 6 | SQL framework | [Cor 1:2026](https://www.iso.org/standard/93690.html) |
| [ISO/IEC 9075-2:2023](https://www.iso.org/standard/76584.html) | 6 | SQL foundation | [Cor 1:2026](https://www.iso.org/standard/93691.html) |
| [ISO/IEC 9075-11:2023](https://www.iso.org/standard/76586.html) | 5 | Information and definition schemas for metadata checks | [Cor 1:2026](https://www.iso.org/standard/93695.html) |
| [ISO/IEC 11179-1:2023](https://www.iso.org/standard/78914.html) | 4 | Metadata framework | — |
| [ISO/IEC 11179-3:2023](https://www.iso.org/standard/78915.html) | 4 | Registry common facilities | [Amd 1:2026](https://www.iso.org/standard/89914.html) item mapping |
| [ISO/IEC 11179-4:2004](https://www.iso.org/standard/35346.html) | 2 | Data definitions | — |
| [ISO/IEC 11179-5:2015](https://www.iso.org/standard/60341.html) | 3 | Naming principles | — |
| [ISO/IEC 11179-31:2023](https://www.iso.org/standard/78925.html) | 1 | Data specification registration | — |
| [ISO/IEC 25012:2008](https://www.iso.org/standard/35736.html) | 1 | Data quality model | — |
| [ISO 8601-1:2019](https://www.iso.org/standard/70907.html) | 1 | Basic date/time rules | [Amd 1:2022](https://www.iso.org/standard/81801.html) technical corrections |
| [ISO/IEC 27001:2022](https://www.iso.org/standard/82875.html) | 3 | Security management | [Amd 1:2024](https://www.iso.org/standard/88435.html) climate action changes |
| [ISO/IEC 27002:2022](https://www.iso.org/standard/75652.html) | 3 | Security controls | — |
| [ISO/IEC 27701:2025](https://www.iso.org/standard/85819.html) | 2 | Privacy management | — |
| [ISO 22301:2019](https://www.iso.org/standard/75106.html) | 2 | Continuity management | [Amd 1:2024](https://www.iso.org/standard/88412.html) climate action changes |

**Applicability** below is a project assessment. Other SQL and metadata parts and extended date forms are outside the current mapping unless a design needs them. Assess the management amendments at organizational scope. **Normative conformity** requires authorized texts, clause-level analysis and evidence. **Certification** requires a separate formal assessment within a declared scope. Neither has been established.

### Other sources

- RFC Editor and IETF Datatracker requests returned HTTP 403. The linked IETF Tools bibliographic records verified identifiers, titles and publication months only. Check authoritative text, updates and errata before claiming protocol conformance.
- The IANA distribution and version endpoints were inaccessible (HTTP 403). The linked upstream tag identifies a review example. No runtime tzdb version has been selected or verified.

## Technical references

| Reference and source | Applicability and requirements | Phase and proposed reviewer | Verification and required evidence | Remaining limit |
|---|---|---|---|---|
| ISO/IEC 9075 | SQL semantics for constraints, transactions and queries. FR02 FR06 NFR01 NFR09 | P03/P05/P10 database | AT06 AT12 AT20 compare supported behavior with documented dialect exceptions. Retain constraint review, transaction traces and portability ADRs. | Review the listed corrigenda. Prove PostgreSQL and Citus behavior separately. |
| ISO/IEC 11179 | Metadata concepts for names, definitions, value domains and lineage. FR03 NFR07 NFR09 | P03 and every change, steward | AT20 compare dictionary against design and changes. Retain owner sign-off and missing-definition report. | Confirm dictionary mapping. No metadata registry product requirement. |
| ISO/IEC 25012 | Quality model for integrity, completeness, confidentiality and recovery. NFR01 NFR04 NFR08 NFR09 | P03/P05/P23 steward | AT12 AT15 AT19 AT20 measure the [quality rules](data-governance.md) and retain counts and exception resolutions. | Project thresholds do not establish coverage of the whole model. |
| ISO 8601 | Calendar and time representation across schedules and exports. FR03 FR04 BR02 BR08 | P03/P08/P09 API | AT04 compare date-only values and explicit instants across round trips. Archive boundary fixtures and contract review. | Confirm precision and canonical representation. Local recurrence also requires zone rules. |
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

## P03 review evidence • SESSION-005

The [dictionary and normalization assessment](../design/data.md), [transaction and permission proposal](../design/transactions.md) and [API contract](../design/api.md) are design evidence only. The physical diagram check resolves declared FK targets. It cannot prove SQL, isolation or migration behavior. Publisher verification deferred from P01-02 remains required at affected reviews. See PROGRESS.md for commands. AT02, AT04, AT06, AT12, AT15 and AT18–AT20 remain unrun. Owner review pending.
