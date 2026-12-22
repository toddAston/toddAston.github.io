After running 46 paid Darwin-Gödel evolutionary agent campaigns (up to $20 per run across 8 SQLite archives), a read-only SQL audit returned a blunt number: zero statistically valid `ExperimentResult` runs had completed live.

Auditing the deterministic evolution tail against those live SQLite databases exposed three silent bugs that offline unit tests missed:

1. **15-commit backward time travel:** Shared SQLite archives called `all_lineage_nodes()` without campaign fencing. In 4 of 4 `SelectionEvent` runs, tie-breaking picked an ancestor 10 to 15 commits behind `HEAD` (`109a49f` vs `fd07a4f`).
2. **Pareto root suicide:** Bootstrapping seeded roots with placeholder fitness (`solve_rate: 0.0`, `wall_ms: 1e9`), while children stored measured vectors. Any `no_change` child tying a 0.667 baseline dominated the placeholder 0.0 root and evicted the baseline.
3. **Unreachable 4-task gate:** Under an exact two-sided sign test (`2 / 2**n`), 4 tasks have a minimum p-value of 0.125, making `improvement_alpha = 0.10` unreachable even on a 4-for-4 sweep.

```python
def campaign_scope(runtime: RuntimeContext, root_ids: Sequence[str]) -> set[str]:
    scope = set(root_ids)
    for root_id in root_ids:
        for step in descendants(runtime.store, root_id, relations=("descends_from",)):
            scope.add(step.artifact_id)
    return scope

def minimum_significant_n(alpha: float) -> int:
    n = 1
    while n < 64 and (2 / (2**n)) > alpha:  # alpha=0.10 -> n >= 5
        n += 1
    return n
```

Takeaways:
1. Fence shared lineage stores by `descends_from` provenance edges, never global table scans.
2. Never place unmeasured placeholder root vectors on a Pareto front beside measured children.
3. Verify statistical power floors and counterbalance trial order (`594c00d3`) before burning API budget.

Architecture monograph and Python packages: https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents
