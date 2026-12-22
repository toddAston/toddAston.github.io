Same repository commit (`d595105`). Same frozen 26-role prompts. Same discovery-packet filtering bug.

Model A spent $22.02 across 208 API requests (3 files edited, 18m50s). Model B spent $0.40 across 96 requests (1 surgical `finding_id` filter in `nodes.py`, 14m40s), a 54.4x cost cliff. When we dropped Model A's newly written 7-case test suite onto Model B's $0.40 checkout (`298adbb`), all 7 of 7 tests passed on the first run.

On the sister bug right next to it (`544600cc`), retrying a crashed run exposed a subtle persistence bug. An investigator fetched 13 valid evidence IDs via tools, hit an upstream HTTP 502 error, and entered a supervisor work retry. On resume, the nested agent answered in zero new model requests, and `ReferenceValidationError` rejected every evidence ID it cited.

Why? Conversation history and security admission had mismatched lifetimes:
- `LangChainAgentWorker` inherited the parent's persistent `SqliteCheckpointSaver`, replaying historical `ToolMessage` transcripts across restarts.
- `ToolSession.returned_ids` (the anti-hallucination citation allowlist) lived in Python RAM and reset to `set()` on retry.

```python
# Fix (src/crucible/runtime/workers.py, commit 544600cc):
# Disable parent SQLite checkpoint inheritance for ephemeral read-only sessions.
continuation = getattr(getattr(invocation, "session", None), "continuation", None)
checkpointer = None if continuation is not None else False
agent = create_agent(
    model=chat_model,
    tools=bound_tools,
    checkpointer=checkpointer,
)
```

Two takeaways:
1. Match state lifetimes across restart boundaries: if `ToolMessage` transcripts persist in SQLite, security and provenance allowlists derived from those tool calls must either persist alongside them or disable checkpoint replay (`checkpointer=False`).
2. Benchmark lighter pro tiers against heavy flagship tiers using the flagship's own acceptance tests, and cap file scope early so a 1-file filter bug cannot turn into a $22 refactor.
