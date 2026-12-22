---
title: "How Not to Build an LLM Package Firewall: Four pip and npm Bypasses, and How Fail-Closed CVSS Blocked urllib3"
slug: "how-not-to-build-an-llm-package-firewall-four-bypasses"
scarId: "SCAR-27"
pubDate: "2027-01-13"
kind: "essay"
pillar: "Cloud, Billing & AppSec"
summary: "Red-teaming our UNIX-socket package admission proxy for air-gapped coding agents uncovered four critical pip and npm firewall bypasses, followed by a fail-closed CVSS v3 over-correction that blocked urllib3 itself."
headlineMetric: "4 critical pip/npm admission proxy bypasses caught in red-teaming + 1 fail-closed CVSS v3 rule that blocked urllib3"
provenance: "hermit package admission proxy gate_proxy.py and gate.py across two adversarial security review rounds"
featured: false
---

When we first built an authenticating PyPI and npm package-admission proxy (`gate_proxy.py`) for air-gapped coding agents, its unit suite went 12-for-12 green and live `pip` installs worked on the first try. Two rounds of adversarial security review then uncovered 15 defects, including four critical firewall bypasses in Round 1 and an over-correction in Round 2 where making missing CVSS v3 scores fail-closed blocked `urllib3` itself.

Letting an autonomous coding agent run `pip install` or `npm install` directly against the open internet inside a sandbox defeats network containment. A hallucinated package name becomes a typosquat payload, a prompt injection inside an untrusted repository can exfiltrate source code via `setup.py`, and internal package names are exposed to dependency-confusion attacks.

To allow dependency installation while keeping cells `--network none`, we bridged a host-side UNIX socket into each cell and placed `gate_proxy.py` and `gate.py` in front of local `devpi` and Verdaccio caching backends. Every public package had to clear five checks: native registry existence, mandatory OSV critical-vulnerability screening, a 72-hour per-version quiet period, `deps.dev` indexing for packages younger than 90 days, and a monthly download and age popularity floor.

Here is how our first implementation failed, and how our first fix broke nearly every Python environment.

## Round 1: Four Ways Around a Naive Package Proxy

### 1. Gating `"latest"` metadata while `pip` pulled an older vulnerable wheel

Our initial proxy ran the full policy check when `pip` requested `/simple/<package>/` or npm requested the package packument, checking OSV and the 72-hour quiet period against the package's latest version. Once the index response passed, distribution file paths (`/packages/.../*.whl`, `/+f/.../*.tar.gz`, `/-/*.tgz`) streamed through an ungated passthrough handler so `pip` would not wait on redundant metadata queries.

That meant an agent or poisoned `requirements.txt` pinning `pip install example-pkg==1.0.2` cleared the index gate because `example-pkg==2.4.0` was clean, and then pulled the vulnerable version 1.0.2 wheel straight through the file passthrough without OSV or quiet-period checks ever evaluating version 1.0.2. A gate that checks `"latest"` at index time instead of the exact resolved version at artifact download time is not a gate.

### 2. Version-specific dependency confusion

For private internal packages hosted on `devpi` (`/root/internal`), we needed a dependency-confusion guard: if a pinned private package name also appears on public PyPI or npm, the proxy must hard-fail rather than risk ambiguity. Our first check reused `_exists_public(eco, name, version)`, asking whether `(private_name, internal_version)` existed on public PyPI.

Real dependency-confusion attackers do not know your internal version string. They publish version 99.0.0 or 0.0.1 under your private package name. Checking existence at the `(name, version)` level returned HTTP 404 from public PyPI whenever the attacker chose a different version number, reporting the collision check clear. The guard had to query `_exists_public_name(eco, name)` across *any* public version.

### 3. Percent-encoded path evasion

Before routing requests between private and public origin rules, `do_GET` matched raw `self.path` directly against regexes and checked membership in `internal_names`. Sending a percent-escaped package path (`%69nternal-pkg` or `%2e%2e` segments) bypassed string membership against the pinned internal set while the upstream HTTP server normalized the URL and served the package anyway.

### 4. Matching literal `"CRITICAL"` strings on numeric OSV records

Our OSV policy stated that critical vulnerabilities were never waivable. The initial filter checked whether `"CRITICAL"` appeared in the OSV advisory's severity string.

In practice, many OSV advisories omit `database_specific.severity` words entirely and populate `severity[]` exclusively with CVSS vector strings:

