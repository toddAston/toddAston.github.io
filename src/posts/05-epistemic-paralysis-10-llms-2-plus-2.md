---
title: "Epistemic Paralysis: How 10 LLMs Talked Themselves Out of Fixing add(2, 2) == 0"
slug: "epistemic-paralysis-10-llms-2-plus-2"
scarId: "SCAR-01"
pubDate: "2026-12-04"
kind: "field-note"
pillar: "Multi-Agent & Specs"
summary: "When one agent role is rewarded for inventing alternative explanations and a downstream synthesizer is told to decline unsupported claims, speculative caveats mutate into counterevidence."
headlineMetric: "10 frontier LLM calls, $0.0165, 28 API requests, 0 AWS tasks launched on a 1-character bug"
provenance: "18-role qualification run against AWS Fargate gates, fixed in commit b5fac131"
featured: false
---

To qualify all 18 live LLM roles in my coding harness against AWS Fargate execution gates, I gave the pipeline a deliberately trivial bug:

- `calc.py` defined `def add(a, b): return a - b`
- `check.py` asserted `add(2, 2) == 4` (and failed with `expected 4, got 0`)

One character (`-` to `+`). No tricks.

Ten upstream discovery and verification roles inspected the repository. Model spend came to $0.0165 across 28 API requests. AWS tasks launched: zero.

The pipeline closed the run with `status = "declined"`.

## Why It Happened

Each role had been given a reasonable instruction on its own:

- The **Evidence Skeptic** was required to record a `strongest_alternative_explanation`. At 0.98 confidence, it wrote: *"The function could intentionally implement subtraction despite its name, with the check being stale."*
- The **Evidence Judge** (0.99 confidence) carried that caveat forward so uncertainty would not get dropped between stages.
- The **Discovery Synthesizer** was told never to invent authority or pad a weak packet: *"Decline when unsupported."*

Reading the upstream summaries instead of re-checking the source files directly, the Synthesizer wrote:

> *"It does not establish that the check reflects intended behavior rather than being stale, so a correctness opportunity cannot be well-founded."*

Ten frontier model calls talked themselves out of fixing `add(2, 2) == 0`.

## Two Changes That Fixed It (`b5fac131`)

1. **Epistemic caution multiplies across handoffs.** When one role is prompted to invent counter-hypotheses and a downstream role is penalized for acting under uncertainty, untested caveats turn into positive counterevidence.
2. **Synthesizers have to read primary files, not just upstream summaries.** We added an explicit rule: *"Missing an authority label does not make a failing check stale. 'The check may be stale' is an alternative explanation to test against call sites and names, not counterevidence by itself."*

Adding more reviewer roles does not make a multi-agent pipeline more reliable on its own. Without explicit rules for weighing uncertainty against primary code, extra critics mostly find better-worded reasons to do nothing.
