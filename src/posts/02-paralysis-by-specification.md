---
title: "Paralysis by Specification: Testing 5 Classic Requirements Formats on Identical Coding Agents, and Why Combining All 5 Tied for Dead Last"
slug: "paralysis-by-specification"
scarId: "SCAR-02"
pubDate: "2026-12-11"
kind: "essay"
pillar: "Multi-Agent & Specs"
summary: "A blinded 6-arm experiment comparing EARS, BDD, Design by Contract, arc42, ISO 29148, and all five specifications combined (8,945 words) across 9 stored-state boundary fixtures."
headlineMetric: "BDD passed 9/9 (16.29m); DbC fastest at 7.18m (7/9); All five combined tied dead last at 5/9 (2.38M tokens)"
provenance: "6 isolated --network none Podman containers at commit c643bcb8 + 20-task paired ablation"
featured: true
---

When a coding agent misses edge cases, the standard advice is to write a more detailed specification. Add EARS rules, BDD scenarios, arc42 architecture notes, or Design by Contract invariants so the model has less room to guess.

I wanted to know which classical requirements format actually helps a coding agent most on subtle repository work, and what happens when you hand one agent all of them at once.

To test it, I ran a controlled, blinded experiment on a real feature in my evolutionary agent harness (`execution-evidence status health` in `dgm status`, pinned at commit `c643bcb8`).

## The Setup

Six isolated `--network none` Podman containers ran the exact same coding agent and reasoning tier against the same repository commit:

- **EARS** (Easy Approach to Requirements Syntax: `While / When / If ... the system shall`)
- **BDD** (`Given / When / Then` scenario and population tables)
- **Design by Contract** (preconditions, postconditions, and state invariants)
- **arc42** (architectural building blocks, runtime views, and cross-cutting concepts)
- **ISO/IEC/IEEE 29148** (formal software requirements specification)
- **All five combined** (68,195 bytes / 8,945 words, handing every specification above to one agent at the same time)

Two blinded reviewers scored the resulting patches on a 0 to 4 scale across 12 preregistered criteria, from Correctness through Regression Prevention. We paired the human review with an automated 45-run coordinator replay across 9 stored-state boundary fixtures (`benchmark_only`, `revision_only`, `queued_input_only`, `reuse_only`, `tree_less`, `timed_out`, and three peers).

## The Results

| Specification Format | Wall Time | Input Tokens | Correctness | Boundary Coverage | Replay Fixtures Passed |
| --- | --- | --- | --- | --- | --- |
| **BDD** | 16.29m | 1.89M | **3.5 / 4.0** | **4.0 / 4.0** | **9 / 9** |
| **Design by Contract** | **7.18m** | **1.49M** | 3.0 / 4.0 | 3.0 / 4.0 | 7 / 9 |
| **EARS** | 8.11m | ~1.6M | 3.0 / 4.0 | 3.5 / 4.0 | 8 / 9 |
| **arc42** | 11.02m | ~1.7M | 3.0 / 4.0 | 3.0 / 4.0 | 7 / 9 |
| **ISO/IEC/IEEE 29148** | 9.32m | ~1.7M | 2.0 / 4.0 | 2.5 / 4.0 | 5 / 9 |
| **All five combined** | 9.29m | 2.38M | **2.0 / 4.0 (tied last)** | 2.5 / 4.0 | **5 / 9** |

The combined arm consumed 2.38M input tokens (8,945 words of formal specifications) and tied for dead last on both Correctness (2.0 / 4.0) and Semantic Fidelity (2.0 / 4.0). It failed 4 of the 9 stored-state association fixtures (`benchmark_only`, `revision_only`, `queued_input_only`, and `reuse_only` all returned `0` / `False`).

At the same time, that combined arm scored a 4.0 / 4.0 on Restraint, Evidence Discipline, Auditability, and Unknown Handling.

## Why "More Spec" Produced Less Coverage

Feeding a model five overlapping specifications does not give you the union of their edge-case coverage. It gives you the narrowest defensible intersection.

Across 8,945 words, the five documents phrased campaign ownership versus snapshot consumption in slightly different ways. Faced with five overlapping definitions, the agent hedged like a cautious contract lawyer. It restricted its implementation to the narrowest strict subset (`campaign_run_ids`), skipped broader snapshot attribution, logged a polite scope question, and wrote a detailed note explaining every case it declined to touch.

Among the single-format runs, two stood out for different reasons:

1. **BDD** won on completeness (9/9 fixtures) because concrete `Given / When / Then` population rows forced the agent to trace all five physical provenance paths in the SQLite schema, though it took 2.3x longer (16.29m) than Design by Contract.
2. **Design by Contract** gave the best return on wall time and tokens (7.18m, 1.49M input tokens), passing 7/9 fixtures with the smallest code footprint.

## Separately: Pre-Digested Specs Lost 0-for-20 to a Bare Prompt

In a separate 20-task paired ablation, we tested prepending an auto-generated architectural handoff and file-localization bundle in front of a strong coding agent, compared against giving the agent the bare task prompt and letting it search the repository itself.

The heavy spec front-end went 0-for-20 (McNemar p = 0.0156), and pre-computed file localization scored 0.45 versus 0.70 for bare prompt search. Handing an agent a pre-digested map creates contextual drag: the agent trusts your summary instead of opening the source files and checking local invariants. Dropping that spec-generation roadmap saved 146 story points.

## What Actually Works

1. Pick one specification format matched to the failure mode you care about. Use BDD scenario tables when combinatorial state or data-path coverage is the main risk, and use Design by Contract invariants when speed and tight code boundaries matter. Do not stack redundant spec documents hoping for union coverage.
2. Keep prompts lean and enforce hard boundaries in deterministic diff checks. Agents do not need 9,000 words of prose; they need the live codebase and a deterministic check enforcing protected paths, dependency rules, and test integrity (our open-source gate is at [github.com/toddAston/brief-guard](https://github.com/toddAston/brief-guard)).
