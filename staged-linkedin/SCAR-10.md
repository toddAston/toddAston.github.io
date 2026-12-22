Across a 30-run multi-model benchmark, agents called `vector_search` 11 times and abandoned its output 11 out of 11 times, falling back to `grep` or `read_file` to find the answer.

Because early traces logged tool names and latency without tool return bodies, we nearly deleted RAG for noisy embeddings. Logging byte-capped tool return payloads (`TRACE_VERSION` 3) before running a paired A/B (`ab_vector.py`) showed every single `vector_search` call had returned `"No matching passages in the index."`

```python
# Bug: ingest wrote <root>/data; benchmark opened eval/model_study/.data
# Fix (16a9f8e7 & 20f3bce): unified host path + per-run schema gate
def host_data_dir(host: Any, root: Path) -> Path:
    declared = getattr(getattr(host, "paths", None), "data_dir", None)
    return Path(declared) if declared else data_dir(root)

def should_bind_vector_tool(host: HostConfig, settings: Settings) -> bool:
    return host.vector_enabled and settings.retrieval.binds_vector(
        host.source.markdown_files  # vector_min_bind_files = 25
    )
```

Normal single-folder runs resolved both paths to `data/`. Inside the isolated benchmark folder, `vector_search` opened an empty table on every query.

After unifying the path (`7da523f1`), our 54-pair A/B (9 models across 6 tasks) showed:
- Next-read precision hit 6 of 6 (100%): whenever `read_file` followed `vector_search`, it opened the top hit.
- Arms agreed on 50 of 54 pairs (0 wins, 4 losses where `vector_search` was never called; sign test p = 0.12).
- Binding the `vector_search` JSON schema added +986 input tokens (+8%) per run on small workspaces.

Takeaways:
1. Log tool return bodies before pruning tools; empty tables and bad embeddings look identical in name-only traces.
2. Gate per-run schema binding (`vector_min_bind_files = 25`) separately from index builds to avoid an 8% token tax on small repos.

Architecture monograph and Python packages: https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents
