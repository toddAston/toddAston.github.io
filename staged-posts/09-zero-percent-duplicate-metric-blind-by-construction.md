---
title: "A 0.0% Duplicate Metric Blind by Construction, and Separating Epistemic From Aleatory Uncertainty in Agents"
slug: "zero-percent-duplicate-metric-blind-by-construction"
scarId: "SCAR-06"
pubDate: "2026-12-25"
kind: "essay"
pillar: "Multi-Agent & Specs"
summary: "Why our specification-clarification dashboard reported a 0.0% duplicate-question rate on a 14-question packet with 5 human-obvious duplicate clusters, and how we stopped agents from asking stakeholders to predict unknowable runtime variance."
headlineMetric: "0.0% reported duplicate rate vs 50% (14 to 7) actual human-visible duplicates + deterministic aleatory margin gates"
provenance: "EntropyEliminator commits edaae313, 1fec056a, ad66955d, and 34d7424c"
featured: false
---

Our specification-clarification evaluator reported `duplicate_question_rate = 0.0` on a live 14-question stakeholder packet where human reviewers immediately spotted 5 duplicate clusters, cutting the real packet from 14 questions down to 7 (`edaae313` and `1fec056a`). In the very same run, the agent asked product owners to predict future load and runtime variance that no human could truthfully know (`ad66955d`).

Both bugs share a root cause common in multi-agent planning pipelines: confusing mechanical proxy checks with what a human stakeholder actually experiences on the page.

## Part 1: How a Deduplication Metric Becomes Blind by Construction

In `EntropyEliminator`, five domain specialists audit an incoming design independently so their failure lenses do not anchor one another. Independence is great for recall and terrible for question hygiene: one missing operational decision routinely surfaces five times in different words under different issue categories or adjacent component paths.

When we inspected why our evaluation suite (`src/entropy_plan/evaluation/metrics.py`) scored the 14-question live packet at 0.0 duplicates, we found two stacked tautologies:

1. **Exact-string normalization:** The baseline metric normalized punctuation and whitespace, then checked `len(texts) - len(set(texts))`. Five parallel LLM calls never emit byte-identical sentences.
2. **Evaluating on the filter's own merge key:** Our planned structural check marked two questions as duplicates when their underlying ledger entries shared `(issue_type, affected_model_paths)`. Within a single cycle, that predicate **provably could never fire**: upstream mechanical consolidation (`consolidation.py`) already merged findings on `(issue_type, path)` before promoting questions. Any pair surviving into the packet was guaranteed to differ in either `issue_type` or `path`.

Measuring a deduplicator with the exact key it used to deduplicate guarantees a 0.0% dashboard forever.

On the recorded 14-question packet, two reworded directory-scope questions had 0.900 content-word Jaccard overlap (versus 0.192 for the closest genuinely distinct pair), and three trigger questions offered the human the exact same domain decision options (0.857, 0.462, and 0.308 option-token Jaccard overlap versus 0.091 for distinct concerns).

In commit `edaae313`, we replaced exact-string counting with transitive `UnionFind` clustering across independent lexical and decision-space signals, explicitly excluding generic boolean option sets (`{"yes", "no"}` and `{"true", "false"}`):

```python
_TEXT_SIMILARITY_THRESHOLD: Final[float] = 0.5
_OPTION_SIMILARITY_THRESHOLD: Final[float] = 0.2
_GENERIC_OPTION_SETS = (frozenset({"yes", "no"}), frozenset({"true", "false"}))

for i in range(len(asked)):
    for j in range(i + 1, len(asked)):
        if (
            normalized[i] == normalized[j]
            or asked[i].entropy_entry_id == asked[j].entropy_entry_id
            or _jaccard(text_tokens[i], text_tokens[j]) >= _TEXT_SIMILARITY_THRESHOLD
            or _same_decision_space(option_tokens[i], option_tokens[j])
            or _same_issue_structure(entry_of[i], entry_of[j])  # cross-cycle only
        ):
            related.union(i, j)
return len(asked) - len(related.groups())
```

