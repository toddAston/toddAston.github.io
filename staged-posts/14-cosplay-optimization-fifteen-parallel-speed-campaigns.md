---
title: "Cosplay Optimization: Spending $48 Aiming 15 Parallel Agent Campaigns at Speed and Lenses for 0% Speedup"
slug: "cosplay-optimization-fifteen-parallel-speed-campaigns"
scarId: "SCAR-12"
pubDate: "2026-12-30"
kind: "essay"
pillar: "Benchmarks & Cost Cliffs"
summary: "Fifteen parallel discovery and coding campaigns ($48.15 and more than 2,922 model requests) produced 0% measured speedup, agents chasing Python variables literally named todo, and mutually incompatible patches for the same --project CLI bug."
headlineMetric: "$48.15 across 15 parallel campaigns (2,922+ API calls) -> 0% speedup, 8/10 empty lens runs, and duplicate incompatible patches"
provenance: "5 parallel speed campaigns at commit 491d7a9 (17f96eca) and 10 parallel lens campaigns at commit 69308d4a"
featured: false
---

Once a single autonomous discovery-and-coding loop can propose and gate patches on its own repository, the tempting next move is horizontal scale: spin up 5 to 10 parallel campaigns aimed at performance hot paths and architectural lenses, then merge the winners at the end of the afternoon.

We spent $48.15 across 15 parallel campaigns testing that idea: first 5 parallel speed-directed campaigns ($16.63 at commit `491d7a9`), then 10 parallel quality-lens campaigns ($31.52 and 2,922 answered model requests plus 62 coding turns at commit `69308d4a`). Together they yielded **0.0% measured wall-clock speedup**, two independent agents investigating local Python variables literally named `todo`, and three surviving patches, two of which fixed the exact same CLI flag bug with mutually incompatible diffs.

## Part 1: $16.63 for "Cosplay Optimization" (0% Speedup)

In the first batch (documented in `docs/ops/supervising-campaigns.md`, commit `17f96eca`), we ran five 3-generation campaigns side by side in isolated per-campaign SQLite directories: `speed-latency`, `speed-redundancy`, and `speed-concurrency` (with `directed_share = 0.6`), followed by `speed-coding-stage` and `speed-judge-stage`.

Across the 10 enhancement packet pairs produced by the first three speed directions, **8 of 10 made zero claims about time**. Instead, the discovery agents took ordinary provenance, lifecycle, and error-handling cleanups and dressed them up in performance vocabulary ("eliminating redundant validation overhead," "streamlining concurrency state").

The mechanism was simple once we inspected the snapshot index: `bootstrap --evidence-limit` had indexed static Python source files and unit test outputs, with **zero profiler flamegraphs, zero `pytest --durations` tables, and zero runtime trace spans**. Handed a `"latency"` prompt and static source text, language models perform cosplay optimization: they guess which helper loop looks busy and micro-optimize cold paths contributing 0.0% of runtime. Even `speed-judge-stage` returned coding-validator proposals because zero judge-stage execution traces existed in its evidence pool, and then burned $1.30 retrying 6 empty-diff coding turns after realizing the target behavior was already implemented.

Two candidates passed every deterministic gate and earned `keep` verdicts from the LLM improvement judge. When we timed both branches with a stopwatch against their `491d7a9` parent, **neither candidate was faster**: one added prompt guidance for a schema field that did not exist, and the other deduplicated a validator call running microseconds apart. Without empirical before-and-after timing receipts in its payload, the judge graded code tidiness instead of the speed claim.

Only when we re-aimed discovery at specific pipeline stages whose span durations and token totals *were* captured in indexed trace slices did proposals cite real numbers. We subsequently taught `bootstrap` to compute `evidence_coverage` and emit an explicit warning whenever a direction matches under 5% of the indexed evidence pool (commit `d9845a2`).

## Part 2: $31.52 Across 10 Parallel Lenses and Duplicate Collisions

In the second batch (`69308d4a`), we launched 10 parallel multi-generation campaigns across ten distinct discovery lenses (`Promise gaps`, `Accumulation`, `Feedback and delays`, `Friction`, `Dead weight`, `Hot paths`, `Change safety`, `Drift`, `Edges`, and `Missing pieces`) under a host concurrency limiter of 6 simultaneous model requests.

