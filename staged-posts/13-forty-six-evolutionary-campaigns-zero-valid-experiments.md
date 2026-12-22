---
title: "46 Paid Evolutionary Agent Campaigns, Zero Valid Experiments: Pareto Root Suicide and 15-Commit Time Travel"
slug: "forty-six-evolutionary-campaigns-zero-valid-experiments"
scarId: "SCAR-11"
pubDate: "2026-12-29"
kind: "essay"
pillar: "Benchmarks & Cost Cliffs"
summary: "A forensic SQLite audit after 46 paid Darwin-Gödel self-improving agent campaigns uncovered zero valid ExperimentResult runs, cross-campaign 15-commit backward selection, Pareto root eviction by no-change children, and an unreachable 4-task p <= 0.10 sign-test gate."
headlineMetric: "46 paid evolutionary campaigns -> 0 valid ExperimentResults, 4/4 selections jumping 10-15 commits backward, unreachable 4-task p <= 0.10 gate"
provenance: "Read-only SQLite ledger audit across 46 evolutionary campaigns and commits 594c00d3 and 43153eb5"
featured: false
---

After running 46 paid Darwin-Gödel self-improving agent campaigns (spending up to $20 per campaign across 8 SQLite archives and more than 58,000 recorded trace events), a read-only forensic audit of our production databases came back with a sobering number: **zero statistically valid `ExperimentResult` runs** had ever completed live.

Every single campaign had died or terminated upstream of a valid paired experiment. Early runs exited with empty benchmarks, garbled evidence citations, or coding step-limit exhaustion. Two later campaigns finally reached the blind trial harness, only for every child solver process to crash on startup because minimal environment scrubbing on a Windows runner stripped `SYSTEMROOT` and broke Python TLS initialization. The final two campaigns passed preflight and deterministic gates, then halted when the code reviewer flagged the same blocker twice in a row.

Because our offline end-to-end test suite drove 2,300 passing tests using fast scripted workers on single-task fixtures, the evaluation-to-evolution tail looked thoroughly verified. Opening the live SQLite archives (`sqlite3.connect("file:...?mode=ro", uri=True)`) and tracing the selection math against real campaign state exposed three silent bugs waiting in that tail.

## 1. Cross-Campaign 15-Commit Backward Time Travel

Multiple sequential campaigns shared a single SQLite lineage store (`pc-runs.sqlite`). Each time we shipped harness fixes to `main` and bootstrapped a fresh campaign, `bootstrap` inserted a new root `LineageNode` pointing at the current repository commit:

- Root A pinned commit `109a49f`
- Root B pinned commit `0c8b6f8` (5 commits newer)
- Root C pinned commit `fd07a4f` (15 commits ahead of `109a49f`, and 10 commits ahead of `0c8b6f8`)

When generation 1 finished and ran parent selection (`SelectionEvent`), `run_evolution_step` loaded every `LineageNode` in the entire SQLite database via `all_lineage_nodes(runtime)` without filtering to descendants of the active campaign's `root_lineage_ids`.

Because every bootstrapped root started with the exact same placeholder fitness dictionary (`solve_rate: 0.0`, `wall_ms: 1e9`, `tool_calls: 1e6`, `reliability: 1.0`), no root dominated any other root on the Pareto frontier. With parent capacity set to 1, deterministic tie-breaking in commit order picked an older campaign's root in **4 out of 4 recorded `SelectionEvent` runs**, rejecting the active campaign's actual `fd07a4f` root as `capacity_exhausted`.

Only `max_generations = 1` prevented live spend on generation 2. Had generation 2 launched, `supervisor/handlers.py` would have checked out `lineage.system_commit` 10 to 15 commits behind `HEAD`, silently reverting two weeks of bug fixes while reporting healthy evolutionary progress.

## 2. Pareto Root Suicide by `no_change` Children

Even inside an isolated archive, the fitness vector representation guaranteed that the unmodified root codebase would be evicted by its first mediocre child.

At bootstrap, the root `LineageNode` received a deliberately weak placeholder vector (`solve_rate: 0.0`, `wall_ms: 1_000_000_000.0`, `tool_calls: 1_000_000.0`, `reliability: 1.0`). When paired evaluation ran parent versus candidate on the benchmark, `EvaluationHandler` wrote the candidate side's measured absolute rates onto the child `LineageNode` (for example, `solve_rate: 0.667`, `wall_ms: 42_000.0`, `tool_calls: 18.0`, `reliability: 1.0`), without backfilling the parent's measured 0.667 baseline onto the root node.

In `evolution/eligibility.py`, deterministic filtering excluded `rejected`, `blocked`, and `inconclusive` experiments, leaving `no_change` and `mixed` children eligible for the archive. The moment a candidate made a trivial no-op edit and tied the baseline at 0.667, `pareto_front()` compared the child's measured (0.667, 42000, 18, 1.0) against the root's unmeasured placeholder (0.0, 1e9, 1e6, 1.0). The `no_change` child strictly dominated the unmodified root on every dimension, permanently excluding the true baseline as `"dominated"`.

