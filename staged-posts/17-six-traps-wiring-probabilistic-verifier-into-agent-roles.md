---
title: "Six Traps Wiring a Sub-Second Probabilistic Verifier Into 18 Agent Roles (Including sort_keys=True Erasing Our Test)"
slug: "six-traps-wiring-probabilistic-verifier-into-agent-roles"
scarId: "SCAR-15"
pubDate: "2027-01-02"
kind: "essay"
pillar: "Benchmarks & Cost Cliffs"
summary: "Six integration failures caught while evaluating a 0.615-second probabilistic verifier across 18 agent roles and 72 frozen cases, from inverted argmax labels to sort_keys=True erasing a 24-run ordering benchmark."
headlineMetric: "supported=0.46 < contradicted=0.47; sort_keys=True erased 24-run bias test; 4-item batch flipped 75% verdicts"
provenance: "Commits 8041058c, 1e4d7a72, d4daff53, 598fc3b8 across 72 frozen evaluation cases"
featured: false
---

Asking a frontier reasoning model (`openai/gpt-5.6-luna`) to check whether an agent's cited evidence actually supports its claim took a median of 4.198 seconds per call, climbing to 9.011 seconds at p95. Wiring a dedicated sub-second probabilistic verifier (`jev-1.13.0`, priced at $0.042 per million input tokens) dropped median latency to 0.615 seconds (0.821 seconds at p95), and exposed six integration traps across 18 agent roles (`ANSWER_ROLES`) and 72 frozen evaluation cases before we let it touch production merges.

None of the six traps came from prompt jailbreaks. All six came from ordinary plumbing assumptions around JSON serialization, batching, byte limits, tool permissions, and HTTP middleware.

---

## 1. The Returned Top Label Disagreed With Its Own Probabilities

Typed probabilistic verifiers return both a chosen top label (`choice`) and a discrete probability distribution over the allowed criteria (`supported`, `contradicted`, `insufficient_evidence`, `unknown`). Most client wrappers parse `response["choice"]` for routing and log the probability map for observability.

During an 8-item evaluation batch on our 72-case study matrix, the upstream verifier selected `"supported"` at probability 0.46 while simultaneously scoring `"contradicted"` at 0.47 on the exact same question (and returned distributions summing to 0.99 elsewhere due to rounding).

Trusting the top-level label string without checking the distribution turns a contradiction into an approval. Do not silently rewrite the vendor's label either; reject any response where the returned choice fails to hold the strict maximum over the distribution, apply an explicit rounding tolerance around 1.0, and quarantine the receipt.

## 2. `json.dumps(..., sort_keys=True)` Erased a 24-Run Ordering-Bias Benchmark

Before trusting sub-second probability distributions, we built a 24-response stress subset permuting choice options and item keys (`option_order` and `item_order`) to measure position bias.

When we audited the persisted manifests afterward, our ordering-bias results were meaningless. The storage layer canonicalized manifests on write using `sort_keys=True`, and the HTTP sender re-serialized `request["body"]` from that loaded dictionary. Dictionary canonicalization sorted permuted keys back into alphabetical order before transport, making forward and reversed dictionaries byte-identical. Worse, the initial stress subset lacked an unchanged matched-size control to separate order sensitivity from between-call variance.

Commit `8041058c` fixed both defects by adding a `matched_control` arm and freezing exact `wire_json` bytes plus a `wire_sha256` digest at manifest creation time (`ops/effectiveness/beta_assessment_compare.py`):

```python
def wire_bytes(request: dict) -> bytes:
    wire = request["wire_json"]
    data = wire.encode("utf-8")
    if json.loads(wire, object_pairs_hook=no_duplicates) != request["body"]:
        raise ValueError("wire body differs from semantic request")
    if request["wire_sha256"] != hashlib.sha256(data).hexdigest():
        raise ValueError("wire identity mismatch")
    return data
```

Canonical JSON (`sort_keys=True`) belongs on cache keys and immutable audit hashes, never on outbound HTTP payloads whose token ordering is the experimental variable.

## 3. Four-Item Batching Flipped 75% of Atomic Verdicts

Once wire ordering survived intact, we ran a corrected 14-request pilot (`1e4d7a72`) comparing singleton calls against 4-item batches across four real TypeScript impact-assessment cases (`real_save_policy`, `real_execute_validation`, `real_retry_validation`, and `real_regression_gap`). Each item required three atomic judgments (premise support, impact disposition, and action adequacy) combined through a deterministic truth table.

| Experimental Comparison | Frontier Model Atomic / Final Agreement | Sub-Second Verifier Atomic / Final Agreement |
| --- | --- | --- |
| Four-item batch vs. singleton | 3/4 / 4/4 | **1/4** / 3/4 |
| Reversed options vs. ordinary batch | 3/4 / 3/4 | 4/4 / 4/4 |
| Reversed items vs. ordinary batch | 3/4 / 3/4 | 3/4 / 3/4 |