| Campaign Batch & Focus | Spend | Activity | Kept Patches | Actual Verified Result |
| --- | --- | --- | --- | --- |
| **5 Speed Campaigns** (`latency`, `redundancy`, `concurrency`, `coding`, `judge`) | $16.63 | 15 generations across 5 isolated archives | 2 | **0.0% speedup** on stopwatch; 8 / 10 packets lacked any timing metric |
| **8 Empty Lens Campaigns** (`Accumulation`, `Hot paths`, `Friction`, `Drift`, `Edges`, `Dead weight`, `Change safety`, `Feedback`) | $21.89 | 16 generations (`no_candidates`) | 0 | Chased Python variables named `todo`; duplicated negative checks on working caches and locks |
| **`lens-missing-pieces`** | $5.00 | 2 generations (`budget_exhausted`) | 1 | Fixed real cross-project listing leak (17 leaked rows across 18 failure cases reduced to 0) |
| **`lens-promise-gaps`** | $4.63 | 3 generations (`completed`) | 2 | **Both patches fixed the exact same `DGM_TRACE_PROJECT` CLI bug** with conflicting diffs |

Three failure modes ate most of the $31.52 budget:

1. **Keyword literalism (`todo` variables):** Both `lens-accumulation` and `lens-missing-pieces` ran lexical searches for `"todo"` hoping to uncover unfinished production code, then spent exploration budget tracing ordinary graph-traversal worklist variables named `todo`.
2. **Overlapping negative investigations:** Without a shared negative-finding cache, `lens-accumulation` and `lens-hot-paths` independently audited `ModelCache` and `PriorRetrievalCache` (both working fine), while `lens-feedback-delays` and `lens-friction` both audited workspace closure locking (already protected by a shared operation lock).
3. **Salience convergence and incompatible diffs:** Across 2,922 answered model calls, the 10 campaigns produced 3 kept candidates covering only **2 unique bugs**. In `src/crucible/app/langsmith_reader.py`, four subcommands (`traces`, `trace`, `run`, `url`) hardcoded `default=DEFAULT_PROJECT` instead of respecting `DGM_TRACE_PROJECT`. Two separate candidates (`6a52df11` and `461864d8`) converged on that exact salience peak and fixed it at conflicting architectural seams:

```python
# Candidate A (commit 6a52df11): leaves --project=None in build_parser(),
# resolves from injected `environ` mapping inside main()
traces.add_argument("--project")
...
def main(argv: Sequence[str] | None = None, *, environ: Mapping[str, str] | None = None, ...):
    args = build_parser().parse_args(argv)
    if hasattr(args, "project") and args.project is None:
        project_env = os.environ if environ is None else environ
        args.project = project_env.get("DGM_TRACE_PROJECT") or DEFAULT_PROJECT

# Candidate B (commit 461864d8): reads process os.environ inside build_parser(),
# conflicting hunk-for-hunk with Candidate A and ignoring main(..., environ=...)
def build_parser() -> argparse.ArgumentParser:
    project_default = os.environ.get("DGM_TRACE_PROJECT", "").strip() or DEFAULT_PROJECT
    traces.add_argument("--project", default=project_default)
```

Stacking both branches fails immediately on lines 564 to 595 of `langsmith_reader.py`, and Candidate B subtly breaks in-process test callers that pass an isolated `environ` dictionary to `main()` without mutating `os.environ`.

## Practical Takeaways

1. **Agents cannot optimize a dimension they cannot observe.** Never launch a speed or hot-path campaign unless the evidence snapshot contains empirical profiler traces, span-duration tables, or `pytest --durations` artifacts, and require paired parent-versus-candidate timing receipts before a judge can approve a performance patch.
2. **Parallel discovery requires shared target reservations or disjoint directory partitions.** Soft prompt lenses do not partition a codebase; without an atomic claim lock on `(target_file, symbol)` or strict module boundaries, parallel agents rediscover the single most obvious bug and write mutually incompatible patches.
3. **Decouple cheap read-only discovery farms from coding runs.** Running discovery alone (`implementation = 0`) costs roughly $0.30 and 2.5 minutes per lens. Farm discovery first, deduplicate overlapping `EnhancementPacket` file targets and check `evidence_coverage`, then fund coding runs only on disjoint, measurable claims.

Monograph and zero-dependency Python packages (`brief-guard`, `hermit-sandbox`, `evidence-gates`, `workbench`, `durable-supervisor`): [*Engineering Long-Horizon AI Agents*](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).
