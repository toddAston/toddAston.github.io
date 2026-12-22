We cut our autonomous verification suite from 145 seconds down to 85 seconds (-41%) for $0 without changing a single line of Python.

The bottleneck wasn't Python CPU speed. Parallel coding agents uniquely punish budget DRAM-less NVMe SSDs.

A human developer touches one working tree at a time. An 8-worker autonomous harness concurrently materializes linked `git worktree` checkouts, hammers SQLite WAL journals with `fsync` barriers, and churns thousands of tiny `/tmp/pytest-of-*` and `__pycache__` files.

Our Linux box ran an Inland TN320 DRAM-less NVMe drive. Without onboard DRAM for its Flash Translation Layer mapping table, random 4 KB metadata writes thrashed the controller's tiny Host Memory Buffer. Worse, `uv` and `npm` caches had silently ballooned past 37 GB, starving the drive of over-provisioning slack and multiplying write amplification while 4.2 GB sat in stale swap.

Four hygiene fixes in `srv/tune-server.sh` dropped suite runtime by 60 seconds immediately:

```bash
systemctl enable --now /usr/share/systemd/tmp.mount
export TMPDIR=/dev/shm/crucible-tmp
printf 'vm.swappiness=10\n' > /etc/sysctl.d/90-swappiness.conf && sysctl -q -p /etc/sysctl.d/90-swappiness.conf
for p in /sys/devices/system/cpu/cpufreq/policy*/scaling_governor; do echo performance > "$p"; done
uv cache prune -q && npm cache clean --force
```

Three takeaways if you run local coding-agent servers:

1. Mount `/tmp` on `tmpfs` and run `pytest -p no:cacheprovider` so throwaway worktrees, scratch SQLite DBs, and bytecode caches stay in RAM and never hit NAND flash.
2. Put `uv cache prune` and `npm cache clean --force` on a weekly cron; agents churn environments fast enough to eat your SSD's free-space slack in days.
3. Spend the extra $20 for an NVMe drive with dedicated onboard DRAM whenever `git` object stores and persistent SQLite WAL files share the disk.
