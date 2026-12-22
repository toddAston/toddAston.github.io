We entered zero-trust AWS Fargate rollout with 13,032 passing local tests and 0 failures. Day 1 and pre-flight verification still hit four production-only failures: forged `"pass"` JSON on `stdout`, raw secrets persisted inside SQLite blobs, `Errno 30: Read-only file system: '/tmp/crucible'`, and 139 live cloud model calls with 0 exported LangSmith traces.

Why didn't 13,032 local `pytest` tests catch them? Because every one lived in a boundary local suites flatten out:

1. `stdout` JSON forgery: An adversarial candidate script printed a fake `"status": "pass"` JSON line to `stdout` and exited 0, fooling a line-scanning checker. Verdict emission had to move out of candidate-writable `stdout` into host-maintained assertions inside a networkless `bwrap` sandbox.
2. Display-only redaction + double-read TOCTOU (`commit 0d23e688`): Our evidence importer read output files twice (opening a TOCTOU gap between SHA-256 verification and archiving) and scrubbed `imported_output_excerpt` for UI display while embedding unredacted `manifest.model_dump()` bytes inside SQLite `artifacts.payload`.
3. Fargate Attempt 1 `Errno 30` (`commit f1fab41f`): With `host.inflight_dir=null`, our concurrency limiter fell back to `${XDG_RUNTIME_DIR:-/tmp}/crucible`. Locally `/tmp` is always writable; under Fargate `readonlyRootFilesystem: true`, `/tmp` crashed on startup until we pinned `root / "state" / "inflight"` on the writable job volume.
4. Silent 100% trace drop: Retry 2 ran 139 model calls cleanly, but `container_job.py:main` invoked `run_job()` directly, bypassing the `configure_tracing()` wrapper in the developer CLI.

Three takeaways:
1. Treat child `stdout` as untrusted attacker bytes; never parse verdicts from it.
2. Assert secret redaction against raw persisted database columns, not in-memory view fields.
3. Smoke-test the exact container `ENTRYPOINT` with `--read-only` and a non-root UID in CI.

Deeper patterns on zero-trust agent rollouts: https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents
