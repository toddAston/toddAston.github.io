---
title: "Never Ask an Agent to Report Its Own Death: SDK Stop-Hook Blindness and 30ms Taildrop Alerts"
slug: "never-ask-an-agent-to-report-its-own-death-stop-hooks"
scarId: "SCAR-33"
pubDate: "2027-01-19"
kind: "field-note"
pillar: "Velocity & Observability"
summary: "Why agent SDK Stop hooks miss unhandled runtime error transitions, two sharp REST search traps, and how an out-of-process watcher delivers 20-40ms iOS lock-screen push banners via Taildrop filenames."
headlineMetric: "SDK Stop hooks bypassed on ERROR crashes -> 20-40ms zero-server iOS lock-screen alerts via Taildrop"
provenance: "home-todd/brainstorm-drop/SYNTHESIS.md, SPIKE-VERDICT.md, persona-agent-architect.md"
featured: false
---

While wiring mobile completion alerts for multi-hour local coding runs, we audited our agent SDK's lifecycle hooks and found a quiet blind spot: declarative `Stop` hooks never fire when a conversation crashes into an `ERROR` state. Moving supervision outside the agent process tree and piping status transitions through `tailscale file cp` gave us native iOS lock-screen banners in 20 to 40 ms warm without running an app server, webhook relay, or APNs certificate.

## Three Traps When Agents Supervise Themselves

When engineers want phone notifications from long-running coding agents, they usually reach for one of two surfaces inside the harness:

1. **In-agent MCP or custom notification tools:** An agent that hits an unhandled exception, stalls in a retry loop, or simply forgets to call its final tool produces total silence. Worse, adding an external MCP server just for notifications introduces a startup dependency where an MCP connection hiccup can break conversation creation itself.
2. **SDK `Stop` hook blindness on runtime crashes:** Tracing `local_conversation.py` and `HookEventProcessor.run_stop()` in `/srv/software-agent-sdk` showed that `Stop` hooks are framework-guaranteed *only* when `execution_status == FINISHED` (`reason="agent_finished"`). When an unhandled exception forces `ERROR` via `_mark_error_status_sync` inside the runner's `finally` block, `run_stop()` is bypassed completely, and `SessionEnd` waits until conversation teardown. The exact failures you most need to hear about never trigger a hook.

Moving outside the process to poll the local agent server's REST API (`/api/conversations/search` on `127.0.0.1:18000`) uncovered two more API traps during live testing (`SPIKE-VERDICT.md`): requesting `limit > 100` threw an immediate HTTP 500, and passing a misspelled query parameter name was silently ignored, returning unfiltered conversations as if they matched.

## Out-of-Process State Diffing + Taildrop Filename Previews

The working v1 notifier (`oh-notify.service`) is a ~200-line single-file Python standard-library daemon running as a `systemd` user service:

- Every 10 seconds, it polls `GET /api/conversations/search?status=running&sort_order=UPDATED_AT_DESC&limit=100` (~13 ms for a 97 KB payload) and asserts in code that every returned record actually matches the requested status filter.
- It diffs each conversation ID against an atomic `~/.oh-notify/state.json` map (seeding initial state silently on startup) and triggers on state edges into `finished`, `error`, `stuck`, or `waiting_for_confirmation`.
- To deliver the push without third-party SaaS relays, it checks peer presence in `tailscale status --json` and streams a <=4 KB redacted summary over stdin via Taildrop:

```bash
# Once on the Linux host: allow non-root user to send Taildrop files
sudo tailscale set --operator="$USER"

# Encode status in the <=48-char ASCII filename -> native iOS lock-screen banner in 20-40ms
printf '%s\n' "$REDACTED_EXCERPT" \
  | timeout 25 tailscale file cp - \
      --name "oh-1942-tests-green.txt" \
      --update-interval 0 \
      "<iphone-tailnet-host>:"
```

On iOS, the Tailscale app displays incoming Taildrop transfers automatically without an interactive accept prompt, rendering the **filename itself** as the native lock-screen push preview. Naming the payload `oh-1942-tests-green.txt` or `oh-2015-error-auth-migration.txt` turns the filename into an instant glanceable alert (20 to 40 ms warm, 240 to 350 ms waking the device across 7 of 7 verification drops), while tapping opens the 4 KB final-response excerpt. If the phone is offline, failed sends spool to disk and retry with exponential backoff from 30 seconds up to 15 minutes.

## Practical Takeaways

1. **Never ask an agent process to report its own death.** Keep an out-of-process watcher or server-level `finally` event publisher as your primary completion signal; treat in-agent summary tools purely as optional enrichment when the worker is healthy.
2. **Verify filter enforcement on internal REST endpoints.** Assert client-side that returned status fields match your query parameters so silently ignored filter names cannot flood your pager, and paginate strictly below `limit=100`.
3. **Use Taildrop filenames for zero-server mobile push on private tailnets.** Encoding `<timestamp>-<status>-<slug>.txt` into `tailscale file cp - --name` gives encrypted, sub-50 ms iOS lock-screen banners with zero external infrastructure.
