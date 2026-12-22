We built an auto-generated architectural handoff and file-localization pipeline to "help" our coding agent before implementation, then tested it against a bare prompt in a 20-trial paired ablation (`ae63ddc6` vs `f052ccbb`).

It won 0 of 20 paired runs (McNemar p = 0.0156). Killing the planned 51-ticket localization roadmap saved 146 story points.

Earlier benchmarks had graded the handoff documents on readability and provenance. None of that transferred to passing code:

- Bare repository-aware prompt: 14 of 20 hidden oracle passes (0.70), 5.5 repo searches per run, first edit at turn 27.0.
- Pre-digested spec handoff: 7 of 20 passes (0.35), 2.5 searches per run, first edit at turn 16.6.

Handing a strong model a confident causal summary creates contextual drag. The agent trusts your theory instead of opening primary source files. On an `immutable` bug, our handoff pointed at `deepEqual.js`, so the agent edited the wrong file and inverted a test (0 of 22 oracle checks), while the bare agent searched the tree and fixed `CollectionImpl.js` (22 of 22).

Before building a 146-story-point "adaptive localization" backlog to fix it, we wired a 40-run pre-build kill gate (`827500a`):

```python
if bare_rate > soft_rate and net_wins_vs_bare <= -2:
    return "KILL_PREMISE_DISPROVEN"
```

Softening file pointers into advisory hints reached 0.45 versus 0.70 for the bare prompt. The kill gate fired in two hours, cancelling four planned epics.

Two rules now govern our agent roadmaps:
1. Benchmark context tools against a bare prompt on hidden tests, never against v1 of your own wrapper.
2. Let strong models search raw code freely, and put your engineering effort into deterministic post-edit diff gates ([`brief-guard`](https://github.com/toddAston/brief-guard)).
