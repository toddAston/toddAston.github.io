When 7 out of 8 1-vCPU AWS Fargate cells timed out running a 13,272-test Python suite across 742 files, our first instinct was to blame Fargate cold starts and migrate to persistent EC2 runners.

Decoding `pytest-cell-report.json` from the 1 surviving cell (commit `e2b399e6`, 316.66s) proved Fargate wasn't slow at all. Three self-inflicted scheduling bugs above the compute layer were burning our budget:

1. **4 Python interpreters on 1 vCPU:** Worker defaults spawned 4 concurrent `pytest` processes per 1-vCPU container, thrashing CPU context switches and Python import startup.
2. **Equal-file sharding hid a 3x test skew:** Splitting 88 files into four "even" 22-file buckets gave one process 261 tests (237.82s), another 287 tests (156.47s), and the straggler 793 tests (314.50s).
3. **2.98 GB of duplicate payloads:** All 9 tasks (collector + 8 cells) ingested their own ~330.9 MB serialized repo copy instead of fetching one immutable bundle by digest.

Before touching cloud infrastructure, we fixed the scheduler and accounting contract:

```python
workers_per_cell = max(1, allocated_vcpus)  # 1 interpreter on 1 vCPU

shards = [[] for _ in range(num_shards)]
loads = [0.0] * num_shards
for file_id, est_s in sorted(manifest_estimates, key=lambda x: x[1], reverse=True):
    idx = min(range(num_shards), key=loads.__getitem__)
    shards[idx].append(file_id)
    loads[idx] += est_s

assert collected_total == finished_total + explicitly_not_run_total
```

Three takeaways before migrating CI workloads off Fargate:

1. Pin `pytest` worker concurrency to physical vCPUs; import-heavy Python suites choke when `-n auto` or 4-worker defaults oversubscribe 1-vCPU tasks.
2. Pack shards by Longest Processing Time (LPT) from historical durations, never equal file counts.
3. Enforce fail-closed test accounting so timed-out shards never vanish into "skipped."
