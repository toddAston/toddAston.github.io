---
title: "Contextual Drag: Why Our Pre-Digested Spec Pipeline Went 0-for-20 Against a Bare Prompt, Saving 146 Story Points"
slug: "contextual-drag-pre-digested-spec-pipeline"
scarId: "SCAR-03"
pubDate: "2026-12-23"
kind: "field-note"
pillar: "Multi-Agent & Specs"
summary: "A 20-trial paired ablation and a 40-run pre-build kill gate showed that handing a coding agent an auto-generated specification and file-localization bundle suppresses primary code search (0-for-20 wins, McNemar p = 0.0156; 0.45 vs 0.70 localization)."
headlineMetric: "0-for-20 paired wins (McNemar p = 0.0156); 0.45 vs 0.70 localization; 146 story points saved"
provenance: "20-trial paired downstream ablation (commits ae63ddc6, f052ccbb, 6a597c5a) and 40-run localization kill gate (commit 827500a)"
featured: false
---

We built an automated specification and file-localization front-end to hand our coding agent an implementation-ready architectural brief before it touched a repository, then tested it against a bare prompt in a 20-trial paired ablation (commits `ae63ddc6` and `f052ccbb`). The pre-digested handoff won 0 of 20 paired runs (McNemar p = 0.0156), and killing the planned 51-ticket localization roadmap saved 146 story points.

## Measuring Downstream Code, Not Handoff Prose

Prior evaluations had graded our specification handoffs on readability, provenance accuracy, and structural completeness. None of those metrics measured whether downstream code actually passed more tests.

To test downstream implementation directly, we isolated 10 behavioral tasks across six Python and JavaScript repositories (`express`, `dayjs`, `immutable`, `github-readme-stats`, `pylint`, and `sympy`) inside standalone single-commit checkouts (`init_tree == base_tree`, dependencies pre-installed, gold history stripped). Across two full replicates (20 paired runs on `claude-sonnet-5` with a 60-turn cap), the bare repository-aware prompt passed hidden behavioral oracle tests on 7 of 10 tasks in both replicates. The pre-digested handoff passed 3 of 10 and 4 of 10, producing 0 handoff-only wins and 7 bare-prompt-only wins.

## Why Confident Context Hurts Strong Agents

Transcript telemetry exposed the mechanism immediately:

| Condition | Oracle Pass Rate | Repo Searches / Run | First Edit Turn | Healthy Discovery Ratio |
| --- | --- | --- | --- | --- |
| **Bare repository-aware prompt** | **14 / 20 (0.70)** | **5.5** | **Turn 27.0** | **0.631** |
| **Pre-digested spec handoff** | 7 / 20 (0.35) | 2.5 | Turn 16.6 | 0.271 |
| **De-anchored prompt wrapper** | 8 / 20 (0.40) | 3.35 | Turn 19.4 | 0.354 |
| **Softened candidate-file pointers** | 9 / 20 (0.45) | 3.6 | Turn 20.1 | 0.360 |

Handing a capable model a confident causal theory and candidate edit surface induces contextual drag. Instead of searching the repository and verifying local invariants, the agent trusts the summary and starts editing 10 turns earlier after half as many searches.

On an `immutable` defect, the upstream handoff blamed `deepEqual.js`; the handoff-guided agent edited `deepEqual.js`, inverted a test assertion, and scored 0 of 22 on hidden checks, while the bare agent searched the tree and fixed `CollectionImpl.js` (22 of 22). On a `github-readme-stats` feature ticket, the handoff framed the request as documentation, so the agent edited only `README.md` while the bare agent shipped the code feature. Including upstream synthesis (~$2.50 and 180 seconds per task on top of $8.04 execution versus $9.45 bare), the pre-digested pipeline was slower, costlier, and half as accurate.

## The Two-Hour Kill Gate That Saved 146 Story Points

Before building a 51-ticket, 146-story-point adaptive localization backlog, we wired a pre-build kill gate (`transforms.py` and `arm_metrics.py`, commit `827500a`) over 40 fresh concurrent runs (`run_gate_parallel.py`):

```python
def evaluate_localization_kill_gate(bare_rate: float, soft_rate: float, net_wins_vs_bare: int,
                                    soft_discovery: float, baseline_discovery: float) -> str:
    # Frozen shipping bar: candidate localization must strictly beat the bare prompt,
    # not merely improve over an earlier handoff format.
    if bare_rate > soft_rate and net_wins_vs_bare <= -2:
        return "KILL_PREMISE_DISPROVEN"
    if soft_rate > bare_rate and net_wins_vs_bare >= 2 and soft_discovery >= baseline_discovery:
        return "CONTINUE_BUILD"
    return "STOP_AND_REPLICATE"
```

Softening candidate file pointers into tentative hints raised resolution from 0.35 to 0.45, and stripping the candidate file section altogether raised healthy discovery to 0.79 while leaving resolution stuck at 0.35. Every variant still lost to the 0.70 bare prompt (`KILL_PREMISE_DISPROVEN`), stopping four planned epics in two hours of compute.

## Practical Takeaways

1. **Grade context pipelines on downstream diffs, never intermediate prose.** A clean architectural brief that halves an agent's `grep` and file-read calls is actively degrading your pass rate.
2. **Freeze a "beat the bare prompt" kill gate before building multi-sprint agent infrastructure.** Comparing v2 of an orchestrator only against v1 hides the possibility that both lose to letting the model read the repository directly.
3. **Move guardrails after the edit, not before the search.** Let the model explore raw source code freely, then enforce hard path, dependency, and test-integrity boundaries deterministically on the resulting git diff.

*For deterministic post-edit boundary checks without prompt bloat, see our open-source [`brief-guard`](https://github.com/toddAston/brief-guard) gate.*