```json
{
  "id": "OSV-EXAMPLE-1",
  "severity": [
    { "type": "CVSS_V3", "score": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H" }
  ]
}
```

That vector is a 9.8 Critical remote vulnerability, and `"CRITICAL" in sev["score"]` evaluated to `False`. Every vector-only critical CVE sailed silently past the filter.

## Round 2: Why Fail-Closed CVSS Blocked `urllib3`

To close those four holes, we moved full policy enforcement onto every distribution download, added CVSS v3 base-score math, and made unscoreable OSV severity entries fail-closed on the principle that an unreadable severity could hide a critical bug.

Testing against real Python dependency graphs immediately broke on `urllib3`, blocking `requests` and half the Python ecosystem.

Why? `urllib3` has historical, long-patched or informational advisories in the OSV response stream whose metadata carries either an explicit `MODERATE` or `LOW` label in `database_specific.severity` without a v3 vector, or carries older `CVSS_V2` or newer `CVSS_V4` vector strings that a v3-only parser returns `None` on. Treating "no CVSS v3 score" as "assume Critical and block" conflated **check availability** (OSV API unreachable, which must fail closed with HTTP 502) with **severity classification** on a successfully retrieved non-critical record.

Round 2 review also caught two subtler URL-classification bugs introduced during the Round 1 rewrite: case-sensitive file-extension matching let `.WHL` or a trailing slash (`/pkg-1.0.whl/`) fall through to ungated passthrough, and inferring `served_origin` from the filename rather than the serving `devpi` index path (`/root/internal/+f/`) let a crafted public wheel filename impersonate an internal package.

## The Hardened Proxy Architecture

In the final `gate_proxy.py` and `gate.py` design (15-for-15 offline branch tests plus live no-uplink-fallthrough and shim-bypass escape probes green), index requests run only a fast name-level check (`decide_name`) while artifact downloads decode percent-escapes first, classify distribution URLs case-insensitively, bind origin strictly to the serving index path, and score CVSS v2, v3.x, and v4.0 vectors cleanly:

```python
# gate_proxy.py: decode percent-escapes first, fail closed on unparseable artifact URLs
path = urllib.parse.unquote(self.path)
kind, package, version, path_index = classify(Cfg.ecosystem, path)
if kind == "file":
    pkg = package or self._infer_pkg_for_file(path)
    if version is None or pkg in (None, "?"):
        return _deny(self, Verdict(False, Cfg.ecosystem, pkg or "?", version or "",
                     reason="could not determine package/version to gate (fail closed)"))
    file_origin = "internal" if (path_index == Cfg.internal_index) else "public"
    verdict = Cfg.gate.decide(Cfg.ecosystem, pkg, version, served_origin=file_origin)
```

And in `gate.py`, `_is_critical` trusts authoritative GHSA/OSV severity words before falling back to unified numeric CVSS v2/v3/v4 scoring:

```python
def _is_critical(vuln: dict) -> bool:
    words = [str(ds["severity"]).upper() for ds in _db_specific_blocks(vuln) if ds.get("severity")]
    if words:
        return any(w == "CRITICAL" for w in words)  # MODERATE/HIGH are authoritative, not critical
    for sev in vuln.get("severity") or []:
        s = str(sev.get("score", ""))
        score = cvss3_base_score(s) or cvss4.base_score(s) or cvss2_base_score(s)
        if "CRITICAL" in s.upper() or (score is not None and score >= 9.0):
            return True
    return False
```

## Practical Takeaways

1. **Enforce package policy on the exact wheel or tarball download, not the index metadata.** Use index requests only for cheap typosquat and name-level dependency-confusion checks; enforce OSV, quiet-period, and popularity rules on the exact `(package, version)` parsed from the artifact request after `urllib.parse.unquote` and case-insensitive path classification.
2. **Check dependency confusion at the package-name level, and bind origin to the upstream route.** An attacker publishing version 99.0.0 on public PyPI will evade `(name, version)` collision checks, and filename-derived origin checks can be spoofed by public tarballs.
3. **Fail closed on upstream outages, not on non-v3 OSV advisory formats.** Return HTTP 502 whenever OSV, `deps.dev`, or registry lookups time out, but honor authoritative `MODERATE` and `HIGH` labels and score CVSS v2, v3, and v4 vectors numerically. Always replay your admission proxy against top-50 real `pip` and `npm` dependency trees before rollout.

---

*For deeper architectures on sandboxing, egress proxies, and deterministic gates for autonomous coding agents, see [Engineering Long-Horizon AI Agents](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).*
