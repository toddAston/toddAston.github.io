---
title: "Substring \"Phantom Ambiguities\" (25 of 26 Blank Menus) and Cutting a 24-Minute LLM Pipeline to 3m03s With One Warmup Call"
slug: "substring-phantom-ambiguities-and-cache-warmup"
scarId: "SCAR-07"
pubDate: "2026-12-26"
kind: "essay"
pillar: "Multi-Agent & Specs"
summary: "How a mid-word substring hazard match starved 25 of 26 paid Opus escalation prompts of their own requirement text, and how lifting shared prefixes past the 1,024-token cache floor with a single-flight warmup cut runtime from 24 minutes to 3m03s."
headlineMetric: "25/26 blank LLM menus fixed + 24m down to 3m03s cold / 0.475s warm (467/468 prompt-cache hits)"
provenance: "Decision Closure Engine commits 87116a5, e48740fa, and 6a239fdc"
featured: false
---

In our requirements closure engine (`dce`), 25 out of 26 paid Opus escalation drafts came back with generic, content-free decision menus asking the human to `"resolve ambiguity in [requirement wording]"` (`e48740fa`). Nothing was wrong with the model's reasoning; a mid-word substring hazard matcher routed clean requirements into a fallback string builder that forgot to pass the requirement text into the prompt. Fixing that plumbing chain and adding a single-flight prompt-cache warmup call (467 of 468 cache hits) cut pipeline runtime from 24 minutes down to 3m03s cold and 0.475s warm (`87116a5` and `6a239fdc`).

## Part 1: How Two "Harmless" String Shortcuts Starved 25 of 26 Paid Opus Calls

`dce` processes specifications in strict stages. Stage 2 checks each requirement against an EARS prefix grammar (`When / While / If-then / Where / shall`) and attaches lexical vagueness tokens (`req.smells`, such as `"quickly"`). Stage 3 (`src/dce/closure.py`) spawns a human clarification decision whenever a requirement carries lexical smells *or* matches a declared domain hazard.

Two small deterministic shortcuts interacted disastrously when we ran a clean 52-requirement EARS bundle:

1. **Mid-word substring hazard matching:** Early hazard linking tested `term.lower() in text.lower()`. Short hazard keywords matched mid-word inside unrelated vocabulary (for example, `"art"` matching inside `"start"`), manufacturing 11 phantom hazard escalations on clean EARS sentences that had zero lexical smells (`req.smells == []`). At the exact same time, naive substring matching *missed* real plural hazards (`"stale windmill submissions"` failed to match `"stale Windmill submission"`).
2. **A fallback placeholder with no requirement body attached:** Look at how `build_drg` formatted the question string when `req.smells` was empty, and what `claude_drafter` (`src/dce/resolve_llm.py`) actually sent to `claude-opus-5`:

```python
# closure.py: clean EARS requirement linked via hazard has req.smells == []
tokens = ", ".join(s.token for s in req.smells) or "requirement wording"
question = f"Clarify {req.id}: resolve ambiguity in [{tokens}]"

# resolve_llm.py: pre-fix drafter payload — req.raw_text is nowhere in content!
content = (
    f"Decision id: {item.decision_id}\n"
    f"Question: {item.question}\n"
    f"Known options: {', '.join(o.label for o in item.options) or 'none listed'}\n"
    f"Known criteria: {', '.join(item.criteria) or 'none listed'}"
)
```

Because `req.smells` was empty on hazard-only spawns, `item.question` evaluated to `"Clarify req-12: resolve ambiguity in [requirement wording]"`, and neither the requirement's text nor the hazard that triggered escalation ever entered `content`. Across 26 escalations (and 33 of 33 in our reproduction bundle), `claude-opus-5` received a decision ID and a literal `"requirement wording"` placeholder with zero domain text, faithfully returning 25 generic textbook menus about how to clarify requirements in the abstract.

We fixed both ends of the plumbing:

