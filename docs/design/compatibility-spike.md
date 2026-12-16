# SESSION-006 • Database compatibility and review evidence

Run the isolated compatibility harness from the checkout root with Bash and Docker. Use a publisher image pinned by digest. The harness creates an internal Docker network and three disposable containers with no published ports. Trust authentication is confined to this test network. The exit trap stops and removes the containers and their anonymous volumes, then removes the network.

```sh
docker pull citusdata/citus:14.1
bash scripts/spikes/citus.sh citusdata/citus@sha256:100bb457c798d7b50de1ece819fad7109744c0ed812dc63fb76a90e99767602f
```

The publisher tag `14.4.1` returned manifest unknown. The tested fallback reports PostgreSQL 18.4 and Citus 14.1.0. GitHub lists Citus 15.0.0 with PostgreSQL 19 support. This is a version-specific compatibility check. No production version is selected. PostgreSQL uses the PostgreSQL License and [Citus 14.1.0](https://github.com/citusdata/citus/blob/v14.1.0/LICENSE) uses AGPLv3. Distribution and use require the existing licensing review.

Worker tests established that a role without LOGIN cannot open the remote connection. After granting LOGIN in the isolated spike, the default Citus setting still failed the positive tenant visibility assertion because the transaction-local custom setting was not forwarded. Production review must explicitly verify role mapping, GUC propagation, transaction pooling and prevention of direct connections or arbitrary settings by clients.

## Design review and gates

- The system design puts booking, allocation, operation outcome and outbox under one PostgreSQL transaction. The proposed resource guards serialize sparse initialization and schedule revision changes. Verify effect counts after savepoint rollback and under hold, cancellation, move and queue races on the real schema.
- Tenant-first composite keys are compatible with the representative colocation design. The data dictionary and generated relationship diagram remain review artifacts. Verify the full DDL, migration from a previous schema and index behavior before physical design sign-off.
- Require tenant and action checks before replay and after any mutable authorization change. Restore tests must confirm operation identity and deletion evidence survive recovery. Review BR17 evidence retention before selecting storage.
- The contract checker resolved 26 operation policy labels and references. UX passed five Chromium viewport and scale checks. Manual accessibility, device evidence and runtime authorization remain separate.
- Deferred ISO publisher confirmation, normative conformity, legal applicability and production security reviews remain open. This spike does not exercise the actual booking coordinator, connection pool or failover.

## Executed results

The 14.1.0 run passed after setting `citus.propagate_set_commands=local`. The expanded run also passed on PostgreSQL 18.7 and Citus 15.0.0 using the digest below. The image reports PostgreSQL 18.7 despite upstream 15.0 release notes also announcing PostgreSQL 19 support.

```sh
docker pull citusdata/citus:15.0
bash scripts/spikes/citus.sh citusdata/citus@sha256:b6c0eedfe3fb7ec3d9d4567b816451738e28eea79df3c8a0b06728140fc6cf94
```

Both distributed tables shared a colocation ID with two workers. Foreign key, duplicate primary key, negative-capacity writes and a unique index lacking the distribution key failed as expected. A transaction updating two resources and inserting two allocations rolled back all four effects. Sixteen concurrent commands against two colocated resources of capacity ten exhausted both without negative capacity or changes to the other tenant. The expanded run verified sequential tenant 1 and tenant 2 reads on one connection, default deny after each commit, and a denied write by the reader. These tests use representative fixtures. Full cross-shard transactions, actual booking commands, pooled authentication and production operations remain open.

## Required regressions

Repeat the digest-pinned harness for changes to PostgreSQL or Citus versions, coordinator/worker settings, tenant context, pooling, distributed grants or allocation transaction semantics. Require transaction-local tenant setting propagation and sequential tenant visibility on a reused connection, zero visibility after commit, denial of writes by the read-only role, and rollback and concurrent capacity isolation. Run these checks on the production-equivalent connection path before distributed adoption. The existing spike covers coordinator/worker behavior on a reused connection. Pool integration remains a separate check.