We also documented the metric's honest residual in code: two semantic duplicate pairs (rebuild-failure handling and network behaviour) shared zero words, options, or paths, so deterministic evaluation caught 4 of the 7 excess questions rather than claiming 100% recall. To collapse all 5 duplicate clusters upstream (14 down to 7 in replay, commit `1fec056a`), we added a constrained `"propose, never dispose"` semantic consolidation pass over surviving representatives: the model may only group offered IDs, any unknown ID rejects the group whole, sorted-ID tie-breaking prevents ordering drift, strictest materiality wins, and transport failures degrade loudly to the mechanical set (more questions, never silently lost ones).

## Part 2: Stop Interrogating Humans About Aleatory Runtime Noise

Cleaning up duplicate questions exposed a deeper specification anti-pattern: the agent was asking stakeholders questions nobody can settle.

When a design mentioned external traffic mix or upstream service calls, the clarification loop asked the product owner to specify exact runtime distributions. In systems engineering, that confuses two fundamentally different kinds of uncertainty:

- **Epistemic uncertainty:** Missing knowledge that a person, document, or codebase check can settle (for example, *"Which of these two contradictory retention rules governs deleted accounts?"*).
- **Aleatory uncertainty:** Inherent runtime variability in the environment (future user mix, bursty load, transient upstream latency), where interrogating a stakeholder manufactures false confidence.

In commit `ad66955d` (`src/entropy_plan/entropy/inference.py`), we forced every open ledger entry through an explicit `UncertaintyNature` test (`EPISTEMIC` versus `ALEATORY`) backed by deterministic Python gates (`_route_margin`) that the model cannot talk past:

```python
def _route_margin(entry: EntropyEntry, proposal: ProposedResolution) -> EntropyEntry | None:
    envelope = (proposal.margin_proposal or proposal.chosen_value or "").strip()
    if (
        entry.issue_type is IssueType.CONTRADICTION
        or proposal.contradicts_explicit_statements
        or not envelope
    ):
        return entry.evolve(disposition=Disposition.OPEN)
    if entry.materiality is Materiality.BLOCKING or proposal.impact_level is ImpactLevel.HIGH:
        if entry.question_id is not None:
            return entry
        return entry.evolve(
            disposition=Disposition.OPEN,
            proposed_questions=[_margin_confirmation(entry, proposal, envelope)],
        )
    return None
```

Three deterministic rules keep the classifier honest:

1. **Contradictions are never aleatory.** Two conflicting sentences in a spec were written by humans; a human must pick which one stands.
2. **No envelope, no bypass.** If the model claims an issue is aleatory without proposing a concrete engineering operating envelope (`margin_proposal`), `_route_margin` rejects the bypass and asks the human anyway.
3. **High-impact margins replace, rather than join, raw questions.** During milestone review 24 minutes later (`34d7424c`), we caught a subtle ranking bug: merely appending a two-option `"Engineer for: <envelope>"` confirmation to `proposed_questions` lost the frontier's ranking battle to wordier specialist questions on the same entry, and delegating `"Unknown — recommend a default"` flattened `ResolutionClass.ALEATORY_MARGIN` into a generic default that omitted the envelope from the final consistency report. Replacing earlier question drafts on fresh entries and preserving `RESOLVED_BY_MARGIN` end-to-end closed both gaps.

## Practical Takeaways

1. **Never score a filter using its own merge key.** If upstream consolidation merges on `(issue_type, path)`, an evaluator checking `(issue_type, path)` measures an invariant of your loop, not user-visible duplication. Use orthogonal signals like option-space Jaccard overlap (excluding `yes/no` booleans).
2. **Keep LLM deduplicators in "propose, never dispose" containment.** Reject hallucinated IDs whole, preserve strictest severity, and fail open toward asking extra questions rather than silently dropping a blocking requirement.
3. **Route epistemic gaps to humans and aleatory variance to bounded margins.** Ask stakeholders what they intend; for unknowable runtime variance, propose an explicit operating envelope (`Engineer for: <range>`) and record it as an auditable constraint.

*More field notes on long-horizon planning gates and deterministic harness design are collected in [Engineering Long-Horizon AI Agents (Volume 001)](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).*
