# Standards alignment and evidence matrix
Planning status only. References are identified from engineering knowledge; full normative texts and current editions have not been verified. At P01-02 confirm official sources, editions, applicability, clauses where licensed/available and owner approval. Status: planned = design intent; pending = unresolved applicability/design; verified = scoped evidence reviewed (none today); not applicable requires rationale. No certification or formal conformity claim.
| Reference | Scope / project alignment | Required evidence | Status |
|---|---|---|---|
| ISO/IEC 9075 | SQL semantics and documented PostgreSQL extensions | DDL/query review, compatibility ADR and tests | Planned |
| ISO/IEC 11179 series | Metadata definitions and dictionary | Reviewed dictionary, ownership and lineage | Planned |
| ISO/IEC 25012 | Applicable data quality characteristics | Rule register, thresholds and measured results | Planned |
| ISO 8601 | Date/time representation | Timestamp and calendar contract tests | Planned |
| RFC 3339 | API timestamp profile | Offset/precision parsing and serialization tests | Planned |
| RFC 9562 | UUID format; v7 proposed | Generator compatibility, uniqueness and benchmark | Pending |
| RFC 3629 | UTF-8 | Encoding and round-trip tests | Planned |
| IANA tz database | Local scheduling zones (not ISO standard) | Zone/version and DST gap/fold tests | Planned |
| ISO/IEC 27001 | Organizational ISMS | Defined scope, risk treatment and governance evidence | Pending |
| ISO/IEC 27002 | Security control guidance | Applicable control mapping and security tests | Planned |
| ISO/IEC 27701 | Privacy management | Applicable scope, privacy lifecycle and governance evidence | Pending |
| ISO 22301 | Business continuity management | Continuity scope, recovery objectives and drills | Pending |
| Relational normalization | 3NF/BCNF review; engineering principle, not ISO certification | Dependencies, lossless decomposition and exception ADR | Planned |
| ACID/integrity | Transaction and constraint engineering | Concurrency, rollback, reconciliation and tenant tests | Planned |
| Migration/performance | Project engineering policy | Rehearsal, recovery and reproducible benchmark reports | Planned |
For each applicable row record source/edition, requirement or clause, applicability rationale, accountable owner, design artifact, test ID, commit, result/date, limitations and reviewer. Do not mark verified based on a plan or library claim. Review at P01-02, P03, each relevant change and release. Formal ISO certification, if ever sought, is separate organizational work and requires explicit approval.
