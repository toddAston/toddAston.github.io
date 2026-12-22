---
title: "The Two-Letter Temp Folder (\"wt\") That Gave Agent Candidates Blanket Immunity to Break 175 Safety Tests"
slug: "two-letter-temp-folder-blanket-immunity-safety-tests"
scarId: "SCAR-21"
pubDate: "2027-01-07"
kind: "essay"
pillar: "Postgres, POSIX & State"
summary: "How auto-allocating parent baseline worktrees as \"wt\" failed 175 store-location safety tests on the baseline only, giving candidate patches blanket immunity to break them, and how an ancestor .git under HOME inverted 28 tests days later."
headlineMetric: "2-letter parent folder \"wt\" failed 175 baseline tests (202 vs 27) -> 0 net regressions on broken safety checks; ancestor .git flipped 28 tests"
provenance: "Darwin_Godel_Machine commits 725d66c8 & cb9204af (differential worktree baseline & workspace cell isolation)"
featured: false
---

During a September 2026 live evaluation campaign on our self-editing agent harness, every parent baseline gate failed 202 to 203 unit tests while the candidate agent's modified checkout failed a steady 27. Because the gate scored patches by set subtraction (`new_failures = candidate_failures - parent_failures`), that 175-test gap silently gave every candidate patch blanket immunity to break 175 operator safety tests and still pass with 0 net regressions.

Five days later, an opposite directory-ancestry bug flipped the failure direction: the parent baseline ran green in 254 seconds while the candidate checkout failed 28 unrelated isolation tests because of a stray `.git` directory inside the Linux user's home folder, burning 32 of 35 coding minutes on phantom reruns.

Both failures came from the same blind spot. Differential test gates assume the parent baseline and the candidate patch execute inside environmentally symmetric directories. When directory basenames or ancestor paths differ by even two letters, set subtraction stops measuring code changes and starts measuring filesystem trivia.

## Why Differential Harnesses Subtract Baseline Failures

When you run autonomous coding campaigns against an active production repository rather than a curated benchmark snapshot, the base commit is rarely 100% green across every environment. Platform-specific tests, slow acceptance fixtures, or known legacy debt may already fail at `HEAD`.

A boolean `pytest` exit-code check blocks every unrelated fix whenever a single legacy test is red. Differential harnesses solve this by running the exact same test command twice, once in a clean checkout of the parent commit and once in the candidate's modified worktree, and classifying a failure as `new_regression` only when the matching `argv` command passed on the parent baseline.

Set subtraction works cleanly when `parent_env == candidate_env`. It fails silently and catastrophically whenever an environmental asymmetry inflates `parent_failures`.

## Part 1: How a Two-Letter Folder Name (`"wt"`) Blinded 175 Safety Tests

In commit `725d66c8`, we traced why the parent baseline consistently failed 175 more tests than the candidate checkout across `tests/test_operator_assignment_store.py` (106 failures), `test_cli_assignment_flow_*` (50 failures across three flow suites), and `test_operator_assignment_cli.py` (7 failures), plus two peer CLI checks.

Every single failure raised the exact same exception: `UsageError` complaining that the test's database path sat inside a directory marked by `.crucible-owner.json`, a disposable run root owned and deleted by an automated run.

Here was the chain of small, individually reasonable decisions that collided:

1. **Auto-allocated parent naming.** Durable candidate checkouts were opened with an explicit attempt-named directory path (such as `<work>/worktrees/<item>/a1`). The parent baseline checkout, by contrast, was opened lazily via `GitWorktree.create(path=None)`, which created a temporary parent folder and named the child directory literally `"wt"`.
2. **A special-cased marker filename.** To track orphan worktrees for cleanup, `owner_marker_path` wrote a sibling JSON marker next to each checkout. When a checkout was named `"wt"`, it wrote `.crucible-owner.json` with no suffix. For every other directory name, it wrote `.crucible-owner-<name>.json`.
3. **Sibling `TMPDIR` placement.** Both `run_gate` and `run_parent_gate` isolated temporary files by pointing `TMPDIR` at a sibling scratch directory next to their respective checkout inside the same parent directory.
4. **Dogfooding the run-root safety guard.** Because the harness was evaluating changes to its own repository, `pytest` allocated `tmp_path` fixtures inside `TMPDIR` and ran `crucible.operator.assignments.check_store_location`. That safety guard walked ancestor directories looking specifically for the unsuffixed `.crucible-owner.json` filename to prevent operators from placing durable assignment stores inside disposable run directories.