Reversing option order inside a batch kept the sub-second verifier 4/4 stable, yet simply packing four cases into one request flipped 3 of 4 (75%) atomic judgment triples compared to evaluating those exact same four cases as singletons. In `real_retry_validation`, batching downgraded a directly exercised retry entry point (`retryImport`) from `change_required` to `unaffected`, losing a required regression-test obligation. At 0.615 seconds and roughly $0.0001 per call, batching consequential verification checks saves fractions of a cent while introducing severe cross-item context bleed. Evaluate consequential items as singletons.

## 4. Confusing 64k Tokens With 65,536 Bytes Blocked Real Transcripts

The verifier provider documented a 64k-token context window. Our initial `JevConfig` validator set `max_request_bytes = 65536`, conflating BPE input tokens with UTF-8 transport bytes.

As soon as live discovery explorers attached full source excerpts and verbatim tool observations, two valid requests weighing 310,743 bytes and 190,463 bytes (roughly 50,000 to 78,000 characters of JSON and code, comfortably inside 64k tokens) failed locally as `not_called` (`request too large`) before reaching the socket. Commit `d4daff53` separated the two units explicitly in `src/crucible/decisions/config.py`:

```python
JEV_MAX_INPUT_TOKENS = 65_536
NEW_MAX_REQUEST_BYTES = 1_048_576
```

Keep token ceilings for pre-call cost reservations (`JEV_MAX_INPUT_TOKENS`), and size byte guards (`max_request_bytes`) for actual UTF-8 wire envelopes.

## 5. Demanding `needs_testing` From a Read-Only Role Deadlocked 6 of 6 Retries

Enabling shared feedback categories (`needs_testing`, `implementation_missing`, `requirement_unclear`, `conflicting_evidence`, `unknown`) across all 18 in-process roles (`ANSWER_ROLES`) exposed a capability mismatch on `micro_explorer`.

By design, `micro_explorer` is a read-only reconnaissance role: it searches and reads source files with zero shell or test-execution tools. When two parallel explorers flagged a discrepancy between source behavior and a specification, the verifier rejected their drafts with `needs_testing`. Neither explorer could execute a test. Both burned 6 of 6 retries rephrasing static evidence to satisfy an execution demand, materialized zero `ObservationAtom` records, and starved downstream planners. Verification rubrics must be intersected with the active role's bound toolset; if a role cannot run tests, `needs_testing` must route forward to an execution-capable node rather than looping back as a same-role retry.

## 6. Eighteen Billed `finish_reason="error"` Replies Masqueraded as Model Format Failures

Across two live multi-role qualification runs, 18 billed upstream responses (7 in one run and 11 in another) returned HTTP envelopes carrying empty content and `finish_reason="error"` from upstream gateway faults. Because no socket exception was raised, the agent worker classified those empty messages as `MissingStructuredResponse` (`plain_text`) and burned retry budget asking the model to fix its output formatting.

Raising an exception inside the inner billing wrapper would have been equally wrong, because releasing the cost reservation hides real provider charges. Commit `598fc3b8` placed an outer `@wrap_model_call` guard (`src/crucible/runtime/provider_response.py`) *outside* usage settlement and *inside* graph consumption:

```python
@wrap_model_call(name="crucible_reject_provider_error_responses")
def guard(request: Any, handler: Any) -> Any:
    response = handler(request)
    for message in getattr(response, "result", None) or ():
        metadata = getattr(message, "response_metadata", None)
        if isinstance(metadata, Mapping) and (
            metadata.get("finish_reason") or metadata.get("stop_reason")
        ) == "error":
            raise ProviderResponseError(metadata.get("id"))
    return response
```

Inner accounting settles the billed tokens first; the outer guard then aborts into provider-failure handling before the graph can execute partial tool calls or fabricate `plain_text` repair turns.

## Three Practical Takeaways

1. Freeze exact outbound wire bytes (`wire_json` + `wire_sha256`) whenever benchmarking prompt, option, or key-order sensitivity, and pair every perturbation with an unchanged matched control so canonical JSON helpers cannot silently erase your treatment variable.
2. Run fast probabilistic verifiers as singletons rather than multi-item batches, validate that `choice` strictly matches `argmax(probabilities)`, and require an explicit `unknown` escape hatch so unsupported policy guesses fail closed instead of advancing.
3. Intersect verifier feedback categories with each agent role's bound tool capabilities, and intercept `finish_reason="error"` envelopes between usage accounting and graph consumption so upstream 502s never masquerade as model formatting bugs.

---

Monograph and zero-dependency Python packages (`brief-guard`, `hermit-sandbox`, `evidence-gates`, `workbench`, `durable-supervisor`): [*Engineering Long-Horizon AI Agents*](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).
