---
title: "What 13,032 Passing Local Tests Missed on Day One of Zero-Trust AWS Fargate"
slug: "what-thirteen-thousand-local-tests-missed-on-fargate-day-one"
scarId: "SCAR-28"
pubDate: "2027-01-14"
kind: "essay"
pillar: "Cloud, Billing & AppSec"
summary: "Entering AWS Fargate rollout with 13,032 green local tests still missed four production-only failures: forged stdout JSON verdicts, raw secrets in SQLite blobs, Errno 30 on read-only /tmp, and 100% dropped LangSmith traces."
headlineMetric: "13,032 passing local tests missed stdout JSON forgery, unredacted SQLite blobs, Fargate Errno 30 on /tmp, and 100% dropped traces"
provenance: "Zero-trust AWS Fargate rollout postmortem and commits 0d23e688, c2f74af2, f1fab41f, and 5e4caede"
featured: false
---

We entered zero-trust AWS Fargate qualification at commit `021ba61e` with 13,032 passing local tests, 20 explicit skips, and zero failures. Between pre-flight adversarial verification and Day 1 Fargate launches, four bugs still broke containment, secret hygiene, startup, or observability: a forged `"pass"` JSON line on `stdout`, raw credentials persisted inside SQLite receipt blobs alongside scrubbed UI excerpts, `OSError: [Errno 30] Read-only file system: '/tmp/crucible'`, and 139 live cloud model requests that exported zero LangSmith traces.

None of the four was a flaky test. Every one lived in a seam that local `pytest` suites structurally flatten out: shared writable `/tmp`, in-memory or single-layer artifact assertions, trusted child-process `stdout`, and unit tests that invoke worker functions directly instead of booting the container entrypoint.

## 1. Candidate `stdout` JSON Forgery

When a harness evaluates untrusted candidate patches inside a sandbox, it needs a structured verdict from the checker runner. Our initial answer-repair checker executed candidate code and parsed structured JSON result lines from the child process's `stdout`.

During adversarial qualification review before paid admission, the independent reviewer wrote a trivial exploit candidate: instead of solving the ratio-domain specification, the candidate script printed a well-formed checker `"status": "pass"` JSON object directly to `stdout` and exited 0. The first checker read the forged line and marked the broken candidate green.

Any byte stream writable by candidate code (or by `conftest.py` and imported modules sharing file descriptors 1 and 2) is untrusted attacker output. Fixing it required taking verdict serialization completely out of candidate-visible `stdout` and moving verification to host-maintained assertions inside a networkless Bubblewrap (`bwrap`) sandbox bound to sealed, hash-verified receipt files.

## 2. Display-Only Secret Redaction and a Double-Read TOCTOU Window

Our execution-evidence importer (`src/crucible/evidence/execution.py`) validated command output files against `sha256:` digests, scrubbed secrets via `redact()`, and committed `ExecutionEvidenceReceipt` records into SQLite. Local redaction unit tests checked `receipt.imported_output_excerpt` (the bounded string rendered in logs and agent prompts) and saw every token cleanly masked.

Inspecting the actual persisted SQLite JSON payload (`commits 0d23e688` and `c2f74af2`) exposed two bugs in twelve lines of code:

1. **A double-read TOCTOU window:** `validate_execution_manifest()` read `path.read_bytes()` from disk to verify `manifest.output_digest`, and `_bounded_output()` opened `path.read_text()` a *second* time to slice and redact the excerpt. If the file changed between reads, the archived excerpt was no longer the byte sequence whose SHA-256 had just been verified.
2. **Display-only scrubbing:** `commit_execution_evidence()` archived `manifest.model_dump(mode="json")` inside the SQLite receipt alongside the scrubbed `imported_output_excerpt`, without redacting `manifest_data["output_excerpt"]`. The UI and prompt slice looked clean while raw unredacted bytes sat permanently inside `artifacts.payload`.