On the candidate side, `TMPDIR` sat beside `.crucible-owner-a1.json`, so all 175 store-location tests passed. On the parent baseline side, `TMPDIR` sat beside `"wt"` and `.crucible-owner.json`, so all 175 tests aborted with `UsageError`.

Because `differential_validation` saw 175 baseline failures, those 175 tests were effectively erased from the gate. A candidate agent could have deleted `check_store_location` outright or corrupted assignment persistence and sailed through with 0 net regressions.

Commit `725d66c8` fixed the immediate asymmetry in `src/crucible/implementation/coding/workspace.py` by keeping `allocate_workspace_dir(None)` for temp-root governance while renaming the baseline child directory away from literal `"wt"` and verifying symmetry with a paired `TMPDIR` probe:

```python
owned, target = allocate_workspace_dir(None)
target = target.parent / "parent-gate-wt"
workspace = type(self).create(
    self.repo_root,
    self.base_commit,
    path=target,
    protected_paths=self.protected_paths,
    purpose="parent-gate",
    containment=self.containment,
    backend=self.checkout_backend,
)
workspace._owned_tmp = owned
self._parent_gate = workspace
```

We paired that 13-line change with `test_parent_gate_environment_matches_the_candidates_own` in `tests/test_coding_scratch.py`, executing a live subprocess probe through both `run_gate` and `run_parent_gate` to prove neither side's `TMPDIR` resolved beneath a flagged run-root marker.

## Part 2: Five Days Later, an Ancestor `.git` Flipped 28 Tests the Other Way

Fixing the `"wt"` basename did not fix the deeper structural flaw: parent baselines and durable candidates still lived under two different filesystem roots.

Five days later (documented in commit `cb9204af`), a live run set `storage.work_dir` to a folder inside `/home/<user>` without setting `CRUCIBLE_WORKTREE_DIR`. That split the two sides across the filesystem:

| Gate Side | Checkout & Scratch Root | Enclosing Ancestors | Suite Outcome | Operational Impact |
| --- | --- | --- | --- | --- |
| **Parent baseline** | `/tmp/crucible-wt-*/parent-gate-wt` | `/tmp` (no `.git` above) | Green in 254 seconds | Recorded clean baseline |
| **Parent `"wt"` bug (prior week)** | `/tmp/crucible-wt-*/wt` | Sibling `.crucible-owner.json` | 202 to 203 failed (175 extra) | Masked regressions in 175 safety tests |
| **Candidate under `HOME`** | `~/.../work/worktrees/<item>/a1` | Stray `~/.git` in home directory | 28 environmental failures | Burned 7 full reruns (32 of 35 min, $0.82 of $1.21) |

On that Linux host, the user's home directory happened to be initialized as a dotfiles Git repository (`~/.git`). Whenever the candidate gate ran tests that created a fresh scratch folder via `tmp_path` expecting to be *outside* any Git repository (`test_cli_ephemeral_run` accounted for 19 failures, alongside `test_operator_projects_*`, `test_cli_config_commands`, and `test_cli_init_env_init`), Git walked upward from `TMPDIR`, hit `~/.git`, and treated the scratch folder as an existing repository.

Those exact 28 tests passed when `TMPDIR` pointed at `/tmp` and failed whenever `TMPDIR` sat anywhere beneath `HOME`. Because the workspace tool reminded the coding agent after every edit that prior check receipts were stale, the agent dutifully reran the 4.5-minute full suite 7 times in a single coding round, spending 32 of the round's 35 minutes and $0.82 of the campaign's $1.21 budget chasing an ancestor `.git` directory it could neither see nor fix.

## What Actually Works

1. **Enforce a hard ceiling on `parent_failures` before subtracting.** Differential subtraction (`candidate_failures - parent_failures`) is fail-open whenever baseline failures spike. Assert a strict maximum baseline failure count (or an explicit allowlist of known pre-existing test IDs) so a 175-test environmental failure aborts preflight immediately instead of granting regression immunity.
2. **Allocate every gate role from one symmetric cell layout outside `HOME`.** Place candidate, parent baseline, mutation probe, and judge checkouts under the exact same `<root>/cells/<id>/{repo,tmp}` hierarchy outside user home directories, so every side shares identical depth, naming patterns, and ancestor directories.
3. **Fence upward filesystem discovery with `GIT_CEILING_DIRECTORIES` and mount namespaces.** Export `GIT_CEILING_DIRECTORIES` pinned to the cell root in every uncontained test runner, and default gate execution to `bwrap` or rootless Podman with an empty `tmpfs` root so stray host `~/.git`, `pyproject.toml`, or `ruff.toml` files above the workspace physically do not exist.

Full architecture monograph and companion Python implementation kits: [Engineering Long-Horizon AI Agents](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).
