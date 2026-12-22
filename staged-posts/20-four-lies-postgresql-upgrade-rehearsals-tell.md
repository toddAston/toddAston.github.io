---
title: "Four Lies PostgreSQL Upgrade Rehearsals Tell (Sequences, Masked Corrupt Dumps, CommitOutcomeUnknown, and glibc Drift)"
slug: "four-lies-postgresql-upgrade-rehearsals-tell"
scarId: "SCAR-19"
pubDate: "2027-01-05"
kind: "essay"
pillar: "Postgres, POSIX & State"
summary: "Four ways green PostgreSQL staging rehearsals hide cutover data loss and corruption: non-transactional sequence advances across ROLLBACK, CREATE TABLE IF NOT EXISTS masking truncated dumps, dropped COMMIT sockets, and glibc 2.26 versus 2.41 collation drift."
headlineMetric: "4 Postgres rehearsal traps: non-transactional sequences, IF NOT EXISTS masking bad dumps, CommitOutcomeUnknown, glibc 2.26 vs 2.41"
provenance: "Commits c3fbebe, 1f4f231, 89b770b (deployment/rehearse_backup.py, deployment/guarded_migration.py)"
featured: false
---

"Our PostgreSQL migration rehearsal passed 100% in staging." While engineering zero-data-loss financial schema cutovers (`migrate_legacy_019` to `migrate_020`), we built an isolated local PostgreSQL 17 rehearsal harness (`bwrap --unshare-net`, Unix-domain socket only, streaming SHA-256 row digests across every table). Hardening that harness across commits `c3fbebe`, `1f4f231`, and `89b770b` exposed four ways a green PostgreSQL upgrade rehearsal lies to you.

---

## Lie 1: `ROLLBACK` Restores the Database to Its Pre-Rehearsal Baseline

A classic migration rehearsal wraps the entire DDL and data-backfill sequence inside a single transaction (`BEGIN`), checks post-upgrade constraints, issues `ROLLBACK`, and compares SHA-256 row digests of every table before and after to prove an aborted cutover leaves production untouched.

Table rows roll back. PostgreSQL sequences do not.

To keep concurrent `INSERT` workloads from serializing on ID generation, `nextval()` and `setval()` mutate a sequence's single-row relation directly outside MVCC transaction rollback. If your migration backfills archive rows, allocates ledger IDs, or calls `setval()` before hitting an error and rolling back, every table hash matches the baseline 100% while `(last_value, is_called)` remains permanently advanced—creating silent ID gaps or colliding with explicit sequence expectations on retry.

Commit `c3fbebe` added non-advancing sequence inspection (`deployment/rehearse_backup.py`) across `public` and support schemas before rehearsal, immediately after `transaction.rollback()`, after cutover commit, and after backup restore:

```python
def sequence_state(connection, schema="public"):
    """Read allocation state without advancing any sequence on the restored copy."""
    quote = connection.dialect.identifier_preparer.quote
    return {
        name: dict(
            connection.exec_driver_sql(
                f"SELECT last_value, is_called FROM {quote(schema)}.{quote(name)}"
            ).mappings().one()
        )
        for name in sorted(inspect(connection).get_sequence_names(schema=schema))
    }
```

If you only assert table row counts or row hashes after `ROLLBACK`, sequence mutations slip straight past your rehearsal gate.

## Lie 2: Replaying Idempotent Migrations After `pg_restore` Validates Your Backup

Most backup-restore rehearsals run `pg_restore` against a production or staging dump, immediately execute the application's idempotent schema migrations (`CREATE TABLE IF NOT EXISTS ...`), and then run health checks verifying that every table, index, and role privilege is present.

That ordering turns `CREATE TABLE IF NOT EXISTS` into a data-loss concealer.

In our rehearsal pipeline, an auxiliary tracing migration (`migrate_tracing`) used `CREATE TABLE IF NOT EXISTS` to ensure `api_trace_receipts` existed and granted `USAGE`, `SELECT`, `INSERT`, and `UPDATE` to least-privilege runtime roles. If a `pg_dump` archive was truncated, omitted a schema via flag drift, or failed partway through restore, running `migrate_tracing` right after `pg_restore` silently created a brand-new *empty* table where the restored historical table should have been. Every subsequent schema and privilege assertion passed green over zero rows.

Rehearsals must assert catalog inventory, table SHA-256 digests, and `sequence_state()` on the raw restored database *before* replaying idempotent migrations (and only then run migrations to prove replay idempotency). In the same pass, verify `pg_auth_members` explicitly: PostgreSQL 16+ stores `admin_option`, `inherit_option`, and `set_option` per grant independently of role-level `INHERIT` flags, so replaying bare `GRANT role TO member` defaults does not faithfully reproduce production privilege boundaries.

## Lie 3: An Exception During `transaction.commit()` Means the Migration Rolled Back

Standard database context managers (`with engine.begin() as conn:`) tempt engineers into a binary mental model: if the block returns, the migration committed; if it raises an exception, the migration rolled back and is safe to retry or declare clean.

