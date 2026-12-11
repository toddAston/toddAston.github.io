---
title: "The Day My Subagents Invented Bureaucracy: 9 Review Rounds for 1 JSON File, and the -364-Line Commit 3 Hours Later"
slug: "subagents-invented-bureaucracy-9-review-rounds"
scarId: "SCAR-04"
pubDate: "2026-12-02"
kind: "field-note"
pillar: "Multi-Agent & Specs"
summary: "How a mandatory pre-task reviewer rule spiraled a tiny read-only failure catalog into 18+ critic sessions, 28 meta-process findings, a rule waiver, and a .git/index ctime failure."
headlineMetric: "9 formal review rounds & 28 findings for 1 read-only JSON file -> -364-line deletion 3 hours later"
provenance: "Commits e26874e1 (+9,860 review lines) and 14bd2c91 (-364 lines) in Markdown/Git task harness"
featured: false
---

At 20:37 UTC on November 12, an autonomous worker in my task harness finally closed a small maintenance ticket.

The actual job was cataloging 45 historical `pytest` failures into a single read-only JSON file, with zero production code touched.

Passing my own harness rules took:

- 9 formal review rounds
- 18+ fresh reviewer subagent sessions
- 28 governance and taxonomy findings
- 1 formal rule waiver

## How the Spiral Started

The spiral came from a rule I had added earlier to `AGENTS.md` and `validate.py`. Trying to keep coding agents honest, I required a pre-task discovery review where fresh-context critic subagents had to return `"Remaining findings or blockers: None"` before implementation could start.

Three things went wrong in practice:

1. **LLM critics never run out of process nitpicks on prose.** Hand a fresh reviewer agent a Markdown plan and ask it to look for flaws, and it will happily generate nine rounds of formatting, naming, and hypothetical edge-case ceremony.
2. **Conflicting rules created a Catch-22.** In the fifth round, a reviewer noticed `AGENTS.md` required a committed SHA on `main` to mark a task complete, while the scoped worker prompt forbade `git commit`. The agents had to draft and review a waiver, which then failed an integrity check at 20:11 UTC because a read-only `git status` call updated `.git/index`'s stat-cache `ctime` checksum.
3. **Deterministic scripts can only validate ceremony on prose.** `validate.py` could confirm that six required headings existed and ended with `"None"`, which proved nothing about whether the critique improved the work.

## The -364-Line Fix

At 23:32 UTC, less than three hours after that ticket closed, I pushed commit `14bd2c91`:

```text
Remove mandatory pre-task subagent reviews
 8 files changed, 70 insertions(+), 364 deletions(-)
```

The rule I use now:

- Never gate prose or low-risk plans on open-ended LLM critic loops waiting for `"Remaining findings: None"`.
- Save adversarial multi-agent review for post-implementation executable artifacts (Containerfiles, SQL migrations, auth and sandbox boundaries) where every finding has to show a concrete exploit or a failing test.
