# Continuous performance engineering protocol

Start at P05 with build/API baselines and instrumentation; every applicable feature repeats the cycle: design → correctness/security → baseline → profile → one controlled optimization → retest → compare → document. P21 consolidates full validation. No hardware assessment prerequisite.

Before a run record commit, dependency versions, actual CPU/RAM/OS/container limits, topology, dataset seed/size, workload mix, concurrency/arrival rate, warmup, duration, cache state, network and measurement boundary. This is reproducibility metadata, not infrastructure sizing.

Measure attempted/admitted/successful/conflict/error/rate-limited requests separately; p50/p95/p99, throughput, CPU/RAM/GC/event loop, query plans/locks/WAL, cache hit/eviction, Kafka lag, job latency, payload, frontend bundle/LCP/INP/CLS, mobile startup/FPS/memory and AI tokens/tool latency. Use cost per successful operation with assumptions. Compare hot slot versus independent resources and balanced versus skewed tenants; distinguish concurrent active users from simultaneous requests.

Correctness gates: zero capacity violations, duplicate committed booking for same valid key, cross-tenant disclosures and ledger drift in controlled tests. Report all failures and skipped checks. For 10k attempts at capacity 10, at most 10 commits; exactly 10 only when sufficient valid requests reach the engine and no unrelated failure occurs. Test rate limits separately. Never weaken security or durability to improve numbers.

Benchmark matrix: UUIDv4/v7, index/no index, offset/keyset, sparse/eager, fixed/variable, single/multi-resource, cache/pooling, single/distributed, skew/hot queue, failover, optional SQL/JSONB/MongoDB. Select relevant experiments per task. Record hypothesis, baseline, profile, change, results, tradeoffs, regression decision and rollback. No fabricated metrics.

## Approved Batch 6B profiles

Use deterministic datasets and seeds with open-loop arrival rates. Report offered and achieved load and generator saturation. Run the [NFR02](../requirements/nfr.md) eligible booking check separately from mixed traffic.

| ID | Reads/s | Writes/s | Purpose |
|---|---|---|---|
| W01 | 10 | 1 | Low volume |
| W02 | 100 | 10 | Ramp |
| W03 | 1,000 | 100 | Ramp |
| W04 | 5,000 | 500 | Half target |
| W05 | 10,000 | 1,000 | Nominal target |
| W06 | Progressive | Progressive | Stress, 5min per level |
| W07 | Up to 2× | Up to 2× | Spike, 30s ramp, 2min spike, 5min recovery |
| W08 | 50% | 50% | Soak 8h, extended release soak 24h |
| W09 | Controlled | Controlled | Hot-resource contention under NFR01 |
| W10 | 50% | 50% | Failure injection and recovery |

Percentages and multipliers refer to W05. Smoke runs last 1–2min, routine regression 5min, standard load 5min warmup plus 15min measurement.

- Reads by request count — availability 60%, search 20%, history 15%, queue status 5%.
- Writes — direct booking 50%, hold acquisition 15%, confirmation 10%, cancellation 10%, reschedule 10%, queue join 5%. Seed valid prerequisites and respect BR03 and BR10.
- Vary warm, mixed and cold cache independently of balanced, 80/20 skewed, hot-tenant and hot-resource distributions. Record actual hit rates and traffic concentration.

## Acceptance and reporting

Run at least three comparable repetitions for acceptance comparisons. Keep conditions equivalent, record variance and investigate noise before deciding. Both absolute targets and regression gates must pass. Relative to the comparable baseline, allow at most P95 +5%, P99 +10%, successful throughput −5%, CPU, memory, I/O and cost each +10%, web bundle +5% within its absolute budget. Preserve commands, raw observations, configuration, resource usage, costs, reconciliation evidence and failed or skipped checks. Predeclare latency endpoints, timeout treatment, observation window and exclusions. Keep client and server measurements distinct.

## Evidence still needed before execution

The available approval record does not specify exact network profile parameters, complete manual accessibility procedures, full security verification checklist or additional automation frequencies. Recover or confirm these details before affected runs. Record bandwidth, delay, loss, device and usability start/end events. Include automated and manual accessibility evidence and real field data. Proposed manual checks include keyboard navigation, focus, screen reader announcements and error recovery.

Preserve [security verification](../../SECURITY.md), [test strategy](../../TESTING_STRATEGY.md) and [contribution cadence](../../CONTRIBUTING.md). Keep push lint, formatting, types, affected units and secret scans, PR integration, E2E, contracts, dependency/security and migration checks, and scheduled/release full, load, soak, chaos and recovery checks. These are requirements only. Deployment drill cadence is in NFR08.
