---
title: "Why AWS ECS MISSING Is Not STOPPED: 33-Layer Offline Container Forensics and Catching Hidden SSM Disk Log FDs"
slug: "aws-ecs-missing-is-not-stopped-offline-container-forensics"
scarId: "SCAR-30"
pubDate: "2027-01-16"
kind: "essay"
pillar: "Cloud, Billing & AppSec"
summary: "How an expired ECS DescribeTasks MISSING response blocked a 96-table production migration, why we audited 33 OCI layers offline without running the container, and how /proc/<pid>/fd caught two hidden SSM log descriptors."
headlineMetric: "15-day ECS MISSING!=STOPPED task audited across 33 offline OCI layers + 2 open amazon-ssm-agent disk log FDs caught before streaming"
provenance: "Production cutover forensics commits 6dae16b, 052207bb, b6f46d44, 11086205, and read-only SSM fd provenance audit"
featured: false
---

In AWS ECS, `DescribeTasks` returning `MISSING` does not prove a container is `STOPPED`. When a 15-day-old `uncertain` Fargate campaign task blocked our 96-table, 5,023-row production PostgreSQL cutover (`exit 2`, `qualification_status=blocked`), AWS returned `MISSING` for the task ARN. That forced us to audit 33 digest-verified ECR image layers offline without executing the container, and later abort an anonymous Linux `memfd` stream over AWS Systems Manager when direct `/proc/<pid>/fd` inspection caught `amazon-ssm-agent` holding two open local disk log descriptors despite CloudWatch and S3 session logging being disabled.

Across four cloud forensics and reconciliation incidents (`commits 6dae16b`, `11086205`, `052207bb`, and `b6f46d44`), the recurring trap was identical: cloud control-plane absences (`MISSING`, empty log configs, or unwound exception stacks) look exactly like clean states if your reconciler is optimistic.

## 1. Why ECS `MISSING != STOPPED` (and 33-Layer Offline OCI Forensics)

Most ECS wrappers poll `describe_tasks(cluster=..., tasks=[arn])` and treat a task missing from `tasks[]` (returned in `failures[]` with `reason: "MISSING"`) as finished.

That shortcut breaks financial and state invariants. AWS ECS retains stopped task metadata for roughly one hour after termination. Once that window ages out, `MISSING` means *"ECS no longer holds the record,"* which is indistinguishable from querying the wrong cluster, hitting a truncated pagination loop, or losing track of orphaned child tasks whose spend was never reconciled. (In commit `11086205`, we also hardened `CustomerJobOperator` so `ecs.list_tasks` and `s3.list_objects_v2` track `seen_pages` continuation tokens and fail closed on pagination anomalies rather than issuing `stop_task` calls against partial inventories.)

When our production database migration rehearsal ran against a restored snapshot on PostgreSQL 17.11, the upgrade gate refused cutover because a 15-day-old operator-funded campaign still sat in an unreconciled state whose live ECS ARN now returned `MISSING`.

We refused to hand-edit the journal row to `STOPPED` or boot the legacy container image against live state (its normal tick loop could mutate tasks or trigger financial settlement). Instead, `deployment/legacy_recovery.py` (`commit 6dae16b`) verified cleanup offline:

1. **33-layer non-executing OCI extraction:** We pulled the exact immutable coordinator image digest (`sha256:f005856d...`) and extracted all 33 digest-verified tar layers offline in strict manifest order (applying tar replacements and OCI `.wh.` whiteout deletions without executing a single container instruction) to audit the seven pinned runner source files.
2. **Proving launch-before-marker ordering:** The extracted code proved the coordinator recorded every child launch intent *before* dispatch, drained active handlers, exported finished invocation journals, and wrote its version-pinned completion marker last. Pairing that code invariant with retained authenticated `STOPPED` captures proved zero unseen child tasks could exist.
3. **Honest ledger replay:** Inside a networkless Bubblewrap PostgreSQL harness (loopback-only namespace, mode 0700 UNIX socket, zero TCP listeners), we replayed the terminal observation twice for idempotence. Across 96 tables, only the target dispatch row and two append-only recovery-evidence rows changed, while keeping `cost_unresolved=true` and output verification `unverified` so database cleanup never fabricated a zero-dollar financial claim.

## 2. Mid-Batch `ConnectionClosedError` Discarding Paid Fargate Baselines (`052207bb`)

During multi-command Fargate verification batches (`run_gate_checks`), the harness ran parent baseline checks sequentially or in batches through `run_or_reuse()`. When commands 1 and 2 succeeded on Fargate (`exit 0`, paid and verified) and command 3 hit a transient socket drop (`ConnectionClosedError`), the raised exception unwound `run_or_reuse()` before returning its results list, throwing away the already-completed parent baseline receipts for commands 1 and 2.

