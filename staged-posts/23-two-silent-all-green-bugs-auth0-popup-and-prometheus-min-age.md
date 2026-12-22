---
title: "Two Silent \"All-Green\" Bugs: Auth0 loginWithPopup() Resolving on Cancel, and Prometheus min(age) Hiding 90-Day-Stale Data"
slug: "two-silent-all-green-bugs-auth0-popup-and-prometheus-min-age"
scarId: "SCAR-22"
pubDate: "2027-01-08"
kind: "field-note"
pillar: "Postgres, POSIX & State"
summary: "Two production bugs where every Promise resolved and every alert stayed green while broken underneath: @auth0/auth0-react resolving loginWithPopup() after cancellation, and a fallback metric bucket aggregated with min(age) hiding 90-day-stale sources."
headlineMetric: "Auth0 loginWithPopup() resolved cleanly on user cancel; one refreshed docset reset min(age) to 0s and hid 90-day-stale sources"
provenance: "fibby-ui.git commit d1e61b1 (src/auth.tsx) & hermit knowledge observability exporter (kb_exporter.py)"
featured: false
---

Loud crashes wake engineers up within minutes. The bugs that survive unit suites and sit quietly in production are the ones where every Promise resolves and every dashboard stays green while the invariant underneath is completely broken.

Here are two "all-green" failures we caught across our billing UI and knowledge-index monitoring stack.

## 1. `@auth0/auth0-react` `loginWithPopup()` Resolving Cleanly After User Cancel

Before executing sensitive billing changes, our React frontend (`src/auth.tsx`, commit `d1e61b1`) forced an interactive reauthentication step via `sdk.loginWithPopup({ authorizationParams: { prompt: 'login', max_age: 0 } })`.

Standard Promise intuition says `await sdk.loginWithPopup(...)` rejects if the user closes or cancels the popup window. In `@auth0/auth0-react`, that assumption breaks: the SDK can record a cancellation error onto React context state (`sdk.error`) and still resolve the returned popup Promise cleanly.

Auditing that single popup boundary turned up two sibling traps:

- **Mid-checkout principal swap:** Inside the popup, a user can authenticate as a different account (`sdk.user.sub`), returning a valid session for the wrong billing principal.
- **Wedged single-flight lock:** The SDK's internal popup timeout is 60 seconds, and if `sdk.isLoading` hangs or rejects before clearing state, an unbounded `attempt` ref locks out every retry with `Sign-in is already in progress.`

Commit `d1e61b1` bounded all three paths with a 65-second bridge watchdog (`REAUTHENTICATION_TIMEOUT_MS = 65_000`) and post-loading state verification:

```tsx
const pending: ReauthenticationAttempt = {
  subject: sdk.user?.sub ?? '', resolve, reject, settled: false,
};
pending.timer = setTimeout(() => {
  if (attempt.current !== pending) return;
  attempt.current = null;
  pending.reject(new Error('Sign-in took too long. Close the sign-in window and try again.'));
}, 65_000);
// Inside useEffect once pending.settled && !sdk.isLoading:
clearTimeout(pending.timer); attempt.current = null;
if (sdk.error) pending.reject(new Error('Sign-in was cancelled or could not be completed.'));
else if (!sdk.isAuthenticated || sdk.user?.sub !== pending.subject) {
  pending.reject(new Error('Your signed-in account changed.'));
} else pending.resolve();
```

## 2. Prometheus `min(age)` Hiding 90-Day-Stale Sources Forever

In our documentation retrieval service (`knowledge/observability/kb_exporter.py`), a Prometheus rule (`KnowledgeSourceStale`) paged whenever any indexed corpus went more than 90 days (7,776,000 seconds) without refreshing: `hermit_kb_source_freshness_seconds > 7776000`.

Our automated verification checks passed all green. During an adversarial code review that uncovered 10 defects, we found why that alert would never fire on unmapped sources: unmapped `canonical_id` prefixes collapsed into one fallback bucket aggregated with `min(age)` instead of `max(age)`. Refreshing any single documentation set in that bucket reset the exported metric near 0 seconds and hid 90-day-stale sources indefinitely. Worse, updating gauges in place without clearing prior label sets meant a deleted source froze forever at its last healthy timestamp.

The fix in `kb_exporter.py` banned fallback merging, grouped directly by raw prefix, and cleared all three gauge families before every 300-second recompute cycle:

```python
pages = c.execute(
    "SELECT split_part(canonical_id,'/',1) AS source, count(*), "
    "EXTRACT(EPOCH FROM (now() - max(indexed_at))) AS age "
    "FROM pipeline_state GROUP BY 1"
).fetchall()
FRESHNESS.clear(); CHUNKS.clear(); PAGES.clear()
for source, n, age in pages:  # raw prefix; never merged
    FRESHNESS.labels(source).set(float(age))
    PAGES.labels(source).set(int(n))
```

## Takeaways

1. **Never trust Promise resolution alone on stateful UI SDK bridges.** When a wrapper splits state across Promises and reactive context fields (`sdk.error`, `sdk.isLoading`, `sdk.user?.sub`), verify post-await identity invariants explicitly and guard single-flight refs with a watchdog timer.
2. **Any bucket collapse paired with `min(age)` monitors your freshest survivor, not your oldest liability.** Group staleness metrics by unmerged source keys, call `.clear()` on labeled gauges before each recompute so vanished sources cannot freeze green, and test staleness alerts with one fresh source beside one expired source.
