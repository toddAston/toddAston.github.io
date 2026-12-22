---
title: "When Total LLM Batch API Failure Looks Identical to \"Zero Conflicts Found\" (Six Fail-Open Bugs Caught Offline)"
slug: "when-llm-batch-api-failure-looks-like-zero-conflicts"
scarId: "SCAR-20"
pubDate: "2027-01-06"
kind: "essay"
pillar: "Postgres, POSIX & State"
summary: "How an account spend-limit HTTP 400 forced a zero-token offline audit of our Anthropic Message Batches pipeline, uncovering six fail-open and accounting bugs where complete batch rejection returned the exact same output as a clean conflict scan."
headlineMetric: "6 offline-caught Batch API bugs where HTTP 400 failure returned identical output to \"0 conflicts found\""
provenance: "Commits 6cb762a1 & d21e8ce (src/dce/resolve_llm.py, src/dce/consistency.py, 893 tests / 51 batch-fault tests)"
featured: false
---

Before enabling Anthropic's Message Batches API (50% token discount) for pairwise requirement-conflict scanning on large specification bundles, we built a 10-requirement validation corpus seeded with three deliberate contradictions (22 candidate requirement pairs) and hit an account spend cap (`400 invalid_request_error`) on the very first preflight probe. Forced to audit our batch code path offline with zero live tokens spent, we uncovered six bugs—led by a silent fail-open catch block where total HTTP 400 batch rejection produced the exact same stdout, exit code, and empty conflict list as `"Zero conflicts found"`.

Had the spend cap not blocked our live run that afternoon, any wire-format regression, model deprecation, or quota error in batch mode would have certified contradictory specifications as conflict-free.

---

## Why Per-Call Fail-Open Turned Into Silent Whole-Scan Blindness

In our requirements consistency engine (`dce`), pairwise LLM conflict scouting is intentionally fail-open at the pair boundary: if one candidate pair out of 200 hits a transient timeout or returns malformed JSON, the scout downgrades that single pair to `None` rather than crashing the entire deterministic build.

In synchronous live mode, fail-open is never silent. Every call passes through `cached_parse()`, which writes an `llm_call` error entry into `audit.log` before returning `None`. If all 22 pairs fail with HTTP 400 in live mode, `audit.log` contains 22 explicit `BadRequestError` records.

When batch mode (`claude_conflict_scout_batch`) was added to `src/dce/consistency.py`, the caller wrapped the entire batch callable in the same `try/except` pattern:

```python
if scout_batch is not None:
    try:
        findings = scout_batch(pairs)
    except Exception:  # fail-open: the whole scan skips
        findings = [None] * len(pairs)
```

Spot the asymmetry: `client.messages.batches.create(...)` submits all 22 pairs in a single HTTP POST *before* any batch item exists and *before* any `_record()` audit hook runs. When `batches.create` raises `BadRequestError` (HTTP 400 on a schema rejection, spend limit, or invalid `output_config`), control jumps straight to `findings = [None] * len(pairs)`.

Zero lines print to `stderr` and zero `llm_call` events land in `audit.log`. Downstream decision generation iterates over `[None, None, ...]`, spawns zero conflict ADRs, and exits 0—indistinguishable from scanning a clean specification.

## All Six Bugs Uncovered in the Offline Audit

Once we saw the submission blind spot, we audited every line of `src/dce/resolve_llm.py` against SDK-boundary stubs (`client.messages.batches`), finding six distinct defects across failure visibility, stream parsing, timeout cleanup, and token accounting:

1. **Silent whole-scan fail-open across submit, poll, and stream retrieval.** Exceptions thrown by `batches.create`, `batches.retrieve` during polling, or mid-iteration inside `batches.results` all escaped into the silent `[None] * len(pairs)` catch block, discarding any pairs not yet yielded without emitting a single audit event.
2. **One malformed `custom_id` escalated to whole-batch loss.** Results are matched out-of-order via `index = int(item.custom_id[1:])` (for IDs `"p0"`, `"p1"`, ...). Because that `int()` parse and index lookup sat outside per-item error handling, a single unexpected `custom_id`, out-of-range index, or missing `message` attribute raised out of the loop and wiped out every valid item remaining in the stream.
3. **Hardcoded `duration_ms=0` and discarded `cache_read_input_tokens`.** Every `_record()` call on the batch path passed `duration_ms=0` and ignored `item.result.message.usage`, throwing away `input_tokens`, `output_tokens`, `cache_read_input_tokens`, and `cache_creation_input_tokens`. Even if our live run had executed, the audit ledger would have reported zero tokens and zero milliseconds—making it impossible to confirm whether our `cache_control: ephemeral` prefix engaged or verify the 50% batch discount against billing.
4. **Untested 3,600-second poll cap and unrecorded cancel failures.** When a batch stayed non-terminal past `max_wait_seconds` (3,600 seconds), the poller called `batches.cancel()` best-effort with zero test coverage. Worse, if the `cancel` HTTP call itself failed, nothing recorded that the orphaned remote batch was still running and accruing charges after the CLI gave up.
5. **Per-item fail-open was unprovokable from user inputs.** Because `scout_shared_context` places the entire requirement set inside *every* item's shared prompt-cache prefix, you cannot craft an oversized or malformed input document that breaks just one item; any input error breaks all 22 items at once (hitting the batch-level path instead of the per-item path).
6. **Unvalidated poll-interval configuration hazard.** Exposing `[llm] batch_poll_seconds` and `batch_max_wait_seconds` without pre-submit floor checks meant `poll_seconds = 0` busy-spun the retrieve endpoint, while a negative `max_wait_seconds` raised *after* `batches.create` had already submitted and billed the remote batch.

