---
title: "Two Expensive Agent Tools That Lost to grep: Our 711,101-Edge AST Graph and a 54-Run Paired RAG A/B"
slug: "two-expensive-agent-tools-lost-to-grep"
scarId: "SCAR-09"
pubDate: "2026-12-16"
kind: "essay"
pillar: "Benchmarks & Cost Cliffs"
summary: "Paid paired A/B evaluations showing why a 711,101-edge static AST impact graph shipped zero patches while burning $3.98 of a $4.00 cap, and why binding semantic vector search on small repositories added an 8% input-token tax for zero pass@1 gain."
headlineMetric: "711,101 edges lost 0-2 to grep ($3.98/$4.00 burned); 54-run RAG A/B p = 0.12 (+8% token tax)"
provenance: "Darwin_Godel_Machine commits 0ee3d36b & c24bd92d; replicate commits 16a9f8e7, 7da523f1, 20f3bce"
featured: true
---

Work on coding agents long enough and `grep` plus `read_file` starts to feel too primitive. The obvious next step is building a static AST call-graph index and semantic vector search (RAG).

I built both, tested both in paid paired A/B runs, and ended up gating both off by default on ordinary repositories.

Here are the numbers and failure modes from those two experiments.

---

## 1. 127,059 Symbols, 711,101 Edges, Zero Merged Patches

The hypothesis was straightforward: coding agents break callers in multi-file repositories because lexical search misses structural reverse dependencies. If we pre-index the codebase with Python `ast` and JS/TS/TSX `tree-sitter`, then require the planner to dispose of every reverse-dependency `ImpactItem` (`change_required`, `verified_unaffected`, `unresolved`), broken callers should drop.

Building the indexer was fun engineering:

- Across 1,314 tracked files, it extracted 127,059 symbols and 711,101 relationships into a 163 MB compressed cache.
- Along the way we had to work around a native `py-tree-sitter` 0.26.0 segfault past line or column 256 (borrowed-reference C accessors) and fix a lookup bottleneck where loading a warm cache initially took 91.7s instead of 18.7s.

Then we ran an 8-campaign paid A/B against plain `grep` and `read_file`:

1. **No recall lift on file localization.** On the initial Python and JS pairs, plain `grep`/read and the 711,101-edge graph cited the exact same 5/5 and 6/6 source regions.
2. **0-for-2 versus 2-for-2 on working patches.** On the follow-up Python bug pairs with runtime holdout tests, both plain-`grep` runs shipped working fixes ($0.19 and $0.30). Both AST-graph runs shipped zero patches:
   - Under strict mode (`on_incomplete="defer"`), the planner stalled on ambiguous dynamic `records.append` call edges.
   - Under permissive mode (`on_incomplete="record"`), copying dozens of long hash IDs into structured disposition payloads caused the planner to trip duplicate and scope validators.
3. **Burning $3.98 of a $4.00 cap on static edge paperwork.** In a follow-up run on a seeded repair task, a common helper fanned out to 564 `pending` impact items. The planner spent 260 model requests and 285 tool calls reviewing 45 of the 564 edges, spent $3.98 of its $4.00 cap, and exited on `budget_exhausted` before editing a line of code.

Static reverse-dependency graphs over-approximate badly on common method names (`append`, `get`, `.d.ts` exports). Turning static call edges into mandatory model paperwork turns `O(1)` edits into `O(fanout)` busywork. Expose AST lookups on demand for navigation, not as a mandatory per-edge checklist.

---

## 2. 11 Semantic Searches Against an Empty Table, and a 54-Run Paired A/B

In a separate repository (`replicate`), we ran a 30-run study (10 models across 3 tasks) to evaluate `vector_search`.

In the tool logs, `vector_search` was called 11 times. All 11 times, the model immediately ignored it and fell back to `grep` or `read_file` to locate the answer.

We nearly deleted `vector_search` on the spot for noisy embeddings. Before doing that, we upgraded trace logging to record full tool-return bodies instead of tool names alone.

Every `vector_search` call in every benchmark run had returned:

```text
No matching passages in the index.
```

**First bug (silent path split):** The ingest pipeline wrote to `<root>/data`, while the study runner opened `eval/model_study/.data`. In normal CLI usage those paths resolved to the same place; inside the study runner, `vector_search` opened a fresh empty table. Models were not ignoring bad embeddings. They were recovering cleanly from an empty index.

**Second finding (the post-fix A/B):** We unified the data path (`7da523f1`) and ran a 54-run paired A/B (9 models across 6 tasks on 14-file and 40-file corpora):

- File precision jumped to 100% (6/6 on `vector_hit_next_read`): whenever a model read a file after `vector_search`, it opened the top hit.
- Aggregate `pass@1` came out to 70% with vector search versus 78% without it (38/54 versus 42/54).
- Paired disagreement analysis (`ab_vector.py`) showed 50/54 identical outcomes, 0 wins, and 4 losses, and none of the 4 losing runs had called `vector_search` at all (exact two-sided sign test p = 0.12, ordinary sampling noise).
- Even when unused, advertising the `vector_search` JSON schema added 986 input tokens per run (+8%) for zero solve-rate gain on corpora under 40 files.

We ended up decoupling index builds from tool binding, setting `vector_min_bind_files = 25` and reporting `"Vector tool: withheld"` in `status` on small workspaces.

## Three Practical Takeaways

1. Log full tool return bodies before judging agent trajectories. An empty index and bad embeddings look identical when traces only record tool names.
2. Pair your evaluation runs and check an exact sign or McNemar test. Four random flips across 54 runs (p = 0.12) look like an 8-point regression if you only compare aggregate pass rates (70% versus 78%; we put our zero-dependency paired McNemar and bootstrap check in `evidence-gates` for this reason).
3. Every bound tool schema pays a permanent token tax. Until a repository outgrows `grep`, withholding redundant retrieval tools saves budget without hurting accuracy.

---

Monograph and zero-dependency Python packages (`brief-guard`, `hermit-sandbox`, `evidence-gates`, `workbench`, `durable-supervisor`): [*Engineering Long-Horizon AI Agents*](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).
