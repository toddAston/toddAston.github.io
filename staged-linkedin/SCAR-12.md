We spent $48.15 and over 2,922 API requests running 15 parallel autonomous agent campaigns aimed at runtime speed and codebase quality lenses.

Result: 0.0% measured wall-clock speedup, two agents investigating local Python variables literally named `todo`, and two surviving patches that fixed the exact same `--project` CLI bug with mutually incompatible diffs.

Two things broke across the 5 speed campaigns ($16.63 at `491d7a9`) and 10 lens campaigns ($31.52 at `69308d4a`):

1. **Cosplay optimization:** Across 10 speed proposals, 8 made zero timing claims because the snapshot indexed static source files without profiler traces or span durations. Models dressed up cold-path refactors in latency vocabulary, and the LLM judge kept two tidy patches that measured 0.0% faster on a stopwatch.
2. **Salience collisions:** Across 10 parallel lens runs, 8 exited with `no_candidates` ($21.89 burned). Two of the three surviving patches converged on the exact same `DGM_TRACE_PROJECT` default bug in `langsmith_reader.py` at conflicting seams:

```python
# Candidate A (6a52df11): resolves from injected `environ` in main()
if hasattr(args, "project") and args.project is None:
    env = os.environ if environ is None else environ
    args.project = env.get("DGM_TRACE_PROJECT") or DEFAULT_PROJECT

# Candidate B (461864d8): reads os.environ in build_parser(), conflicting hunk-for-hunk
default = os.environ.get("DGM_TRACE_PROJECT", "").strip() or DEFAULT_PROJECT
traces.add_argument("--project", default=default)
```

Takeaways:
1. Agents cannot optimize what they cannot observe; require span-duration telemetry and paired stopwatch receipts before judging speed patches.
2. Soft prompt lenses do not partition a repo; enforce `(file, symbol)` claim locks or disjoint directory scopes.
3. Farm cheap $0.30 read-only discovery runs first, deduplicate target files, then fund coding runs.

Architecture monograph and Python packages: https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents
