# Data governance and quality
ISO/IEC 25012 is a reference model; select applicable characteristics and measurable rules, not a certification claim. Proposed accountable roles: product data owner, engineering steward, security/privacy owner and operations custodian; actual assignments pending. Maintain dictionary, lineage (source→authoritative relation→projection/event), classification and quality rule register.
| Quality dimension | Proposed rule/evidence |
|---|---|
| Accuracy | Approved time/resource/identity rules; compare source and stored values |
| Completeness | Required attributes and valid null semantics; constraint tests |
| Consistency | Zero ledger/counter drift and orphan tenant relationships in controlled tests |
| Credibility | Verified identity and auditable source; no phone-only guest linking |
| Currentness | Define freshness SLI for availability/projections; stale data never authorizes writes |
| Accessibility | Authorized retrieval and usable exports; negative access tests |
| Compliance | Applicable obligations and evidence register; no blanket legal claim |
| Confidentiality | Zero cross-tenant disclosure in controlled tests; masking and role tests |
| Efficiency | Workload-based query/resource benchmarks |
| Precision | Document time precision, quantities and units |
| Traceability | Correlated booking changes, event IDs and audit lineage |
| Understandability | Dictionary, status definitions and ownership review |
| Availability | Defined SLI and failure tests |
| Portability | Document SQL extensions and export/restore compatibility |
| Recoverability | Actual restore and reconciliation; conditional NFR08 objectives |
Quality register: rule ID, owner, dataset, measurement/query, threshold, frequency, failure handling, evidence and exception expiry. Apply the approved NFR09 zero limits below. Other dimension-specific limits need review where unspecified. Quarantine invalid imports; never silently discard authoritative bookings. Monitor quality and reconcile after recovery.
Classify public/internal/confidential/restricted; customer contact, identity, device tokens and audit payloads require restricted handling as appropriate. Minimize collection; no medical records or payment data. TLS, encryption at rest, secret management, scoped DB roles, parameterized queries, transaction-local tenant context and tested RLS/pooling. Separate migration, identity, booking, availability, queue, event, audit and monitoring privileges; no frontend/AI DB credentials. Audit actor, tenant, action, target, result and correlation; redact secrets/PII, restrict access, protect against tampering.
Define purpose, lawful basis where applicable, retention, deletion/anonymization, export, legal holds, backup expiry and residency before personal data processing. No arbitrary retention periods or jurisdiction assumptions. Deletion must account for references, outbox, projections, logs and backups; restore must not resurrect deleted data without approved reconciliation. Owner approval for policies and access; document exceptions and incident response. ISO/IEC 27001/27002/27701 and ISO 22301 guide controls; organizational conformity remains unverified.

## Operational definition of NFR09

[Approved targets](../requirements/nfr.md) set zero tolerance for each count below. Record population size, evaluated count, exceptions by category and sanitized evidence. An empty or unexamined population cannot demonstrate a pass. Roles and checkpoint mapping are proposed for review.

| Rule | Population and violation count | Review point and required evidence |
|---|---|---|
| DQ01 | Mandatory relationships and tenant-bound references with absent or wrong-tenant targets, counted separately | Database reviewer, AT02 AT20 after migration and restore. Relationship audit and denial results. |
| DQ02 | Duplicate groups per declared unique key and records missing any mandatory field | Steward, AT20 on imports and upgrades. Key and completeness reports against the reviewed dictionary. |
| DQ03 | Invalid states or transitions and invalid intervals including reversed, empty or misaligned ranges | Booking owner, AT04 AT08 AT20 after lifecycle and boundary tests. Version histories and interval checks. |
| DQ04 | Negative or over-capacity counters and unexplained ledger differences per tenant, resource and interval including queue conversion | Booking owner, AT05 AT12 AT19 after race, replay and recovery tests. Allocation and partition reconciliation. |
| DQ05 | Unapproved differences from reviewed schema history and outstanding critical quality exceptions | Migration reviewer, AT18 AT20 before and after upgrade and at release. Drift report and exception log. |

Escalate discrepancies, block affected acceptance and require audited remediation and rerun. Never waive integrity or tenant boundaries. Link ownership and lineage to the [dictionary contract](database-standards.md). Apply [BR16](../requirements/business-rules.md) conditional retention targets, with deletion safeguards reconciled against BR17 duplicate prevention before restored access.
