---
title: "Why Parallel Git Worktrees Deadlocked Postgres 8 out of 8 Times on \"Idempotent\" ALTER TABLE IF NOT EXISTS"
slug: "parallel-git-worktrees-deadlocked-postgres-alter-table"
scarId: "SCAR-18"
pubDate: "2027-01-04"
kind: "field-note"
pillar: "Postgres, POSIX & State"
summary: "Why running make check across two git worktrees failed 8 out of 8 times when \"idempotent\" ALTER TABLE ADD COLUMN IF NOT EXISTS collided with foreign-key RowShareLock inserts and startup reconcilers, and how per-PID ephemeral databases took concurrent runs to 30/30 green."
headlineMetric: "8/8 parallel worktree deadlocks on ALTER TABLE IF NOT EXISTS -> 30/30 concurrent suites green"
provenance: "Commit d1141d48 (tests/conftest.py, src/dce_web/db.py, src/dce_web/runs.py)"
featured: false
---

Running `make check` in one terminal passed every time. Running `make check` simultaneously across two `git worktree` directories, which happens constantly when two coding agents or two terminal tabs verify patches in parallel, failed 8 out of 8 times with `PersistenceUnavailableError` setup crashes and phantom `"app restarted"` test failures.

Our resumable Server-Sent Events (SSE) code was blameless (`_assert_exactly_once` never tripped once across passing or failing runs). Both test suites were pointing at the same local `dce` PostgreSQL database, colliding on two "safe" startup hooks.

## Collision 1: `ALTER TABLE ... IF NOT EXISTS` Still Grabs `AccessExclusiveLock`

Every test constructed a fresh `Server`, and `Database.connect()` replayed `SCHEMA_SQL` (`src/dce_web/db.py`), including an additive column migration:

```sql
ALTER TABLE webui.runs
  ADD COLUMN IF NOT EXISTS llm_config jsonb NOT NULL DEFAULT '{}'::jsonb;
```

Developers treat `ADD COLUMN IF NOT EXISTS` as a cheap no-op once the column exists. PostgreSQL does not. `IF NOT EXISTS` suppresses the duplicate-column error *after* catalog locking; PostgreSQL still acquires a full `AccessExclusiveLock` on `webui.runs` before inspecting whether `llm_config` is already present.

At the exact same moment, the sibling worktree's in-flight SSE test was inserting event rows into `webui.events`, which holds a foreign key referencing `webui.runs`. Every child `INSERT` acquires a `RowShareLock` on `webui.runs` to verify the parent row cannot vanish mid-transaction. Two sessions interleaved `RowShareLock` holds and `AccessExclusiveLock` waits across connections, deadlocked, and Postgres killed one backend (`PersistenceUnavailableError`).

## Collision 2: Startup Reconciler Cross-Kill

Right after `Database.connect()`, `Server.__init__` invoked `RunManager.reconcile_after_restart()`:

```sql
UPDATE webui.runs
SET status = 'failed', error = 'app restarted ...'
WHERE status = 'running';
```

Inside a single-instance web daemon owning one database, sweeping orphaned `'running'` rows on boot is completely valid. Across two concurrent `pytest` worktrees sharing one database, Worktree B's boot hook marked Worktree A's live subprocess `'failed'` mid-stream. Worktree A's status poller observed that transient lie and failed the test, right before `_finalize` overwrote the row back to `'completed'`, leaving behind an innocent-looking completed run row still carrying an `"app restarted"` error string.

## The Fix (`d1141d48`)

Rather than weakening single-instance recovery semantics in product code, commit `d1141d48` isolated each `pytest` session inside its own ephemeral per-PID database (`tests/conftest.py`) and reaped stale databases left by SIGKILLed runs only after confirming their owner PID is gone:

```python
def _reap_abandoned(conn) -> None:
    rows = conn.execute(
        "SELECT datname FROM pg_database WHERE datname LIKE %s",
        ("dce_webui_test_%",),
    ).fetchall()
    for (name,) in rows:
        suffix = name.removeprefix("dce_webui_test_")
        if not suffix.isdigit():
            continue
        try:
            os.kill(int(suffix), 0)
        except ProcessLookupError:
            conn.execute(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)')
        except OSError:
            continue
```

`pytest_configure` creates `dce_webui_test_<pid>` and exports `DCE_WEB_DB_NAME` (unless an explicit `DCE_WEB_DB_NAME` was already set), while `pytest_unconfigure` drops it with `WITH (FORCE)` so lingering background watcher threads cannot block teardown.

Repeating the exact two-worktree concurrent stress run went from 8 out of 8 failures to 30 out of 30 full-suite passes, plus 80 consecutive SSE-resume runs with zero flakes.

Two rules hold whenever coding agents share a local Postgres server across worktrees:

1. Never replay `ALTER TABLE ... IF NOT EXISTS` on every connection checkout. Run DDL once in an explicit migration step (or short-circuit behind a read-only `pg_attribute` check) so ordinary connections never request `AccessExclusiveLock`.
2. Give every `pytest` process its own per-PID database (`dce_webui_test_<pid>`), and reap crashed leftovers via `os.kill(pid, 0)` so parallel worktrees never cross-reconcile or pollute your development database.
