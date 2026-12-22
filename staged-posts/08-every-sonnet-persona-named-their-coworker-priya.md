---
title: "Every Simulated Sonnet Persona Named Their Coworker \"Priya\", and 85% of Delegation Rules Were Diff Fences"
slug: "every-sonnet-persona-named-their-coworker-priya"
scarId: "SCAR-05"
pubDate: "2026-12-24"
kind: "essay"
pillar: "Multi-Agent & Specs"
summary: "A 60-scenario delegation study across 20 simulated engineering personas (2,227 coded scope rules) exposed severe single-model mode collapse and showed that 85% of stop-and-ask triggers are deterministic git diff facts rather than abstract prose ambiguity."
headlineMetric: "5/5 Sonnet personas invented \"Priya\"; 273/323 (85%) ask triggers were diff facts; 4/60 set spontaneous expiry"
provenance: "60-scenario blinded practitioner simulation (commit 61d6a123) and deterministic diff-fact checker (commit f112a348)"
featured: false
---

Before building our autonomous coding authority gate, we ran a 60-scenario blinded delegation simulation across 20 software engineering personas (`61d6a123`), coding 2,227 scope rules and 323 stop-and-ask triggers. Every single persona played by Claude Sonnet (5 of 5) independently invented a fictional coworker named `"Priya"`, and 273 of the 323 stop-and-ask triggers (85%) fell completely outside standard LLM ambiguity taxonomies because they were deterministic `git diff` facts.

## Lesson 1: Single-Model Synthetic User Research Collapses Onto Model Priors

Teams increasingly use LLM personas to stress-test developer workflows before writing product code. Done naively on one model, you end up interviewing the model's RLHF priors rather than your domain.

We structured our simulation explicitly as a hypothesis generator, never as fieldwork: 20 blinded personas spanning junior through principal engineers, SRE, AppSec, compliance, database administration, embedded firmware, open-source maintenance, a CTO, and a small-business owner across 17 repositories and 15 request types (60 scenarios total). To test sensitivity to model priors, we split the 20 personas across four distinct model batches (Opus, Sonnet, Fable, and Haiku) and ran an adversarial reviewer after each batch to flag blinding leaks, leading phrasing, echo, and homogeneity.

The adversarial audit immediately caught why single-model synthetic studies mislead:

- **Lexical mode collapse:** All five personas in the Sonnet batch, spanning completely unrelated industries and roles, independently invented a teammate named `"Priya"` when writing a casual handoff message.
- **Model priors swamped persona seniority:** Variance split far more sharply along model-family lines than across junior-versus-principal seniority or tiny-versus-monorepo scale. Demanding human review on every change split 15 of 15 in one model batch against 5 of 15 in Haiku; asking for mechanical CI enforcement split 10 of 15 against 1 of 15 on Haiku and Sonnet.
- **Self-identity and refusal artifacts:** Three personas spontaneously named `CLAUDE.md` as their repository rule file, and three Haiku personas initially refused to answer a question about how an agent might game a metric until reminded that the character was a labeled simulation.

Only patterns that crossed all four model batches survived into our requirements design.

## Lesson 2: Under Time Pressure, Engineers Drop Reasons and Keep Fences

In the unprompted first stage of each scenario, every persona wrote three versions of the exact same delegation request: one to a human colleague (median 142 words), one to an autonomous coding assistant (median 258 words), and a rushed two-minute version (median 43 words).

Those three phrasings carried fundamentally different information:

1. **Colleague messages** carried organizational context: history of prior incidents (22 scenarios) and who owned adjacent systems (26 scenarios), leaving boundaries implicit ("Ledger and settlement are off-limits for opportunistic fixes, CAB approval, you know the drill").
2. **Assistant briefs** replaced shared history with contractor boundaries: explicit deliverable formats (37 scenarios), hard exclusions (59 of 60 scenarios), and named stop gates (35 scenarios).
3. **Rushed two-minute prompts** dropped the rationale in 44 of 60 scenarios while preserving explicit exclusions in 55 of 60. Under time pressure, real delegation collapses to a verb plus a list of don'ts.