## The Fix: Pass-Level `llm_batch` Accounting and Stream Fault Injection

Per-call `llm_call` audit events cannot represent batch execution alone. A batch owns two facts that no per-item record can hold: a failure that happens *before* any item exists, and wall-clock duration for an asynchronous transport that reports token usage per item (`result.message.usage`) while reporting elapsed time only for the batch envelope.

Across commits `6cb762a1` and `d21e8ce` (893 passing tests, including 51 new SDK-boundary fault tests and 200/200 corpus checks), we introduced an additive pass-level `llm_batch` event (`Auditor.record_llm_batch`) alongside guarded `stderr` reporting:

```python
def report_batch_failure(
    exc: BaseException,
    *,
    stage: str,
    pairs: int,
    model: str = "",
    batch_id: str = "",
    kind: str = "ConsistencyFinding",
) -> None:
    _safe_stderr(
        f"llm: batch scout FAILED at {stage} ({type(exc).__name__})"
        f"{f' [{batch_id}]' if batch_id else ''}; failing open on {pairs} "
        "unscanned pair(s) — 'no conflicts found' is NOT a scout verdict"
    )
    _record_batch(
        kind=kind, model=model, stage=stage, batch_id=batch_id,
        items=pairs, error=type(exc).__name__,
    )
```

We paired `llm_batch` accounting with three structural safeguards:

- **Positive completion accounting (`stage="complete"` vs. failure stages):** Every batch emits an `llm_batch` summary recording `stage`, `batch_id`, `items`, `succeeded`, `failed`, `duration_ms`, and summed `input_tokens`, `output_tokens`, `cache_read_tokens`, and `cache_creation_tokens`. Per-item `llm_call` records carry each item's `cache_read_tokens` (even on `ValidationError`, separating truncation from schema drift) and distribute integer-remainder shares of `elapsed_ms` so per-item durations sum exactly to the batch wall clock.
- **Per-item blast-radius containment:** Unparseable `custom_id` strings, duplicate IDs, out-of-range indices, and malformed payloads record a per-item `llm_call` error and increment `failed` without aborting the stream. Every `stderr` write guards against `BrokenPipeError` so a closed pipe never crashes the failure reporter.
- **Env-gated stream fault injection (`DCE_LLM_BATCH_FAULT`):** Setting `DCE_LLM_BATCH_FAULT="p0=errored,p3=custom_id"` corrupts named items (`errored`, `expired`, `custom_id`, `garbage`) as `batches.results` streams back, stamping `fault_injected: true` onto `llm_batch` audit records so synthetic fault runs can never be mistaken for clean evaluations.

With positive batch accounting in place, `"0 conflicts found"` is only a real verdict when `audit.log` contains an `llm_batch` record with `stage="complete"`, `error=""`, and `succeeded == items`.

## Three Practical Takeaways

1. Never represent `"0 defects found"` and `"scanner failed before evaluating items"` with the same empty return list. Persist `items` submitted alongside `succeeded` and `failed` counts in an explicit batch-level audit record so consumers can tell `"0 conflicts in 22 verified pairs"` apart from `"0 pairs scanned"`.
2. Wrap per-item `custom_id` parsing and schema validation *inside* the batch stream loop, and record `usage` tokens even when structured-output validation fails so you can separate `max_tokens` truncation from prompt drift.
3. Validate timeout and poll-interval bounds *before* calling `batches.create`, log failed `batches.cancel` calls explicitly (an uncancelled batch keeps running and billing remotely), and add a stream-level fault-injection seam whenever shared prompt-cache prefixes prevent single-item error injection from inputs.
