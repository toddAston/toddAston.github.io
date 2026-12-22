---
title: "Same Bug, $22.02 vs. $0.40 (54.4x Cost Cliff), and Why a SQLite Checkpointer Broke an In-Memory Security Allowlist"
slug: "fifty-four-x-cost-cliff-and-sqlite-checkpointer-mismatch"
scarId: "SCAR-13"
pubDate: "2026-12-31"
kind: "field-note"
pillar: "Benchmarks & Cost Cliffs"
summary: "Two frontier models fixing the exact same discovery-packet bug from commit d595105 differed by 54.4x in API spend ($22.02 vs. $0.40), while a sister campaign crashed on retry because SQLite checkpointing outlived an in-memory citation allowlist."
headlineMetric: "$22.02 (208 requests) vs. $0.40 (96 requests, 54.4x cost cliff); SQLite checkpointer vs. RAM returned_ids mismatch"
provenance: "Paired single-issue campaigns from commit d595105 and checkpoint-boundary fix 544600cc"
featured: false
---

Running two frontier models against the exact same repository bug from parent commit `d595105` under identical frozen 26-role prompts (`c76ecfbe`) produced a **54.4x cost cliff**: the heavy flagship run spent **$22.02** across 208 API requests, while the lighter pro tier spent **$0.40** across 96 requests, and the $0.40 patch passed **7 out of 7** of the $22.02 model's newly written acceptance tests.

## 1. $22.02 vs. $0.40 on the Same `finding_id` Filter Bug

The target defect sat in `src/crucible/discovery/nodes.py`: freezing an enhancement packet pulled in unverified findings instead of restricting packet findings and verification support to the validated draft selection by explicit `finding_id`.

| Measure (Pinned Parent `d595105`) | Heavy Flagship Run (`147c939`) | Lighter Pro Run (`298adbb`) |
| --- | --- | --- |
| Recorded provider requests | 208 | **96** |
| Archive-accounted model spend | $22.02 ($22.0178) | **$0.40 ($0.4049)** |
| Wall-clock start to finish | 18m50s | **14m40s** |
| Files modified | 3 (`nodes.py`, contract comment, 7-case test suite) | **1 (`nodes.py` surgical filter)** |
| Cross-check against flagship's 7-case test file | 7 / 7 pass | **7 / 7 pass** |

When we checked out the $0.40 candidate (`298adbb`) in a disposable worktree and dropped in the $22.02 candidate's new 7-case test file, every single assertion passed on the first run. Without tight file-scope and request ceilings, the flagship tier spent an extra $21.61 and 112 API calls exploring adjacent contract files and mutation-probe ceremony when a one-file `finding_id` filter completely satisfied the invariant.

## 2. Sister Bug: Persistent SQLite Checkpointer vs. RAM Citation Allowlist

While isolating a sister duplicate-phrase identity bug in the same discovery pipeline, an evidence-investigator run failed with a baffling error after an upstream HTTP 502 retry.

During attempt 1, the investigator retrieved 13 valid evidence slice IDs through read-only workspace tools, then hit a transient provider failure that scheduled a supervisor work retry. On resume, the nested LangChain agent returned its final answer in **zero new model requests**, and our deterministic anti-hallucination validator immediately threw `ReferenceValidationError`, rejecting the very evidence IDs the investigator had legitimately fetched minutes earlier.

Tracing `runtime/nodes.py` and `runtime/workers.py` localized the bug to mismatched state lifetimes across the retry boundary:

- **Conversation state lived in SQLite:** `LangChainAgentWorker` passed the parent's persistent `SqliteCheckpointSaver` into `create_agent()`, so historical `ToolMessage` transcripts and cached assistant replies survived process and work-item retries.
- **Security admission state lived in RAM:** To stop agents from fabricating or guessing archive IDs they never opened, `validate_references` only admits IDs recorded in `ToolSession.returned_ids`, an in-memory Python `set()` initialized fresh on every session boot.

When the checkpoint replayed the saved transcript without re-executing the tool calls, `ToolSession.returned_ids` stayed empty in RAM and the validator rightly refused every citation.

```python
# Before: every nested agent inherited the parent SQLite checkpointer, replaying old
# ToolMessages across retries while ephemeral ToolSession.returned_ids reset in RAM.
# agent = create_agent(model=chat_model, tools=bound_tools, checkpointer=parent_saver)

# Fix (src/crucible/runtime/workers.py, commit 544600cc):
# Match checkpointer persistence strictly to durable session continuations.
continuation = getattr(getattr(invocation, "session", None), "continuation", None)
checkpointer = None if continuation is not None else False
agent = create_agent(
    model=chat_model,
    tools=bound_tools,
    checkpointer=checkpointer,
)
```

Setting `checkpointer=False` for ephemeral read-only evidence sessions stops LangGraph from inheriting the parent SQLite checkpointer, forcing retried investigators to re-read their evidence cleanly into `returned_ids`, while durable coding sessions (`continuation is not None`) keep matched persistence. That boundary passed 86 focused regression checks (`test_runtime_evidence_checkpoint_boundary.py`) without weakening citation validation.

## Practical Takeaways

1. **Match persistence lifetimes across crash and retry boundaries.** If conversation `ToolMessage` history survives restarts in SQLite, any security, provenance, or citation allowlist (`returned_ids`) derived from those tool calls must either persist alongside the checkpoint or disable transcript replay (`checkpointer=False`).
2. **Cross-check cheaper model tiers against flagship holdout suites.** Before defaulting every coding role to a $22 reasoning tier, test whether a $0.40 surgical patch passes the flagship model's own acceptance tests.
3. **Bound request counts and planned file scope up front.** Uncapped frontier models routinely spend 50x more tokens turning a single-function filter bug into a multi-file refactor.