Across 234 classified direction statements, 86 were hard constraints and 62 were structural requirements; only 10 stated a measurable end-state outcome. Equally striking was what nobody volunteered unprompted: only 4 of 60 spontaneous briefs set an expiry date or end condition on delegated authority. Once explicitly asked in stage two, 59 of 60 specified a silence rule (median 14 days without owner contact: stop opening new work, summarize state, and never treat silence as consent).

Personas also separated **working autonomy** from **landing autonomy**. They readily let the agent investigate and edit files on its own, yet 38 of 60 scenarios required human review before landing every change, and 59 of 60 named concrete Goodhart gaming vectors, such as running row-level-security tests with a service-role client that bypasses RLS, retry-wrapping flaky assertions, or editing alert thresholds instead of fixing the underlying defect.

## Lesson 3: 85% of Stop-and-Ask Triggers Are Deterministic Diff Facts

Much of the academic literature on agent clarification models "when to ask the user" as a taxonomy of prose uncertainty: strategic ambiguity, technical uncertainty, objective shifts, or implementation uncertainty.

When five coders sorted all 323 concrete stop-and-ask items from our study against those six abstract ambiguity branches, **273 of 323 (85%) fit none of them**:

| Concrete Stop-and-Ask Trigger | Coded Items | Scenarios (of 60) | Personas (of 20) |
| --- | --- | --- | --- |
| **Touching a protected path or directory** | 52 | 37 | 18 |
| **Changing a public contract, API signature, or persisted format** | 43 | 30 | 17 |
| **Adding a new dependency or external tool** | 21 | 19 | 14 |
| **Surfacing a finding that contradicts a stated premise** | 17 | 14 | 10 |
| **Weakening a test, lint rule, or coverage threshold** | 14 | 10 | 7 |
| **Discovering a security or data incident in passing** | 12 | 10 | 7 |
| **Crossing a diff-size or file-count cap** | 10 | 10 | 10 |

Nearly every high-frequency trigger at the top of that table is a decidable property of a Git tree and diff, not a judgment call for an LLM prompt. Worse, checking boundaries inside a prompt invites prompt injection from candidate code comments.

In commit `f112a348` (`src/crucible/brief/diffcheck.py`), we turned those triggers into deterministic `DiffFacts` and `BoundHit` records computed directly over base and head Git objects:

```python
_GIT_REDIRECT_VARS = (
    "GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE",
    "GIT_OBJECT_DIRECTORY", "GIT_COMMON_DIR", "GIT_PREFIX",
)

@dataclass(frozen=True)
class ChangedFile:
    path: str
    status: Literal["A", "M", "D", "R"]
    old_path: str | None = None
    added: int = 0
    removed: int = 0
    binary: bool = False
    symlink_target: str | None = None  # git mode 120000

    def touched(self) -> tuple[str, ...]:
        return (self.old_path, self.path) if self.old_path else (self.path,)
```

Every detector reads `.gitattributes` and brief rules strictly from the base commit so a candidate patch cannot mark its own source files binary, redirect Git via environment variables, or slip `# allow new_dependency` past the checker. `check_bounds` parses `pyproject.toml`, `package.json`, `Cargo.toml`, and `go.mod` structurally at both commits to separate genuine new packages from version bumps, and subtracts skip/suppression marker multisets (`pytest.mark.skip`, `# noqa`) so net test weakening is caught with zero model calls.

## Practical Takeaways

1. **Never run synthetic user research on a single model family.** Split personas across distinct model families, log prompt revisions between batches, and discard any preference split that tracks batch boundaries instead of domain variables.
2. **Default expiry and silence timers in your harness.** Only 4 of 60 briefs included an unprompted expiration condition; autonomous task scopes need a built-in silence timeout (such as 14 days) that halts new branches when an owner goes quiet.
3. **Compile delegation boundaries into diff checks, not system-prompt prose.** Protected paths, symlink targets, new dependencies, diff-size caps, and weakened tests are deterministic facts over Git trees; enforce them mechanically before human review.

*We extracted that zero-dependency diff-fact checker into open-source [`brief-guard`](https://github.com/toddAston/brief-guard).*
