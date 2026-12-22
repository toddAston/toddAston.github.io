---
title: "145s to 85s (-41%) for $0: Why Parallel Coding Agents Thrash DRAM-less NVMe SSDs"
slug: "parallel-coding-agents-thrash-dram-less-nvme-ssds"
scarId: "SCAR-31"
pubDate: "2027-01-17"
kind: "field-note"
pillar: "Velocity & Observability"
summary: "Moving ephemeral agent scratch off a DRAM-less NVMe SSD onto tmpfs, clearing 37 GB of stale package caches, and pinning CPU frequency cut a full autonomous test suite from 145s to 85s for $0."
headlineMetric: "145s -> 85s (-41%) suite runtime for $0; 37 GB+ hidden uv/npm cache bloat cleared"
provenance: "srv/tune-server.sh, pond_suite.sh, observability/reports/2026-09-24.md"
featured: false
---

Our full autonomous verification suite (`pond_suite.sh`) was taking 145 seconds per run on a dedicated Linux agent box, with 1-minute load averages spiking to 25.09 while daily CPU utilization averaged 3.1%. Four OS-level hygiene lines in `srv/tune-server.sh` cut that runtime to 85 seconds (-41%) for $0 without changing a single line of Python.

## Why Parallel Agent Harnesses Punish Budget NVMe Drives

Human developers generate mostly sequential disk I/O: edit a handful of files, run one targeted `pytest` command, commit. An 8-worker autonomous coding harness generates a completely different storage profile:

- Concurrent linked `git worktree` checkouts and throwaway `GIT_INDEX_FILE` materializations writing thousands of small working-tree files simultaneously.
- Continuous SQLite WAL `fsync` storms as parallel workers checkpoint lease tables, cost ledgers, and event logs.
- Heavy `pytest -n auto` churn creating and deleting `/tmp/pytest-of-*` scratch trees and `__pycache__` bytecode files on every verification pass.

Our server booted off an Inland TN320, a budget DRAM-less NVMe SSD. High-end NVMe drives carry dedicated onboard DRAM (typically 1 GB per TB of NAND) to hold the Flash Translation Layer (FTL) logical-to-physical block map in fast memory. DRAM-less controllers rely on a tiny Host Memory Buffer (HMB) window and swap FTL mapping pages off the NAND flash itself. Under parallel small-file metadata churn and frequent `fsync` barriers, that small translation cache thrashes constantly.

At the same time, months of autonomous container builds and environment checks had quietly bloated `uv` and `npm` package caches past 37 GB. Shrinking the SSD's free block pool starved its controller of over-provisioning slack and multiplied NAND write amplification, while 4.2 GB of stale pages lingered in swap under Linux's default swappiness.

## The 2-Minute Linux Fix

Instead of rewriting test fixtures first, we moved ephemeral scratch off NAND flash entirely and locked down host hygiene in `srv/tune-server.sh` and `pond_suite.sh`:

```bash
# 1. Put /tmp in RAM (git worktrees, SQLite scratch, pytest temp dirs never touch NAND)
systemctl enable --now /usr/share/systemd/tmp.mount
export TMPDIR=/dev/shm/crucible-tmp

# 2. Drop swappiness and flush 4.2 GB of stale swap back into available RAM
printf 'vm.swappiness=10\n' > /etc/sysctl.d/90-swappiness.conf && sysctl -q -p /etc/sysctl.d/90-swappiness.conf
swapoff -a && swapon -a

# 3. Pin amd-pstate governor to performance across all cores
for p in /sys/devices/system/cpu/cpufreq/policy*/scaling_governor; do echo performance > "$p"; done

# 4. Reclaim 37 GB+ of dead package caches and disable pytest disk cache writes
uv cache prune -q && npm cache clean --force
pytest -q -p no:cacheprovider -n auto --dist loadfile tests/
```

We also capped `systemd-journald` at `SystemMaxUse=200M` (down from roughly 1 GB) and installed a weekly `/etc/cron.weekly/dev-cache-prune` job so package caches could never silently fill the root partition again. Free space on `/` jumped to 41.5 GB, and full suite wall time dropped immediately from 145 seconds to 85 seconds.

## Practical Takeaways

1. **Mount `/tmp` on `tmpfs` and pass `-p no:cacheprovider` on agent verification hosts.** Ephemeral test repositories, throwaway SQLite databases, and `pytest` scratch directories have zero durability value after a verification gate exits; keeping them in RAM eliminates the bulk of small-file `fsync` stalls for free.
2. **Schedule automatic `uv` and `npm` cache pruning.** Autonomous agents resolve environments far more frequently than humans, and letting SSD free space dip below 15 to 20 percent degrades write performance sharply before the disk actually hits 100 percent full.
3. **Buy TLC NVMe drives with dedicated onboard DRAM for local agent servers.** When persistent `git` object stores and multi-gigabyte SQLite databases exceed `tmpfs` capacity, an SSD with dedicated FTL DRAM avoids the random-write latency cliff that stalls DRAM-less drives.
