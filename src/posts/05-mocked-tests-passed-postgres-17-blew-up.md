---
title: "288 Lines of Mocked Unit Tests Passed. 99 Seconds Later, Real PostgreSQL 17 Blew Up on WHERE."
slug: "mocked-tests-passed-postgres-17-blew-up"
scarId: "SCAR-16"
pubDate: "2026-12-18"
kind: "field-note"
pillar: "Postgres, POSIX & State"
summary: "Why WHERE c.relkind = 'S' AND has_sequence_privilege(...) passed 288 lines of mocked cursor tests and crashed 99 seconds into a PostgreSQL 17 production deploy, and how CASE WHEN fixes planner predicate reordering."
headlineMetric: "288 lines of mocked tests green -> live PG17 crash in 99 seconds"
provenance: "Darwin_Godel_Machine commits c4d204ed -> 9dbb59d7 (fibby-production-release-20261105)"
featured: false
---

At 09:17:00 during a production release, we deployed a Fargate worker bootstrapper backed by 288 lines of passing unit tests.

At 09:18:39, 99 seconds later, that query failed against a live PostgreSQL 17 catalog.

Here was the query:

```sql
SELECT 1
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind = 'S'
  AND n.nspname NOT LIKE 'pg_%'
  AND n.nspname <> 'information_schema'
  AND has_sequence_privilege(%s, c.oid, 'USAGE,SELECT,UPDATE');
```

The query ran a negative-privilege check at startup, verifying that least-privilege worker roles (`portal_refund_receiver`, `portal_financial_publisher`) held zero sequence permissions before rotating credentials and draining a financial outbox.

In Python, C, or TypeScript, `WHERE c.relkind = 'S' AND has_sequence_privilege(...)` reads left to right: filter to sequences first, then check sequence privileges.

PostgreSQL does not execute `WHERE` clauses that way:

1. SQL `AND` in a `WHERE` clause does not guarantee left-to-right short-circuit evaluation. The planner can reorder predicates based on cost and selectivity estimates.
2. Unlike `has_table_privilege()`, PostgreSQL's `has_sequence_privilege()` raises a fatal runtime error (`ERROR: "<table_name>" is not a sequence`) as soon as it evaluates a `pg_class` row whose `relkind` is `'r'` (table) or `'i'` (index).

Mocked database cursors in unit tests do not have a query planner, so all 288 lines of unit tests stayed green.

Commit `9dbb59d7` fixed it with two changes:

1. Move the `relkind` guard inside an explicit `CASE` expression, which PostgreSQL evaluates sequentially before calling the branch function:

   ```sql
   CASE
     WHEN c.relkind = 'S'
     THEN has_sequence_privilege(%s, c.oid, 'USAGE,SELECT,UPDATE')
     ELSE FALSE
   END
   ```

2. Run the startup SQL in an integration test against an ephemeral Unix-socket PostgreSQL instance containing both tables and sequences.

Two minutes later, Fargate bootstrap exited 0 and drained a 9.37-day financial outbox backlog to `PendingCount: 0` in two passes.

Mocked SQL cursor tests only verify Python string formatting. If a query calls type-sensitive catalog functions, run it against a real planner, and use `CASE WHEN` rather than `WHERE ... AND` whenever evaluation order affects correctness.
