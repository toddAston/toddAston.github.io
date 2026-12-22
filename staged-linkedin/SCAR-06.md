Our specification-clarification dashboard proudly reported `duplicate_question_rate = 0.0` on a 14-question stakeholder packet where human reviewers immediately spotted 5 duplicate clusters (14 questions down to 7), while the agent pestered product owners to predict unknowable runtime jitter (`edaae313`, `ad66955d`).

Why did the metric report 0.0%? Two stacked tautologies:
1. Exact normalized text matching never fires across five independent parallel specialist agents.
2. Checking `(issue_type, affected_model_paths)` collisions in the evaluator was blind by construction: upstream consolidation *already* merged findings on `(issue_type, path)` before emitting questions. Scoring a deduplicator with its own merge key guarantees 0.0% forever.

In `edaae313` and `1fec056a`, we moved evaluation to transitive `UnionFind` over content-word Jaccard (>= 0.5) and domain decision-option overlap (>= 0.2, excluding generic `yes/no` sets), paired with a fail-safe `"propose, never dispose"` semantic clusterer that collapsed the live packet from 14 questions to 7.

Fixing duplicates exposed the second flaw: agents treated every unknown as missing human intent. Asking a stakeholder to guess future load or upstream latency variance manufactures false precision.

In `ad66955d` and `34d7424c`, we split open entries by `UncertaintyNature`: **epistemic** (a person or document can settle it) versus **aleatory** (inherent variability), enforced behind hard code gates:

```python
if (
    entry.issue_type is IssueType.CONTRADICTION
    or proposal.contradicts_explicit_statements
    or not envelope
):
    return entry.evolve(disposition=Disposition.OPEN)
```

Contradictions can never hide as aleatory, envelope-less claims get rejected, and high-impact aleatory items present a concrete `"Engineer for: <envelope>"` margin confirmation (`RESOLVED_BY_MARGIN`).

Never grade a filter on its own key, and teach planning agents to engineer margins around what humans cannot know. ([Volume 001 field guide](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents))
