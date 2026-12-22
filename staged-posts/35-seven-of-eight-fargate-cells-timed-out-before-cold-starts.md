---
title: "Why 7 of 8 1-vCPU AWS Fargate Cells Timed Out on 13,272 Tests (Before You Blame Cold Starts)"
slug: "seven-of-eight-fargate-cells-timed-out-before-cold-starts"
scarId: "SCAR-34"
pubDate: "2027-01-20"
kind: "field-note"
pillar: "Velocity & Observability"
summary: "Decomposing the single surviving Fargate shard of a 13,272-test baseline exposed 4 pytest interpreters fighting over 1 vCPU, a 3x test-count skew from equal-file sharding, and 2.98 GB of duplicate payloads."
headlineMetric: "7/8 1-vCPU Fargate cells timed out: 4 pytest interpreters on 1 core + 3x shard skew (261 vs 793 tests)"
provenance: "aws-pipeline-launcher/execution-strategy.md & Darwin_Godel_Machine commit e2b399e6"
featured: false
---

When 7 out of 8 1-vCPU AWS Fargate execution cells timed out running a 13,272-test Python baseline across 742 files, the immediate instinct was to blame Fargate cold starts and migrate the runner fleet onto persistent EC2 hosts. Decoding the per-process telemetry from the single cell that finished (commit `e2b399e6`) proved Fargate startup was not the culprit: we were spawning 4 `pytest` Python interpreters on a single vCPU while feeding them a 3x test-count skew.

## What the Surviving Shard Revealed

In that baseline experiment, a discovery task collected all 13,272 tests across 742 files in 43.26 seconds, then dispatched 8 parallel 1-vCPU Fargate cells. Seven cells hit their wall-clock timeout. One cell completed its 88 assigned files (1,659 tests) in 316.66 seconds and wrote its internal `pytest-cell-report.json` shard breakdown:

| Subprocess on 1-vCPU Cell | Assigned Files | Collected Tests | Elapsed Time | Exit Code |
| --- | --- | --- | --- | --- |
| `pytest-process-0` | 22 | 287 | 156.47s | 0 |
| `pytest-process-1` | 22 | 261 | 237.82s | 0 |
| `pytest-process-2` | 22 | 318 | 305.42s | 1 |
| `pytest-process-3` | 22 | 793 | 314.50s | 1 |

Three bugs sitting entirely above the cloud compute substrate jumped out of that single artifact:

1. **4 Python interpreters fighting for 1 vCPU:** Worker defaults launched four independent `pytest` processes inside a 1-vCPU container. Import-heavy Python test suites pay steep per-interpreter startup, AST import, and fixture-construction costs; running four interpreters on one core multiplied memory pressure and involuntary CPU context switching.
2. **Equal file counts hid a 3.04x test skew and 2.01x duration skew:** Dividing 88 test files into four "even" 22-file buckets gave `pytest-process-3` 793 tests (314.50s) while `pytest-process-1` got 261 tests and `pytest-process-0` finished in 156.47s. Every cell waited on its heaviest straggler bucket.
3. **2.98 GB of duplicate serialized repository payloads:** Across the 9 total invocations (1 collector plus 8 execution cells), each task ingested its own ~330.9 MB serialized source payload (2,978,193,960 bytes in aggregate) instead of pulling one content-addressed source bundle by digest.

## Fixing Scheduling and Accounting Before Touching Infrastructure

Migrating to a warm EC2 worker pool would have traded away Fargate's per-job kernel and ENI isolation boundary without fixing CPU oversubscription, straggler shards, or incomplete timeout accounting. Instead, we separated discovery, scheduling, and fail-closed result accounting (`execution-strategy.md`):

```python
# 1. Pin interpreter concurrency to physical vCPU allocation (no 4-on-1 thrash)
workers_per_cell = max(1, allocated_vcpus)

# 2. Longest Processing Time (LPT) bin-packing from historical durations
shards: list[list[str]] = [[] for _ in range(num_shards)]
loads = [0.0] * num_shards
for file_id, est_seconds in sorted(manifest_estimates, key=lambda x: x[1], reverse=True):
    lightest = min(range(num_shards), key=loads.__getitem__)
    shards[lightest].append(file_id)
    loads[lightest] += est_seconds

# 3. Fail-closed baseline invariant: timed-out shards never become "skipped"
assert collected_total == finished_total + explicitly_not_run_total
```

Alongside LPT packing, source acquisition normalizes and hashes the repository once into durable object storage so workers fetch a verified digest reference rather than re-serializing 331 MB per cell.

## Practical Takeaways

1. **Pin Python test worker processes to allocated vCPUs until measured otherwise.** `pytest -n auto` heuristics or hardcoded 4-worker defaults silently oversubscribe 1-vCPU containers; benchmark 1 worker per vCPU against 2 workers per vCPU before scaling cluster size.
2. **Never shard large test suites by equal file count.** One dense integration file routinely outweighs twenty unit-test modules. Separate `pytest --collect-only` discovery into a deterministic manifest and pack shards with Longest Processing Time (LPT) historical estimates.
3. **Enforce `collected == finished + explicitly_not_run` at aggregation.** A timed-out or crashed shard must remain an explicit `timed-out` or `worker-lost` failure, never silently omitted from a "passing" baseline receipt.