```python
# Fixed in commit 0d23e688: single read, validate raw bytes, redact every persisted copy
captured = _capture_output(manifest, base_dir)
reasons = _validate_execution_manifest(manifest, snapshot, captured)
excerpt, truncated = _bounded_output(manifest, captured)
manifest_data = manifest.model_dump(mode="json")
# Validate exact bytes first, then redact embedded manifest fields before deriving receipt ID
manifest_data["output_excerpt"] = redact(manifest_data["output_excerpt"])
manifest_data["environment"] = redact_value(manifest_data["environment"])
manifest_data["workload"] = redact_value(manifest_data["workload"])
```

## 3. Fargate Attempt 1: `Errno 30` on `/tmp/crucible`

With the 13,032-test suite green and nine Fargate readiness probes passing, we launched the first real zero-trust customer Fargate campaign (coordinator task `:11` with `readonlyRootFilesystem: true`, paired with credential-free execution cells `:9` with no IAM task role and no secrets).

Attempt 1 died during initial discovery before sending a single model token (two budget reservations were cleanly released unsent):

```text
fatal_infrastructure_state (invalid_environment)
OSError: [Errno 30] Read-only file system: '/tmp/crucible'
```

In the frozen production config, `host.inflight_dir` defaulted to `null`. When `null`, the provider concurrency limiter fell back to `${XDG_RUNTIME_DIR:-/tmp}/crucible` and ran `mkdir` before acquiring its lockfile. On every developer workstation and CI runner, `/tmp` is writable. Inside our locked-down Fargate coordinator task (`readonlyRootFilesystem: true`, no `XDG_RUNTIME_DIR`, and no `/tmp` scratch volume mounted on that task definition), `/tmp` lived on the read-only root image.

Commit `f1fab41f` fixed it in one explicit binding inside `src/crucible/container/job.py` without weakening `readonlyRootFilesystem: true`:

```python
# Keep the host-wide provider lock inside this job's operator-owned writable state volume,
# outside the ephemeral per-attempt directory removed during finalization.
"host.inflight_dir": str(root / "state" / "inflight"),
```

(Auditing Attempt 1's failed archive also caught a read-side funnel bug where `supervisor/funnel.py` counted unsent pre-flight budget reservations as committed provider requests; commit `5e4caede` separated reserved exposure from committed requests without mutating historical archives.)

## 4. Fargate Retry 2: 139 Model Calls and Zero LangSmith Traces

We published the immutable `5e4caede` image (`sha256:f546a739...`), verified it locally as UID 10001 with a read-only root filesystem and disabled network, and launched Retry 2 on Fargate.

Retry 2 ran cleanly across 81 semantic attempts and 139 committed model requests, exported 22 versioned S3 artifacts (263.2 MB) with verified SHA-256 hashes, and tore down its temporary NAT and network resources cleanly. When we opened LangSmith to inspect the discovery spans, both the `DGM` and `default` projects contained **zero traces** (`trace.exported` count = 0).

The cause was a four-line entrypoint bypass. Local runs entered through `cli/app.py` or `supervisor/cli.py`, both of which called `configure_tracing(..., executing=True)` in `src/crucible/app/tracing_env.py` to initialize telemetry and install the secret-masking tracer before invoking the runner. The cloud container entrypoint (`src/crucible/cli/container_job.py:main`) called `run_job()` directly, skipping `configure_tracing()` altogether. Every unit test for `run_job()` mocked or bypassed CLI bootstrap, and every CLI test skipped the Fargate container wrapper.

## Practical Takeaways

1. **Never parse security or test verdicts from a child process's `stdout`.** Any code running inside the candidate Python interpreter or shell can print forged JSON lines before exiting; emit verdicts over a dedicated host-side mechanism or sealed out-of-band receipt.
2. **Test secret redaction against raw SQLite/Postgres table bytes, not getter properties.** Capture mutable files into memory once (`bytes`), verify SHA-256 digests on the raw bytes, and assert in tests that `SELECT payload FROM artifacts` contains zero unredacted substrings anywhere in nested serialized dicts.
3. **Run at least one CI smoke test through the exact container `ENTRYPOINT` with `--read-only` and non-root UID.** Thirteen thousand in-process `pytest` tests will never catch a fallback to `/tmp` under `readonlyRootFilesystem: true` or an initializer that only runs in your developer CLI wrapper.

---

*For full patterns on zero-trust agent sandboxes, sealed receipts, and production rollout gates, see [Engineering Long-Horizon AI Agents](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).*