That binary model fails at the `COMMIT` boundary. When a mid-migration statement fails, issuing `ROLLBACK` and opening a *separate* read-only connection (`SET TRANSACTION READ ONLY`) can positively prove `RollbackVerified`. By contrast, if the client writes `COMMIT` to the socket and a network blip, proxy timeout, or OOM kill drops the connection before PostgreSQL's `CommandComplete` packet returns, the server may have already flushed `XLOG_XACT_COMMIT` to WAL.

Treating a dropped `transaction.commit()` call as a rollback either triggers blind non-idempotent retries or falsely reports `"production_changed": false`. Commit `1f4f231` (`deployment/guarded_migration.py`) replaced boolean pass/fail handling with four distinct terminal exceptions:

```python
class RollbackVerified(Exception):
    """Attempt failed and a separate connection verified baseline rows + sequences."""

class RollbackUnverified(Exception):
    """Rollback or independent baseline readback failed; do not assume restoration."""

class CommitOutcomeUnknown(Exception):
    """Commit acknowledgement failed; inspect persisted state before any retry."""

class PostCommitVerificationFailed(Exception):
    """Commit succeeded, but independent read-only post-commit verification failed."""
```

In code, `transaction.commit()` sits in its own narrow `try` block raising `CommitOutcomeUnknown`, which blocks automatic retries and forces out-of-band state inspection on a fresh connection. (Commit `89b770b` fixed the exact same class of ambiguity in rehearsal container teardown: when `docker rm -f` times out or returns an uncertain error, `local_postgres.py` inspects actual container absence before claiming cleanup succeeded.)

## Lie 4: A Green Container Rehearsal Proves B-Tree Index Integrity for Managed RDS (`glibc` 2.26 vs. 2.41)

Suppose your production database runs on managed RDS backed by an older host OS (`glibc` 2.26, standard on Amazon Linux 2 generations), and you rehearse your upgrade inside a modern Debian `postgres:17` container shipping `glibc` 2.41.

When a database uses the default `libc` locale provider (`datlocprovider = 'c'`, e.g. `en_US.UTF-8`) instead of `ICU`, PostgreSQL delegates string comparisons inside every text `B-tree` index to the operating system's C library. Between `glibc` 2.26 and `glibc` 2.41 (specifically in `glibc` 2.28), ISO 14651 Unicode collation tables were overhauled, changing sort order across hyphens, punctuation, and multi-byte characters.

Why does a container rehearsal lie about this? Because `pg_restore` from a logical dump builds brand-new B-tree indexes from scratch using the container's `glibc` 2.41, so every index inside your rehearsal container is internally self-consistent! Meanwhile, a physical snapshot restore, streaming replica promotion, or binary OS upgrade carrying pre-existing `glibc` 2.26 B-tree pages onto a newer `glibc` runtime suffers silent index corruption: binary searches traverse the wrong B-tree branches, `UNIQUE` constraints miss duplicates, and `WHERE` lookups return incomplete rows.

Commit `c3fbebe` records the exact collation fingerprint on every rehearsal run:

```sql
SELECT pg_encoding_to_char(encoding) AS encoding,
       datcollate AS collation,
       datlocprovider AS locale_provider,
       datcollversion AS recorded_collation_version,
       pg_database_collation_actual_version(oid) AS actual_collation_version
FROM pg_database
WHERE datname = current_database();
```

| Rehearsal Lie | What Looks Green | Hidden Production Failure | Deterministic Countermeasure |
| --- | --- | --- | --- |
| `ROLLBACK` restores everything | All table row hashes match baseline | `nextval()` / `setval()` mutated `(last_value, is_called)` | Snapshot `sequence_state()` without advancing sequences |
| `pg_restore` + idempotent migrations | All expected tables & grants exist | `CREATE TABLE IF NOT EXISTS` recreates missing dump tables empty | Verify catalog & row digests *before* running migrations |
| Exception on `COMMIT` = rollback | `try/except` catches `OperationalError` | Server flushed WAL commit right before socket dropped | Raise `CommitOutcomeUnknown`; verify on a fresh connection |
| Logical `pg_restore` in Debian container | Rebuilt container indexes pass checks | Physical RDS upgrade crosses `glibc` 2.26 -> 2.41 B-tree drift | Pin explicit `ICU` collations or schedule `REINDEX` on mismatch |

## Three Practical Takeaways

1. Pair every table-row digest check in your migration rehearsals with a non-advancing `(last_value, is_called)` sequence snapshot across every schema, and verify restored backups *before* running `CREATE TABLE IF NOT EXISTS` migrations.
2. Isolate `transaction.commit()` in its own `try/except` block raising `CommitOutcomeUnknown`, and never claim `RollbackVerified` until a separate `SET TRANSACTION READ ONLY` connection confirms baseline rows and sequences match.
3. Audit `datlocprovider`, `datcollversion`, and `pg_database_collation_actual_version(oid)` across production and rehearsal hosts; use `ICU` collations (`datlocprovider = 'i'`) or explicit `REINDEX` plans whenever crossing `glibc` versions.