## 3. An Unreachable 4-Task `p <= 0.10` Gate and Fixed Order Drift

The third trap sat inside `evaluation/aggregate.py`. Live benchmark construction admitted between 2 and 6 behavioral tasks (typically 4 tasks run for 3 repetitions each). Because 3 repetitions of the same fixture and oracle are replicates of one task rather than independent tasks, `aggregate()` rightly collapsed repetitions into per-task solve deltas before running an exact two-sided binomial sign test at `improvement_alpha = 0.10`.

Look at the discrete combinatorics of an exact two-sided sign test over `n` non-tied tasks. The smallest attainable p-value occurs when every task moves in the same direction, yielding `2 / 2**n`:

- At 3 tasks: minimum `p = 2 / 8 = 0.250`
- At 4 tasks: minimum `p = 2 / 16 = 0.125`
- At 5 tasks: minimum `p = 2 / 32 = 0.0625`

With 4 admitted tasks and `improvement_alpha = 0.10`, **even a 4-for-4 unanimous capability win returned `p = 0.125`** and fell through to `no_change`. The promotion gate was arithmetically unreachable on 4-task benchmarks, and because most patches tie on several tasks already passing at baseline, realistic runs needed 8 or more tasks to produce 5 discordant pairs. Meanwhile, `EvaluationHandler` always executed `baseline` first and `candidate` second, confounding mid-pair provider throttling and prompt-cache warmup with candidate quality.

| Evolutionary Tail Defect | Archive / Code Symptom | Deterministic Fix |
| --- | --- | --- |
| **Unfenced lineage store** | 4 / 4 `SelectionEvent` runs picked ancestors 10–15 commits behind `HEAD` | Fence `eligibility()` to provenance descendants of `policy.root_lineage_ids` |
| **Placeholder root fitness** | Any `no_change` child (0.667 vs placeholder 0.0) Pareto-evicted the root | Require `valid_improved` paired measurement (`measured_effect`) before superseding parent |
| **Underpowered sign test & fixed order** | 4-task benchmark minimum `p = 0.125 > 0.10`; baseline always ran first | Gate on `minimum_significant_n(alpha)` power floor; counterbalance order via `pair_id` hash |

## The Deterministic Fixes

We closed the lineage, statistical power, and trial-order bugs in deterministic Python (`evolution/eligibility.py`, `evaluation/aggregate.py`, and commit `594c00d3` in `trials/harness.py`), and paired them with an explicit improvement-judge path (`43153eb5`):

```python
def campaign_scope(runtime: RuntimeContext, root_lineage_ids: Sequence[str]) -> set[str]:
    scope: set[str] = set(root_lineage_ids)
    for root_id in root_lineage_ids:
        for step in descendants(runtime.store, root_id, relations=("descends_from",)):
            scope.add(step.artifact_id)
    return scope

def minimum_significant_n(alpha: float) -> int:
    n = 1
    while n < 64 and (2 / (2**n)) > alpha:  # alpha=0.10 requires n >= 5 non-tied tasks
        n += 1
    return n

def pair_run_order(pair_id: str) -> str:
    digest = hashlib.sha256(f"{pair_id}:crucible-pair-order-v1".encode()).digest()
    return "candidate_first" if digest[0] % 2 else "baseline_first"
```

Hashing `pair_id` counterbalances baseline-first and candidate-first execution across roughly half of all pairs while staying 100% reproducible when a crashed trial resumes. And `aggregate()` now checks `n_tasks < minimum_significant_n(alpha)` up front, returning an explicit `below_task_power_floor` diagnostic rather than silently misclassifying an underpowered 4-for-4 win as `no_change`.

## Practical Takeaways

1. **Fence shared evolutionary archives by provenance graph, never global table scans.** If multiple runs share one SQLite store, parent selection must walk explicit `descends_from` edges from the campaign's pinned `root_lineage_ids` or it will eventually time-travel backward to an older commit.
2. **Never place unmeasured placeholder vectors on a Pareto frontier alongside measured children.** Evaluate baseline fitness on the same paired trial distribution or gate parent supersession on a confirmed `valid_improved` paired delta.
3. **Check discrete statistical power before spending trial tokens.** An exact two-sided sign test at `alpha = 0.10` cannot mathematically fire below 5 non-tied tasks (minimum p-value 0.0625), and sequential paired trials must counterbalance execution order to avoid mistaking provider cache drift for model progress.

Monograph and zero-dependency Python packages (`brief-guard`, `hermit-sandbox`, `evidence-gates`, `workbench`, `durable-supervisor`): [*Engineering Long-Horizon AI Agents*](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).
