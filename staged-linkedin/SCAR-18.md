Running `make check` in a single terminal passed 100% of the time. Running `make check` across two parallel `git worktree` directories—normal life when two coding agents work side by side—failed 8 out of 8 times with PostgreSQL deadlocks and phantom `"app restarted"` errors.

The culprit wasn't our application logic. Both test sessions shared a local `dce` database and collided on two "safe" startup hooks:

```sql
-- 1. Replayed inside Database.connect() on every new Server:
ALTER TABLE webui.runs
  ADD COLUMN IF NOT EXISTS llm_config jsonb NOT NULL DEFAULT '{}'::jsonb;

-- 2. Replayed inside Server.__init__ -> reconcile_after_restart():
UPDATE webui.runs SET status = 'failed', error = 'app restarted ...'
WHERE status = 'running';
```

Two traps fired together:

1. **`IF NOT EXISTS` does not skip locking.** PostgreSQL still acquires a full `AccessExclusiveLock` on `webui.runs` before checking whether `llm_config` already exists. While Worktree A streamed child rows into `webui.events` (holding a foreign-key `RowShareLock` on `webui.runs`), Worktree B connected and requested `AccessExclusiveLock`. The sessions deadlocked and Postgres killed a backend (`PersistenceUnavailableError`).
2. **Startup reconciler cross-kill.** Worktree B's boot sweep marked Worktree A's live in-flight run `'failed'` right before Worktree A asserted `'completed'`.

Commit `d1141d48` fixed it in `tests/conftest.py` without touching single-instance product semantics: `pytest_configure` creates an ephemeral `dce_webui_test_<pid>` database per test runner, `pytest_unconfigure` drops it with `DROP DATABASE IF EXISTS ... WITH (FORCE)`, and startup reaps leftover databases from `SIGKILL`ed sessions only when `os.kill(pid, 0)` raises `ProcessLookupError`.

Result: 8/8 concurrent failures -> 30/30 concurrent full-suite passes and 80/80 SSE-resume runs clean.

Never replay `ALTER TABLE ... IF NOT EXISTS` on connection checkout, and isolate parallel worktrees in per-PID databases.
