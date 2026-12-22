Before enabling Anthropic's Message Batches API (50% token discount) for pairwise requirement-conflict scans, we hit an account spend cap (`400 invalid_request_error`) on our very first preflight probe.

Forced to audit the batch code path offline with zero live tokens spent (`6cb762a1`, `d21e8ce`), we caught six bugs—led by a silent fail-open catch block where total HTTP 400 batch rejection produced the exact same output as `"Zero conflicts found"`:

```python
if scout_batch is not None:
    try:
        findings = scout_batch(pairs)
    except Exception:  # fail-open: the whole scan skips
        findings = [None] * len(pairs)
```

In live per-call mode, failures happen *inside* `cached_parse()`, logging 22 explicit `llm_call` error records when 22 pairs fail. In batch mode, `client.messages.batches.create()` threw HTTP 400 *before* a single item existed or a single audit record ran—returning `[None] * 22` with zero stderr output, zero audit entries, and exit code 0.

The same zero-token offline audit exposed five adjacent bugs:

- One malformed `custom_id` (`int(item.custom_id[1:])`) escaped the stream loop and discarded every remaining valid finding.
- Every batch `_record()` hardcoded `duration_ms=0` and discarded `cache_read_input_tokens`.
- Failed `batches.cancel()` calls on the 3,600s timeout left orphaned remote batches running and billing silently.
- Shared prompt-cache prefixes made single-item errors impossible to trigger from input files without an env-gated stream fault seam (`DCE_LLM_BATCH_FAULT`).
- Negative poll caps raised *after* `batches.create` had already billed.

The fix: emit a pass-level `llm_batch` audit record tracking `stage`, `batch_id`, `items`, `succeeded`, `failed`, and token totals. Never let `"0 items evaluated"` share an output representation with `"0 conflicts found across 22 verified pairs"`.
