Before building our agent authority gate, we ran a 60-scenario blinded delegation study across 20 simulated engineering personas (`61d6a123`), coding 2,227 scope rules and 323 stop-and-ask triggers.

Two numbers immediately reshaped our architecture:
1. 100% of personas played by Claude Sonnet (5 of 5, across unrelated industries) independently invented a fictional coworker named "Priya."
2. 85% (273 of 323) of concrete stop-and-ask triggers fell outside standard LLM ambiguity taxonomies because they were deterministic `git diff` facts.

Splitting the 20 personas across four model families with an adversarial batch reviewer showed how badly single-model synthetic user research collapses onto model priors. Per-change review preferences split 15 of 15 on one model versus 5 of 15 on Haiku—swamping simulated seniority and repo size. And unprompted, only 4 of 60 briefs remembered to put an expiry bound on delegated permissions.

Cross-model agreement showed up clearly in *how* engineers bound agents. Under a two-minute rush, personas dropped explanations in 44 of 60 briefs while keeping hard exclusions in 55 of 60. Their top stop-and-ask triggers were concrete repository facts: touching protected paths (52 items), changing public contracts (43), adding dependencies (21), and weakening tests or coverage thresholds (14).

Asking an LLM prompt to police diff facts is both noisy and vulnerable to candidate comments. In commit `f112a348` (`diffcheck.py`), we compiled them into deterministic Git checks reading rules and `.gitattributes` strictly from the base commit:

```python
@dataclass(frozen=True)
class ChangedFile:
    path: str
    status: Literal["A", "M", "D", "R"]
    old_path: str | None = None
    symlink_target: str | None = None  # git mode 120000

    def touched(self) -> tuple[str, ...]:
        return (self.old_path, self.path) if self.old_path else (self.path,)
```

Audit synthetic studies across model families, bake silence timeouts into long-running scopes, and enforce authority fences in deterministic diff code ([`brief-guard`](https://github.com/toddAston/brief-guard)).
