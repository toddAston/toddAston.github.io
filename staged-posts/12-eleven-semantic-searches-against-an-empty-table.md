---
title: "11 Semantic Searches Against an Empty Table: Log Tool Return Bodies Before You Delete RAG"
slug: "eleven-semantic-searches-against-an-empty-table"
scarId: "SCAR-10"
pubDate: "2026-12-28"
kind: "field-note"
pillar: "Benchmarks & Cost Cliffs"
summary: "Across a 30-run multi-model benchmark, agents called vector_search 11 times and abandoned it 11 times for grep because an unlogged path split left every query reading an empty directory."
headlineMetric: "11/11 abandoned vector_search calls hit an empty index; +986 tokens (+8%) schema tax gated at vector_min_bind_files = 25"
provenance: "30-run and 54-pair retrieval benchmark across commits 16a9f8e7, 7da523f1, and 20f3bce"
featured: false
---

Across a 30-run multi-model retrieval benchmark (10 models evaluated across 3 repository tasks), agents called `vector_search` 11 times and abandoned its output 11 out of 11 times, immediately falling back to `grep` or `read_file` to locate the cited answer.

On our early trace dashboard, semantic search looked like dead weight. Because `TRACE_VERSION` 2 recorded tool names, input arguments, token counts, and latency without storing tool return payloads, the sequence `vector_search` followed by `grep` read as a clear verdict against noisy embeddings. We opened a ticket to strip RAG out of the harness.

Before deleting the retrieval pipeline, we upgraded trace capture (`TRACE_VERSION` 3) to record byte-capped tool return bodies, then ran a paired A/B (`eval/model_study/ab_vector.py`). Every single `vector_search` call in the benchmark had returned:

```text
No matching passages in the index.
```

## The Path Split Behind 11 Empty Queries

Models were not rejecting weak vector chunks. They were recovering from an empty table caused by a path split between ingestion and runtime setup:

```python
# Before: ingest wrote to <root>/data; benchmark VectorSetup opened host.paths.lancedb
# pipeline.py:  store = open_store(host.vector_store, paths.data_dir(root), dimension=dimension)
# harness.py:   store = open_store(self.host.vector_store, Path(self.host.paths.lancedb).parent, ...)

# Fix (commits 16a9f8e7 & 20f3bce): one host-aware resolver + per-run schema gate
def host_data_dir(host: Any, root: Path) -> Path:
    declared = getattr(getattr(host, "paths", None), "data_dir", None)
    return Path(declared) if declared else data_dir(root)

def should_bind_vector_tool(host: HostConfig, settings: Settings) -> bool:
    return host.vector_enabled and settings.retrieval.binds_vector(
        host.source.markdown_files  # vector_min_bind_files = 25
    )
```

In a normal checkout, `host.paths.data_dir` and `paths.data_dir(root)` both resolved to `<root>/data`. Inside the isolated benchmark runner, the host configuration pointed `vector_search` at `eval/model_study/.data`, while `run_ingest` still wrote embeddings to `<root>/data`. Every benchmark search opened a fresh, empty LanceDB table.

## What the 54-Pair Rerun Actually Showed

After routing ingestion, `VectorSetup`, and `replicate status` through `paths.host_data_dir` (commit `16a9f8e7`), we reran a 54-pair A/B across 9 frontier models and 6 tasks over 14-file and 40-file corpora (commit `7da523f1`):

| Metric (54 Model-by-Task Pairs per Arm) | `vector` Bound | `no-vector` (`grep` + `read_file`) | Delta / Verdict |
| --- | --- | --- | --- |
| Next-read precision (`vector_hit_next_read`) | **6 / 6 (100%)** | n/a | Top hit matched next `read_file` every time |
| Task `pass@1` | 70% (38 / 54) | 78% (42 / 54) | 50 / 54 identical pairs |
| Individual check pass rate | 89% | 92% | 0 vector wins, 4 losses (0 called tool) |
| Exact two-sided sign test | n/a | n/a | **p = 0.12** (run-to-run noise) |
| Mean input tokens per run | Baseline + 986 | Baseline | **+986 tokens (+8% schema tax)** |

Once pointed at real embeddings, `vector_search` retrieved accurately: all 6 times an agent followed `vector_search` with `read_file`, it opened the returned file, including ranking the right current document first on both distractor-overload queries. Yet none of the 4 pairs where `vector` lost to `no-vector` had even invoked `vector_search`. Binding the tool's JSON schema and system-prompt guidance taxed every run by 986 input tokens (+8%) on workspaces small enough for `grep` to sweep in one call.

We kept index build thresholds untouched (`vector_min_file_count = 200` or 5 MB) and gated per-run tool binding behind `vector_min_bind_files = 25`, printing `"Vector tool: withheld"` in `replicate status` whenever an index stays dormant.

## Practical Takeaways

1. **Log byte-capped tool return bodies before pruning tools.** Name-only traces cannot distinguish noisy rankings from an empty index path.
2. **Decouple index building from per-run tool binding.** Every bound tool schema adds a fixed prompt-prefix tax (+986 input tokens per run here) even on runs that never call it.
3. **Evaluate tool ablations on paired disagreements, not raw averages.** Comparing 70% against 78% looks like an 8-point regression until paired analysis shows 50 of 54 identical pairs and zero tool calls on the 4 flips (sign test p = 0.12).

Monograph and zero-dependency Python packages (`brief-guard`, `hermit-sandbox`, `evidence-gates`, `workbench`, `durable-supervisor`): [*Engineering Long-Horizon AI Agents*](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).