Commit `052207bb` added a `ContextVar` side-channel collector (`src/crucible/implementation/coding/check_capture.py`) that records each remote `CheckResult` the instant its container finishes, before batch completion:

```python
_checks: ContextVar[list[CheckResult] | None] = ContextVar("remote_gate_checks", default=None)

@contextmanager
def capture_remote_checks():
    checks: list[CheckResult] = []
    token = _checks.set(checks)
    try:
        yield checks
    finally:
        _checks.reset(token)
```

In `nodes.py`, wrapping `run_or_reuse()` with `capture_remote_checks() as completed` lets the `except Exception:` block commit every genuinely finished `CheckResult` artifact and emit a `gate.batch_interrupted` event before re-raising, preserving paid receipts without ever fabricating a result for the interrupted command.

## 3. Split-Cluster ARN Regex Breaking Cost Reconciliation (`b6f46d44`)

When we moved untrusted repository-preparation cells out of the primary coordinator ECS cluster into a second isolated sandbox ECS cluster, `CostReconciliations` (`billing_cost_reconciliation.py`) immediately rejected valid terminal runs.

The reconciler validated every task ARN against a single cluster prefix:

```python
# Bug: assumed coordinator and child cells always share one ECS cluster ARN
re.fullmatch(re.escape(cluster.replace(":cluster/", ":task/")) + r"/[a-f0-9]{32}", arn)
```

Commit `b6f46d44` split cluster identity by task role, binding the coordinator ARN to `cluster` and child execution cell ARNs to `child_execution["cluster"]` (validated against `r"arn:aws:ecs:[a-z0-9-]+:[0-9]{12}:cluster/[A-Za-z0-9_-]+"`) before checking `task.get("clusterArn") == task_cluster` and `lastStatus == "STOPPED"`.

## 4. Catching Two Hidden `amazon-ssm-agent` Disk Log FDs Before Streaming into `memfd`

During release preparation, we needed to run a read-only historical admission check inside a production consumer container without writing 175 proprietary historical Python source files (837,401 bytes) onto the EC2 container host's filesystem. We built an in-memory loader that imported all 74 portal modules directly from a sealed anonymous Linux `memfd`, intended to stream over a single interactive AWS SSM Session Manager pipe (`AWS-StartInteractiveCommand`) with terminal echo disabled.

Every control-plane logging check came back clean:
- `SSM-SessionManagerRunShell` did not exist (`InvalidDocument`).
- `AWS-StartInteractiveCommand` version 1 configured zero CloudWatch Logs or S3 session destinations.
- `/etc/amazon/ssm/amazon-ssm-agent.json` was absent on the host.

Before streaming a single real byte, we ran a 43-line read-only `/proc` provenance probe (`agent-provenance-probe.py`) against the live `amazon-ssm-agent` (version 3.3.5390.0) process on the host:

```python
logs = 0
for f in (proc / "fd").iterdir():
    try:
        target = os.readlink(f)
        if target.startswith("/var/log/amazon/ssm/"):
            logs += 1
    except FileNotFoundError:
        continue
```

The probe returned `known_ssm_log_open_fds: 2` (alongside an active `auditd` daemon and `rpm -V` reporting `differences_or_error`). Even with CloudWatch and S3 session logging unconfigured, `amazon-ssm-agent` held two live file descriptors open under `/var/log/amazon/ssm/`, and AWS explicitly documents that local agent disk logging can persist temporary session transcripts independent of central destinations. Our controller's confidentiality gate failed closed and aborted the transmission before sending a single proprietary byte.

## Practical Takeaways

1. **Never alias ECS `MISSING` to `STOPPED`, and keep financial uncertainty explicit.** Require retained `STOPPED` receipts or offline digest-verified OCI layer proofs before unblocking migrations, and record `cost_unresolved=true` rather than inventing a zero-dollar settlement.
2. **Capture completed remote task receipts via a `ContextVar` out-of-band from batch return values.** When command `k` drops its connection mid-batch, commit receipts `1..k-1` inside the exception handler before re-raising, and bind ARN regex checks per task role across multi-cluster sandboxes.
3. **Inspect live `/proc/<pid>/fd` links before trusting "logging disabled" control-plane settings.** Absent CloudWatch/S3 SSM configurations and missing `/etc` config files do not prove zero disk retention; check what file descriptors the running agent actually holds open, or wrap sensitive streams in an end-to-end encrypted envelope before crossing SSM.

---

*For complete playbooks on zero-trust cloud forensics, financial reconciliation ledgers, and container isolation for AI agents, see [Engineering Long-Horizon AI Agents](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).*
