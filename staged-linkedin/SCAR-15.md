Calling a frontier reasoning model to verify whether an agent's cited evidence supports its claim took us 4.198s at the median (9.011s at p95).

Wiring a dedicated sub-second probabilistic verifier (`jev-1.13.0`, $0.042 per million input tokens) cut median verification latency to 0.615s—and exposed six integration traps across 18 agent roles (`ANSWER_ROLES`) and 72 frozen evaluation cases before we let it gate production merges:

1. **Top label vs. distribution disagreement:** In an 8-item study batch, the endpoint returned `"supported"` at probability 0.46 while scoring `"contradicted"` at 0.47. Trusting `response["choice"]` without checking `argmax(probabilities)` silently inverts a contradiction into an approval.
2. **`sort_keys=True` erased our 24-run bias test:** Canonicalizing manifests with `sort_keys=True` re-sorted permuted dictionaries into alphabetical order before dispatch, making forward and reversed prompts byte-identical (`8041058c` froze `wire_json` + `wire_sha256`).
3. **4-item batching flipped 75% of atomic verdicts:** Packing four TypeScript cases into one prompt flipped 3 of 4 atomic judgment triples versus singletons (`1e4d7a72`), downgrading an affected retry path to `unaffected`.
4. **64k tokens != 65,536 bytes:** A 65,536-byte guard rejected valid 310,743-byte transcripts (~75k chars, inside 64k tokens) locally (`d4daff53`).
5. **Read-only role retry deadlock:** Returning `needs_testing` to `micro_explorer`—a read-only discovery role with zero execution tools—deadlocked 6 of 6 retries.
6. **Billed 502s logged as model format errors:** 18 billed `finish_reason="error"` provider responses were misclassified as `plain_text` formatting failures until an outer middleware guard (`598fc3b8`) intercepted them between spend settlement and graph execution.

Fast verifiers are great ambiguity routers—once you run consequential checks as singletons, freeze wire bytes on bias tests, and intersect feedback rubrics with each role's actual tools.

Monograph & zero-dependency Python kits: https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents
