25 out of 26 paid Opus escalation drafts in our requirements engine (`dce`) came back with generic, content-free menus asking the human to `"resolve ambiguity in [requirement wording]"` (`e48740fa`).

The model did not hallucinate. Two "harmless" string shortcuts starved its prompt:
1. A mid-word substring hazard matcher (`term.lower() in text.lower()`, where `"art"` matched `"start"`) triggered 11 phantom escalations on clean EARS requirements that had zero lexical vagueness tokens (`req.smells == []`).
2. Because `req.smells` was empty, the question builder fell back to `"resolve ambiguity in [requirement wording]"`—and the drafter sent only `item.question` to Opus without `req.raw_text`!

Replacing substring checks with word-bounded inflection patterns cut forced escalations from 34 to 23 (-32%), and sharing one pure context renderer across the human file and LLM prompt eliminated every blank menu.

Next, we tackled runtime: 468 pairwise conflict-scout calls took 24 minutes. Adding `cache_control` breakpoints and an 8-thread pool initially yielded 0 cache hits because static preambles (75 to 320 tokens) sat below Anthropic's 1,024-token cache floor (silently ignored with HTTP 200), and launching 8 threads cold caused a cache-write stampede.

Lifting invariant run context into a 2,922-token shared prefix and executing item 0 single-flight before releasing the pool fixed both (`87116a5`):

```python
def parallel_map_with_warmup(fn, items, *, label=""):
    items = list(items)
    if not items:
        return []
    first, rest = items[0], items[1:]
    results: list = [fn(first)]
    if rest:
        results.extend(parallel_map(fn, rest, label=label))
    return results
```

Result: 467 of 468 calls read from prompt cache (1.36M cached scout tokens), cutting cold runs from 24 minutes to 3m03s and SHA-256 cached reruns to 0.475s.

Log rendered prompts on anomalies, assert `cache_read_input_tokens > 0`, and warm shared prefixes with 1 call before fanning out.
