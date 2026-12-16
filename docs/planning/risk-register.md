# Risk register — v1.2.1
Probability is a qualitative planning estimate, not observed frequency. Owners are proposed accountable roles; actual assignment is pending. All risks open unless evidence closes them.
| Risk | Impact | Likelihood | Proposed owner | Closure evidence |
|---|---|---|---|---|
| Stack scope explosion | High | High | Architecture | Justified dependencies and staged profiles |
| Nest adapter pins affected Fastify 5.12.8 | High | High | API/security | Block adoption until patched resolution and negative tests per [P00](compatibility.md) |
| Nx compiler or Expo native version drift | High | Medium | Tooling | Align peer ranges and SDK manifest, verify frozen builds on each target |
| Citus/RLS/CDC incompatibility | High | Medium | Database | Compatibility matrix and approved real spike |
| Hot tenant/resource | High | High | Database | Skew/lock tests and topology decision |
| Sparse buckets/schedule race | Critical | High | Booking | Approved protocol and race tests |
| Queue/timed capacity sharing | Critical | High | Product/booking | Approved admission rules and invariant tests |
| Hold expiry/reschedule races | Critical | High | Booking | State transitions and concurrency evidence |
| Ledger/counter drift | Critical | Medium | Database | Atomic writes and reconciliation tests |
| Duplicate external notifications | Medium | High | Messaging | Dedup/retry/reconciliation evidence |
| AI injection/cost | High | High | AI/security | Scoped tools, adversarial eval and budget limits |
| Public repository secrets | Critical | Medium | Security | Secret checks and rotation procedure |
| 99.99% availability cost | High | High | SRE | Defined SLO and measured feasibility; no unsupported claim |
| Unverified recovery | Critical | Medium | SRE | Restore drill and measured RTO/RPO |
| Privacy obligations | High | Medium | Product/security | Retention and jurisdiction review |
| Codex environment limits | High | Medium | Engineering | Real service capability check; local/CI fallback |
| GitHub integration permissions | High | Low | Repository owner | Branch/commit/PR verified in v1.0; recheck as needed |
| No independent UAT | Medium | High | Product | Actual participants or disclosed limitation |
| Unknown production sizing | High | Medium | SRE | Deferred until workload evidence/deployment decision; not a development gate |
| Misleading benchmark comparison | High | High | Performance | Fixed workload, environment, repetitions and raw results |
Review risks at each milestone; record trigger, mitigation status, evidence and owner approval. No paid mitigation without approval.

Additional v1.2 risks (open): unsupported compliance claims (high impact; proposed owner security/governance; close with verified scope, editions and evidence); uncontrolled denormalization (critical; database owner; close with ADR, atomic reconciliation and tests); unsafe schema migration (critical; database owner; close with compatibility, rehearsal and recovery evidence). Likelihood is provisionally medium for each; actual owners pending.
