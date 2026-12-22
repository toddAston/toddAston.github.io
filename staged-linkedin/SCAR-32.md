On day 1 of instrumenting our Linux agent host, rootless containers and local services spawned 30+ active TCP listeners (`tcp:18000`, `tcp:3141`, `tcp:5432` through `tcp:5435`, `tcp:11435`, `tcp:8090`, and two dozen peers).

Instead of deploying Grafana, Prometheus, and Alertmanager, I replaced the entire dashboard stack with 18 PostgreSQL tables and a 198-line zero-dependency Python decision queue over Tailscale.

Passive charts rot on dynamic container hosts: seeing 34 open TCP ports on a graph today doesn't tell you tomorrow morning which 33 you already audited and which 1 is an unexpected listener.

So we turned observability into stateful SQL triage (`analyze.py` + `watch.py`):

```python
# analyze.py: fire only on TCP ports absent from obs.net_listener_watch
SELECT proto, local_port, process FROM obs.net_connections
WHERE kind = 'listener' AND first_seen > %s
  AND (proto, local_port) NOT IN (SELECT proto, port FROM obs.net_listener_watch);

# watch.py: one phone tap resolves the alert AND updates the allowlist
if self.path == "/decide":
    conn.execute("UPDATE obs.alerts SET resolved_ts=now(), acked=true WHERE id=%s", (aid,))
    conn.execute("""INSERT INTO obs.net_listener_watch (proto, port, note)
                    VALUES ('tcp', %s, 'approved from phone')
                    ON CONFLICT (proto, port) DO NOTHING""", (int(port),))
    conn.commit()
```

`watch.py` binds Python's standard-library `ThreadingHTTPServer` strictly to `<tailnet-host>:8791` and renders two thumb-sized buttons per open alert: **Approve** and **Dismiss**.

Three takeaways:

1. Couple alert resolution directly to policy state: one tap marks the alert resolved and allowlists that port in the same Postgres transaction.
2. Bind internal ops UIs exclusively to your Tailscale interface for mobile triage with zero public ports, zero reverse-proxy sprawl, and zero JS frameworks.
3. Storing host vitals and alerts in plain Postgres lets you grant a read-only `SELECT` role to coding agents so they can query host anomalies directly with SQL.
