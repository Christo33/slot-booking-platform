# Risk register
| Risk | Impact | Mitigation / verification |
|---|---|---|
| Stack scope explosion | High | Modular boundaries, justified dependencies, phased real profiles |
| Unknown hardware/budget | High | P00 inventory and spending approval |
| Citus/RLS/CDC incompatibility | High | Version matrix and real integration spike |
| Hot tenant/resource | High | Skew and contention tests; evaluate dedicated topology |
| Sparse buckets and schedule races | Critical | Version/lock protocol and concurrency tests |
| Queue/timed capacity sharing | Critical | Approve admission policy before schema |
| Hold expiry and reschedule races | Critical | Deterministic locks and conditional transitions |
| Ledger/counter drift | Critical | Atomic writes and reconciliation |
| Duplicate external notifications | Medium | Durable intents, deduplication, provider limits and reconciliation |
| AI prompt injection/cost | High | Scoped tools, confirmation, budgets and adversarial tests |
| Public repository secrets | Critical | Secret scanning, no credentials, rotation policy |
| 99.99% availability cost | High | Define SLO and measure; no annual claims from short tests |
| Unverified recovery | Critical | Restore drills and measured RTO/RPO |
| Legal/privacy obligations | High | Data minimization, retention and jurisdiction review |
| Codex environment limits | High | Validate real services, use local/CI when needed |
| GitHub integration write permissions | High | Branch creation verified; verify commit and PR publication |
| No independent UAT | Medium | Recruit actual participants or disclose limitation |
