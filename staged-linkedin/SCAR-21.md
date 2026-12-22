In a live evaluation campaign on our self-editing agent harness, every parent baseline run failed 202 to 203 unit tests while the candidate checkout failed 27.

Because differential gates score patches via `new_failures = candidate_failures - parent_failures`, that 175-test gap silently gave every candidate patch blanket immunity to break 175 safety tests and still score 0 net regressions.

The culprit was a two-letter directory name: `"wt"`.

Durable candidate checkouts used attempt-named folders (`a1`), writing `.crucible-owner-a1.json` beside them. The parent baseline called `GitWorktree.create(path=None)`, which defaulted the child folder name to `"wt"`—the one literal name that wrote an unsuffixed `.crucible-owner.json` marker beside `TMPDIR`.

When the repository ran its own test suite, `check_store_location` walked upward from `pytest`'s `tmp_path`, spotted `.crucible-owner.json`, and failed 175 store-location safety tests with `UsageError` on the parent baseline only.

Commit `725d66c8` fixed that naming asymmetry:

```python
owned, target = allocate_workspace_dir(None)
target = target.parent / "parent-gate-wt"
workspace = type(self).create(
    self.repo_root, self.base_commit, path=target,
    purpose="parent-gate", containment=self.containment,
)
workspace._owned_tmp = owned
```

Five days later (`cb9204af`), the asymmetry flipped: the parent baseline ran under `/tmp` (green in 254 seconds), while the candidate ran under `HOME`, where a stray `~/.git` directory broke 28 isolation tests and burned 7 full-suite reruns (32 of 35 minutes, $0.82 of $1.21) on phantom failures.

Three rules for differential test harnesses:
1. Enforce a hard ceiling on `len(parent_failures)` before subtracting so baseline spikes fail closed.
2. Allocate baseline and candidate checkouts from one `<root>/cells/<id>/{repo,tmp}` layout outside `HOME`.
3. Pin `GIT_CEILING_DIRECTORIES` (or an empty `bwrap` / Podman `tmpfs` root) at the cell boundary.

Architecture monograph and Python implementation kits: https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents
