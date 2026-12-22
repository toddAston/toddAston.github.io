Our PyPI and npm admission proxy (`gate_proxy.py`) for `--network none` coding agents passed 12-for-12 unit tests on its first build. Adversarial red-teaming then found 4 critical firewall bypasses in Round 1, followed by a Round 2 fail-closed CVSS rule that blocked `urllib3` itself.

If you let sandboxed agents run `pip` or `npm` against the open internet, typosquats, `setup.py` exfiltration, and dependency confusion immediately reopen the network boundary. We bridged a host UNIX socket into each cell and gated installs on registry existence, OSV critical advisories, a 72-hour quiet period, `deps.dev`, and download floors.

Four traps bit us first:
1. Gating `"latest"` JSON metadata on `/simple/<pkg>/` while passing `.whl` downloads straight through let `pip install pkg==1.0.2` pull older vulnerable wheels ungated.
2. Checking dependency confusion by `(name, version)` missed attackers publishing version 99.0.0 under a private internal package name.
3. Matching raw `self.path` before `urllib.parse.unquote()` let `%XX`-encoded package names evade pinned internal-name checks.
4. String-matching `"CRITICAL"` on OSV advisories missed critical CVEs that only populate numeric `CVSS:3.1/...` vector strings.

Then came the over-correction: making missing CVSS v3 scores fail-closed immediately blocked `urllib3` because historical advisories carried explicit `MODERATE` labels without v3 vectors, or lone `CVSS_V2` and `CVSS_V4` vectors.

The fix in `gate_proxy.py` and `gate.py`:
- Run cheap name/confusion checks at index time, and full policy checks on the exact version parsed at wheel/tarball download after `urllib.parse.unquote()` and case-insensitive path matching.
- Bind `served_origin` to the serving `devpi` index path (`/root/internal`), never the filename.
- Fail closed (HTTP 502) when OSV or `deps.dev` is unreachable, but honor authoritative `MODERATE`/`HIGH` labels and compute numeric CVSS v2, v3, and v4 base scores (`>= 9.0`).

More on agent sandboxes and egress gates in Engineering Long-Horizon AI Agents: https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents
