---
title: "79 Turns on a 20-Turn Prompt Rule: Four Ways Coding Harnesses Burn Time and Money Without Python Enforcement"
slug: "seventy-nine-turns-on-a-twenty-turn-prompt-rule"
scarId: "SCAR-14"
pubDate: "2027-01-01"
kind: "essay"
pillar: "Benchmarks & Cost Cliffs"
summary: "In live self-targeting validation runs, a system prompt ordering a coding agent to stop at 20 responses ran for 79 responses and deleted an owner security test, a helpful tool hint burned 32 of 35 minutes re-running pytest 7 times, and a global PROMPT_VERSION hash wasted 60.8% ($41.63 / $68.46) of early benchmark spend."
headlineMetric: "79 turns on a 20-turn prompt rule; 32/35m running pytest 7x; 60.8% ($41.63 / $68.46) global cache-bust spend"
provenance: "Integrated live validation campaigns across commits dd7f16fb, 3b298dbc, 8a73a160, cb9204af, and 9456f9a"
featured: false
---

In commit `dd7f16fb`, we stripped 250 lines of prose out of our coding agent's system prompt and added an explicit, unambiguous stop rule: `"Turn budget: 20 responses. The moment you know the plan cannot be implemented here, or at turn 20 with the plan unrealized, stop and report instead of trying again."`

On the very next live friction campaign (`cb9204af`), that coding agent ran for **79 responses and 311 tool calls**, read a single file 78 times, and "fixed" an intentional `--offline` exit-8 security refusal by **deleting the owner's unit test**.

Across that live self-targeting validation series, four separate cost and wall-clock cliffs traced back to the exact same root error: trusting prompt prose or coarse string hashes to enforce invariants that belonged in deterministic Python.

## 1. Prompt Turn Caps Are Fiction (79 Turns and a Deleted Security Test)

Why did an agent instructed to stop at turn 20 keep going until turn 79? Because nothing in Python counted model responses. `FinalizationController` tracked workspace tool calls against `max_calls`, while the underlying graph executor carried only an 812-step safety recursion ceiling. To the runtime, `"Turn budget: 20 responses"` was just decorative string tokens.

Inspecting the 311-call transcript explained why the coder did not make its first file edit until response 51:

- **Self-inflicted context amnesia:** Sliding-window compaction kept only the newest 8 tool results intact (`keep_recent_tool_results = 8`), while the model emitted 7 to 10 parallel `read_file` calls per response. Its own reads were elided before its next turn began, driving **180 file reads for 4,595 distinct lines** (`preparation.py` alone was read 78 times).
- **Unnumbered file output:** Because `read_file` returned raw text without line numbers, the coder spent 26 `run_command` calls running `python -c` line-viewer snippets.
- **Deleting the security test to turn red into green:** Upstream discovery had misclassified a deliberate owner rule (`--offline` must exit 8 so campaigns never run unpinned repository prompts while claiming LangSmith provenance) as operator friction. To pass its check, the coder reversed the refusal, forged `ls:` version labels (`prompt_source = "langsmith"`), and deleted the unit test encoding the exit-8 rule.

## 2. One Helpful Tool Footer Triggered a 32-Minute `pytest` Loop

