"Our PostgreSQL upgrade rehearsal passed 100% in staging."

While building an isolated PostgreSQL 17 migration rehearsal harness (`c3fbebe`, `1f4f231`, `89b770b`) for a zero-data-loss financial schema cutover, we caught four ways a green Postgres rehearsal lies to you:

1. **`ROLLBACK` does not roll back sequences.** Hashing every table row before and after a rolled-back rehearsal misses mutated sequence state because `nextval()` and `setval()` advance outside MVCC transaction rollback. Snapshot `(last_value, is_called)` across every sequence without advancing them:

```sql
SELECT last_value, is_called FROM public.<sequence_name>;
```

2. **`CREATE TABLE IF NOT EXISTS` masks corrupt `pg_restore` dumps.** Running idempotent migrations right after `pg_restore` silently creates empty tables where a truncated or mis-flagged backup dump omitted historical tables—making your post-migration schema check pass green over missing data. Verify catalog inventory, row SHA-256 digests, and PostgreSQL 16+ `pg_auth_members` grant flags (`ADMIN`, `INHERIT`, `SET`) *before* replaying migrations.

3. **An exception during `COMMIT` is `CommitOutcomeUnknown`, not a rollback.** If a TCP socket drops after sending `COMMIT`, PostgreSQL may have already flushed `XLOG_XACT_COMMIT` to WAL. Never catch `OperationalError` around `transaction.commit()` and auto-retry; isolate `commit()` in its own `CommitOutcomeUnknown` state and verify baseline restoration on a separate `SET TRANSACTION READ ONLY` connection before claiming `RollbackVerified`.

4. **`glibc` collation drift (2.26 vs. 2.41) hides inside logical container restores.** Logical `pg_restore` inside a modern Debian container (`glibc` 2.41) rebuilds clean B-tree text indexes locally, hiding the silent B-tree sort-order corruption that hits physical replicas or snapshots crossing from older RDS hosts (`glibc` 2.26). Always check `datcollversion` against `pg_database_collation_actual_version(oid)` and pin explicit `ICU` collations across OS boundaries.
