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
| Recoverability | Actual restore and reconciliation; approved RTO/RPO |
Quality register: rule ID, owner, dataset, measurement/query, threshold, frequency, failure handling, evidence and exception expiry. Thresholds not yet approved except core correctness/security invariants. Quarantine invalid imports; never silently discard authoritative bookings. Monitor quality and reconcile after recovery.
Classify public/internal/confidential/restricted; customer contact, identity, device tokens and audit payloads require restricted handling as appropriate. Minimize collection; no medical records or payment data. TLS, encryption at rest, secret management, scoped DB roles, parameterized queries, transaction-local tenant context and tested RLS/pooling. Separate migration, identity, booking, availability, queue, event, audit and monitoring privileges; no frontend/AI DB credentials. Audit actor, tenant, action, target, result and correlation; redact secrets/PII, restrict access, protect against tampering.
Define purpose, lawful basis where applicable, retention, deletion/anonymization, export, legal holds, backup expiry and residency before personal data processing. No arbitrary retention periods or jurisdiction assumptions. Deletion must account for references, outbox, projections, logs and backups; restore must not resurrect deleted data without approved reconciliation. Owner approval for policies and access; document exceptions and incident response. ISO/IEC 27001/27002/27701 and ISO 22301 guide controls; organizational conformity remains unverified.
