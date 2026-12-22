---
title: "Zero-Grafana Observability: A 198-Line Postgres and Tailscale Phone Port Queue"
slug: "zero-grafana-observability-postgres-tailscale-port-queue"
scarId: "SCAR-32"
pubDate: "2027-01-18"
kind: "field-note"
pillar: "Velocity & Observability"
summary: "Replacing passive Grafana charts with 18 Postgres tables, 10 SQL anomaly rules, and a 198-line Tailscale-bound Python HTTP decision queue that updates port allowlists from a phone tap."
headlineMetric: "30+ new TCP listeners on day 1 triaged via a 198-line zero-dependency Postgres + Tailscale decision queue"
provenance: "srv/observability/bin/analyze.py, srv/observability/bin/watch.py, srv/observability/etc/schema.sql"
featured: false
---

On day 1 of instrumenting our Linux agent server (2026-09-13), rootless Podman containers, model proxies, and worker daemons opened more than 30 active TCP listeners (`tcp:18000`, `tcp:18001`, `tcp:3141`, `tcp:5432` through `tcp:5435`, `tcp:11435`, `tcp:8090`, and two dozen peers). Rather than deploying Prometheus, Grafana, and Alertmanager to graph them, we replaced the entire dashboard stack with 18 PostgreSQL tables and a 198-line zero-dependency Python mobile decision queue bound strictly to Tailscale.

## Why Passive Dashboards Fail on Dynamic Agent Hosts

A Grafana panel showing 34 open TCP sockets or 3,999 blocked firewall packets today does not answer the only operational question that matters tomorrow morning: *which 33 listeners did I already audit, and which 1 port is an unexpected new binding?*

On a single-operator server running autonomous coding sandboxes, passive charts create immediate alert fatigue. Every ephemeral `rootlessport` forwarder or test web server looks identical to an unintended public listener unless your observability layer records human triage decisions as durable relational state.

## Turning Observability Into a Stateful SQL Queue

We already ran PostgreSQL 16 locally (`agentdb`) over a Unix domain socket. We added an `obs` schema (`srv/observability/etc/schema.sql`) with 18 lightweight tables indexed by BRIN timestamps (`obs.host_vitals`, `obs.net_connections`, `obs.container_events`, `obs.log_events`, `obs.alerts`, `obs.net_listener_watch`, and `obs.ingestion_watermarks`), fed by 12 `systemd` user timers.

Every 10 minutes, `srv/observability/bin/analyze.py` advances a high-water mark and runs 10 SQL anomaly checks: low root disk space, kernel OOM or segfault messages, failed systemd services or containers dying twice within an hour, unapproved TCP listeners, outbound connections to peers outside LAN and Tailscale's CGNAT space, hourly firewall spikes above a 7-day per-IP baseline, sustained CPU load or memory pressure, log-volume spikes against the same hour yesterday, stale collector watermarks, and database size growth. Ephemeral ports that disappear within 15 minutes auto-resolve cleanly.

For everything still open, `srv/observability/bin/watch.py` serves dark-mode HTML cards with two thumb-sized buttons (**Approve** and **Dismiss**) on `<tailnet-host>:8791` using Python's standard-library `ThreadingHTTPServer`:

```python
# analyze.py: alert only on listeners absent from obs.net_listener_watch
SELECT proto, local_port, process FROM obs.net_connections
WHERE kind = 'listener' AND local_port IS NOT NULL AND first_seen > %s
  AND (proto, local_port) NOT IN (SELECT proto, port FROM obs.net_listener_watch);

# watch.py: one phone tap resolves the alert AND mutates the SQL allowlist
if self.path == "/decide":
    conn.execute("UPDATE obs.alerts SET resolved_ts=now(), acked=true WHERE id=%s", (aid,))
    if port and port.isdigit():
        conn.execute("""INSERT INTO obs.net_listener_watch (proto, port, note)
                        VALUES ('tcp', %s, 'approved from phone')
                        ON CONFLICT (proto, port) DO NOTHING""", (int(port),))
    conn.commit()
```

Tapping **Approve** on `tcp:18000` resolves the alert and inserts port 18000 into `obs.net_listener_watch` in the same Postgres transaction so `analyze.py` never pages on it again. Tapping **Dismiss** clears a temporary test port without allowlisting future bindings on that number.

## Practical Takeaways

1. **Couple alert resolution directly to policy state.** When acknowledging an anomaly updates the same SQL table that filters future alerts, day-1 baseline noise drains to zero in 60 seconds of phone triage instead of lingering on a chart forever.
2. **Bind internal ops tools exclusively to your tailnet interface.** Passing the host's Tailscale interface address to `ThreadingHTTPServer` (rather than `0.0.0.0`) gives mobile access with zero public ports, zero TLS reverse-proxy sprawl, and zero JavaScript build dependencies.
3. **Grant AI agents a read-only SQL role over your telemetry schema.** Because host vitals, container exits, and open alerts live in ordinary Postgres tables (`obs.v_what_changed_today`), granting `SELECT` to a read-only `mcp` role lets coding agents diagnose host regressions directly with standard SQL.
