Two production bugs from our billing UI and observability stack shared the worst failure mode in engineering: every Promise resolved and every alert stayed green while completely broken underneath.

1. `@auth0/auth0-react` `loginWithPopup()` resolving cleanly on cancel (`d1e61b1`)

Before sensitive billing mutations, our React bridge called `await sdk.loginWithPopup({ authorizationParams: { prompt: 'login', max_age: 0 } })`. When a user closes or cancels that popup, `@auth0/auth0-react` does not reliably reject the Promise—it can record the error on React state (`sdk.error`) and resolve cleanly. Worse, a user can log into a different account (`sdk.user.sub`) mid-checkout, or `sdk.isLoading` can hang past the 60-second popup timeout and wedge a single-flight ref forever.

Fix: snapshot `subject: sdk.user?.sub ?? ''`, arm a 65-second watchdog timer, and settle in `useEffect` after `!sdk.isLoading` by rejecting whenever `sdk.error` is set or `sdk.user?.sub !== pending.subject`.

2. Prometheus `min(age)` hiding 90-day-stale data forever (`kb_exporter.py`)

Our documentation freshness alert paged when any source exceeded 90 days (7,776,000 seconds). Automated verification passed green, yet adversarial review caught unmapped `canonical_id` prefixes collapsing into one fallback bucket aggregated with `min(age)` instead of `max(age)`. Refreshing any single docset reset the metric near 0 seconds and masked 90-day-stale sources indefinitely:

```python
pages = c.execute(
    "SELECT split_part(canonical_id,'/',1) AS source, count(*), "
    "EXTRACT(EPOCH FROM (now() - max(indexed_at))) AS age "
    "FROM pipeline_state GROUP BY 1"
).fetchall()
FRESHNESS.clear(); CHUNKS.clear(); PAGES.clear()
for source, n, age in pages:
    FRESHNESS.labels(source).set(float(age))
```

Takeaways:
- Never trust `await` alone on UI wrappers that split outcomes across Promises and reactive store fields.
- Never aggregate staleness buckets with `min(age)`, and always `.clear()` labeled gauges before recomputing so deleted sources cannot freeze green.