- **Word-bounded, inflection-tolerant hazard matching (`closure.py`):** `_term_pattern` wraps deterministic singular/plural suffixes (`-s`, `-es`, `-y`/`-ies`, guarding `-ss` so `"loss"` never strips to `"los"`) inside `(?<![a-z0-9])...(?![a-z0-9])` lookarounds, and separates `narrow` safety/data-loss hazards from `broad` process context. Phantom spawns dropped by 11, cutting forced human escalations on our web UI specification from 34 to 23 (-32%) without weakening narrow safety gates.
- **One shared context renderer for human and model (`e48740fa`):** `EscalationItem` now resolves its target requirement via the graph's `INFORMATION` edge and recomputes the exact matched hazard term purely via `closure.matching_term`. One pure function, `render_decision_context`, renders the verbatim requirement text and hazard trigger into both the human QOC Markdown file and `claude_drafter`'s per-item prompt payload below the cache breakpoint.

## Part 2: The Silent 1,024-Token Cache Floor and the Cold Fan-Out Stampede

Our pairwise conflict scout and edge-ordering passes make 468 structured LLM calls per full pipeline run. Running sequentially with uncached prompts took 20 to 24 minutes.

Simply marking our static system instructions with `cache_control: {"type": "ephemeral"}` and throwing an 8-worker `ThreadPoolExecutor` at the loop failed twice before saving a cent:

1. **Silent sub-floor cache drops:** Anthropic's prompt cache enforces a minimum cacheable prefix length (1,024 tokens on `claude-sonnet-5`, 512 tokens on `claude-opus-5`). Our static call-family preambles measured 75 to 320 tokens. The API accepts sub-floor `cache_control` blocks with HTTP 200 and **silently never writes them to cache** (`usage.cache_read_input_tokens == 0`). Lifting the run's invariant requirement set and domain model above the cache breakpoint produced a stable 2,922-token prefix that cleared the floor while giving pairwise conflict checks full-document visibility.
2. **Concurrent cold-cache stampede:** Firing 8 worker threads simultaneously on item 0 meant all 8 requests arrived before Anthropic finished writing the prefix into cache, paying 8 redundant cold cache-creation writes on every burst.

The fix in `src/dce/resolve_llm.py` (`parallel_map_with_warmup`) is 13 lines of release-timing discipline:

```python
def parallel_map_with_warmup(fn, items, *, label=""):
    items = list(items)
    if not items:
        return []
    # Resolve item 0 alone so the shared cache_control prefix is written
    # once before releasing the remaining N-1 items to the thread pool.
    first, rest = items[0], items[1:]
    results: list = [fn(first)]
    if rest:
        results.extend(parallel_map(fn, rest, label=label))
    return results
```

Pairing single-flight warmup with a SHA-256 content-hash local result cache (`CACHE_VERSION = 2`, keying on `{v, model, schema, prefix, content, output_config}` via atomic write-then-rename) changed the pipeline's economics overnight:

| Metric | Before | After (`87116a5` + `e48740fa`) |
| --- | --- | --- |
| **Cold full-pipeline runtime** | 20–24 minutes | **3m03s** |
| **Warm repeat runtime (identical inputs)** | 20–24 minutes | **0.475s** (byte-identical replay) |
| **Scout prompt-cache hit rate** | 0 / 468 (sub-floor drop) | **467 / 468 calls** (2,922-token prefix; 1.36M scout + 425K edge tokens cached) |
| **Forced human escalations (reference spec)** | 34 (25/26 blank menus) | **23** (100% carrying verbatim requirement & hazard context) |

## Practical Takeaways

1. **Inspect rendered prompt payloads before blaming model intelligence.** Half of "bad LLM output" in multi-stage pipelines is deterministic string plumbing starving the prompt along a fallback branch. Share one pure renderer between your human artifact and your model prompt so they can never diverge.
2. **Verify `cache_read_input_tokens > 0` in telemetry.** Provider APIs silently ignore `cache_control` breakpoints below the model's 512- or 1,024-token floor; place run-invariant domain context above the breakpoint and per-item questions below it.
3. **Never fan out N workers cold against a shared prompt prefix.** Execute `items[0]` synchronously to populate the prompt cache once, then release `items[1:]` to your bounded worker pool.
