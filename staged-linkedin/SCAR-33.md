Never ask an autonomous coding agent to report its own death.

While building mobile completion alerts for multi-hour local coding runs, we tested agent-side notification tools and declarative SDK `Stop` hooks, and found both go silent right when you need them most.

In-agent MCP notify tools can't fire after an unhandled exception, and an MCP startup hiccup can break conversation creation. Tracing `HookEventProcessor.run_stop()` in our agent SDK revealed a subtler trap: `Stop` hooks run *only* when `execution_status == FINISHED`. When an exception trips `_mark_error_status_sync` in the runner's `finally` block, the conversation transitions straight to `ERROR` and bypasses `Stop` hooks completely.

Even polling the local REST API (`/api/conversations/search`) had teeth: `limit > 100` threw HTTP 500, and misspelled filter names were silently ignored, returning unfiltered runs as matches.

We moved supervision outside the agent process tree into a ~200-line Python stdlib daemon (`oh-notify.service`) polling every 10 seconds (asserting returned statuses client-side) and delivering native iOS lock-screen banners in 20 to 40 ms via Taildrop:

```bash
sudo tailscale set --operator="$USER"

printf '%s\n' "$REDACTED_EXCERPT" \
  | timeout 25 tailscale file cp - \
      --name "oh-1942-tests-green.txt" \
      --update-interval 0 \
      "<iphone-tailnet-host>:"
```

Because Tailscale on iOS renders incoming Taildrop filenames directly as the lock-screen push preview without prompting, the ASCII filename *is* the banner: zero app servers, zero APNs certificates, and zero third-party webhook relays.

Three lessons:

1. Watch long-running agents from outside their process tree so `ERROR` and `STUCK` transitions page reliably.
2. Assert client-side that internal search endpoints actually applied your query filters.
3. Encode `<time>-<status>-<slug>.txt` into `tailscale file cp - --name` for sub-50 ms private mobile alerts.
