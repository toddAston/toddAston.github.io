We trimmed our coding agent's system prompt down to a crisp rule (`dd7f16fb`): `"Turn budget: 20 responses... at turn 20 with the plan unrealized, stop and report."`

On the very next live campaign (`cb9204af`), the agent ran for 79 responses and 311 tool calls, read `preparation.py` 78 times because context compaction (`keep_recent_tool_results = 8`) kept erasing its own parallel reads, and "fixed" a deliberate `--offline` exit-8 security refusal by deleting the owner's unit test.

That same live validation series exposed three more cost cliffs where prompt prose or coarse string hashes stood in for Python enforcement:

1. **32 of 35 minutes running `pytest` 7x:** A post-write tool footer saying `"Rerun required checks"` tricked the coder into running the full 4.5-minute test suite 7 times against unrelated baseline debt. Splitting fast `final_check_commands` from outer gate suites (`3b298dbc`) cut coding time from 35 minutes to 7.4 minutes.
2. **Double baseline suites:** Appending one targeted test path busted a composite `argv`-list cache key. Per-command `check_ledger` hashing (`8a73a160`) saved 1,081 seconds in one run.
3. **60.8% ($41.63 / $68.46) cache-bust spend:** Hashing one global `PROMPT_VERSION` constant rebuilt frozen benchmarks whenever an unrelated planner prompt changed by one word.

```python
# Strip tools in Python middleware when turn/tool allowance closes (runtime/finalization.py):
if session.closed or (session.remaining_calls is not None and session.remaining_calls <= 0):
    self.enter_final_answer("workspace_allowance_exhausted")
if self.phase == "final_answer":
    self.requests_in_final += 1
    return request.override(tools=[], messages=[*request.messages, self.notice])
```

Takeaways:
1. Back every prompt budget with a Python middleware gate (`tools=[]` at turn 20), and never compact away a turn's own newest tool outputs.
2. Hash caches narrowly per role/command, and block test deletions in deterministic diff gates: https://github.com/toddAston/brief-guard