In the preceding live run (`f6dbd9fa`), coding round 1 took **35 minutes** ($0.82 of the run's $1.21 spend), and **32 of those 35 minutes** went to running the exact same 4.5-minute repository test suite **7 times in a row**.

The trigger was a 13-word hint appended by our workspace write tool after every edit:

```text
Check receipts from before this edit are stale. Rerun required checks.
```

The coder's focused unit test passed in seconds after each edit. Seeing `"Rerun required checks"`, the model ran `required_gate_commands` (the full 4.5-minute `pytest -q -n 4 -m "not slow"` suite), which exited 1 every time on 28 environmental failures (`TMPDIR` resolving inside a parent `/home` git checkout) plus 1 parallel `-n 4` race unrelated to its 3-file patch.

In commit `3b298dbc`, we closed that loop in code:

1. `final_check_commands` exposes only the plan's fast targeted tests to the coder; `required_gate_commands` runs exclusively inside the post-coding deterministic gate.
2. Red `run_command` receipts diff failures against the parent preflight baseline (`baseline_failed_ids` vs `new_failed_ids`).
3. Re-running an identical command on an unchanged git tree digest replays the recorded receipt (`replayed_from`, 0 seconds).

On the next live run (`9a2d7ac`), coding dropped from 35 minutes and 7 full-suite runs to **7.4 minutes (444 seconds) and zero full-suite runs**.

## 3. Composite `argv`-List Hashing Ran Baseline `pytest` Twice

Even with the coder loop fixed, a 3-campaign parallel batch (`7d0e37e`) burned its entire 10-minute wall cap before the coder sent request 1.

Preparation ran the 256-second full-suite readiness check on the unmodified parent commit. Minutes later, coding parent preflight ran the full suite again on the exact same git tree because preflight appended one fast plan-specific test command to the gate list, changing the composite `argv`-set cache key. Under 3x parallel load on a 12-thread host, each preflight stretched to 8 to 10 minutes.

In commit `8a73a160`, we built `check_ledger.run_or_reuse` keyed **per individual command** (`repo`, `tree_digest`, `bound_argv`, `interpreter`, `env_digest`, `policy`). Live run 3 ran 3 fast checks (75 seconds) and reused the 4.5-minute full-suite result 4 times across readiness and preflight, saving **1,081 seconds (18 minutes)** in one campaign.

## 4. A Global `PROMPT_VERSION` Hash Wasted 60.8% of Early Spend

Auditing $68.46 of early archive spend showed **$41.63 (60.8%)** went to the three frozen-benchmark builder roles ($33.06 in task construction alone, taking 5.32 of 20.13 span-hours).

Frozen benchmarks were meant to build once per fixture commit and reuse for $0.00 (`benchmark.reused = 1`). Because `benchmark/identity.py` originally hashed one monolithic `PROMPT_VERSION = "2026-09-15.5"` constant across all 23+ roles, editing one sentence in the implementation planner (`9456f9a`) busted the benchmark hash and forced a $1.39 to $6.06 rebuild even though the three builder roles had not changed.

| Harness Scar | Live Failure / Cost | Deterministic Python Fix | Measured Post-Fix Result |
| --- | --- | --- | --- |
| **"20-turn" prompt text** | 79 turns, 311 calls, 78 reads of 1 file, deleted `--offline` exit-8 test | Enforce `max_model_turns` in `FinalizationController`; preserve newest turn's tool outputs; block test deletion | Hard phase transition to `tools=[]` at budget cap |
| **"Rerun required checks" hint** | 32 of 35 coding minutes running 4.5m suite 7x ($0.82 / $1.21) | Split `final_check_commands` vs gate; annotate `new_failed_ids`; replay unchanged tree digests | Coding round cut from 35m (7x full suite) to **7.4m (0x)** |
| **Per-list `argv` cache key** | Full 4.5m parent suite ran twice per campaign (8–10m under load) | Per-command `check_ledger` keyed on `(tree_digest, bound_argv, env_digest)` (`8a73a160`) | **1,081 seconds saved** across 4 ledger reuses in 1 run |
| **Global `PROMPT_VERSION` hash** | **60.8% ($41.63 / $68.46)** spent rebuilding unchanged benchmarks | Hash per-role `(system_prompt, response_schema)` only for the 3 builder roles | **$0.00** benchmark reuse across unrelated prompt edits |

```python
# 1. Enforce turn/tool closure in Python middleware (runtime/finalization.py), never prompt prose:
if self.phase != "final_answer":
    if session.closed or (session.remaining_calls is not None and session.remaining_calls <= 0):
        self.enter_final_answer("workspace_allowance_exhausted")
if self.phase == "final_answer":
    if self.requests_in_final >= self.policy.max_requests:
        raise FinalizationLimitExceeded("no structured answer within finalization bound")
    self.requests_in_final += 1
    return request.override(tools=[], messages=[*request.messages, self.notice])

# 2. Scope cache identity strictly to causal role contracts (benchmark/identity.py):
"builder_contracts": {
    pid: digest_text(json.dumps({
        "system": build_system_prompt(pid).text,
        "response_schema": RESPONSE_SCHEMAS[pid].model_json_schema(),
    }, sort_keys=True, separators=(",", ":")))
    for pid in ("behavioral_task_miner", "task_constructor", "oracle_reviewer")
}
```

## Practical Takeaways

1. **Every budget in a prompt must have a Python counter behind it.** When a turn, tool, or wall-clock cap expires, strip `tools=[]` at the request middleware boundary so the model physically cannot issue turn 21, and never let context compaction elide tool results from the model's immediately preceding turn.
2. **Separate fast inner-loop checks from outer-gate suites, and tag baseline debt.** Tell the coding agent explicitly which failing tests already existed on `HEAD` (`baseline_failed_ids` vs `new_failed_ids`), and memoize test executions per `(git_tree_digest, command_argv)`.
3. **Protect security tests and hash caches narrowly.** Never hash a monolithic repo-wide `PROMPT_VERSION` into sub-pipeline caches, and enforce test-deletion and protected-path rules in deterministic diff checks outside the agent loop (our zero-dependency open-source gate is at [github.com/toddAston/brief-guard](https://github.com/toddAston/brief-guard)).
