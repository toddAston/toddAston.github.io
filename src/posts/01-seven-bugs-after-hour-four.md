---
title: "Seven Bugs You Only Hit After Hour Four of Autonomous Coding Runs"
slug: "seven-bugs-after-hour-four"
scarId: "LAUNCH"
pubDate: "2026-12-10"
kind: "essay"
pillar: "Harness Architecture"
summary: "Seven production failures across process restarts, linked git worktrees, dirty legacy baselines, post-send HTTP timeouts, and Windows TLS scrubbing, and why authority boundaries belong in deterministic code."
headlineMetric: "22.5% silent scope invention (142 runs); 0-for-20 spec drag (p = 0.0156); 21.7% cache-token overcount"
provenance: "Multi-hour production campaigns + open-source brief-guard v1.0.0"
featured: true
---

Most agent demos end while the original conversation is still warm, the working directory is clean, and a human is watching the terminal. Under those conditions, almost any tool loop looks reliable.

Things break differently once a coding or research run crosses process restarts, multi-hour budgets, dirty legacy baselines, and untrusted repositories. Below are seven failures I hit in live campaigns, along with the deterministic `.agent/brief.toml` authority gate I extracted from them ([`brief-guard`](https://github.com/toddAston/brief-guard)).

---

## 1. Stronger models silently invent *more* stakeholder decisions, not fewer

While testing specification uncertainty on under-specified repository tasks (142 runs), bare frontier coding agents silently invented product and policy decisions that belonged to a human owner on **22.5% of runs** (32/142), climbing from 0% to 11.1% to 28.6% as prompt specificity dropped.

When we ran paired counterfactuals removing an explicit irreversibility gate, **69% of stakeholder-settled decisions came out differently** from what the owner actually wanted (31% decision fidelity versus 100% when gated). Upgrading the bare implementer from a mid-tier frontier model to a flagship reasoning tier *dropped* decision fidelity from **45% to 35%**. The more capable model was simply better at inventing plausible unasked requirements and building a coherent patch around them.

Prepending a heavy specification front-end to the prompt did not fix it either. That front-end lost 0-for-20 paired implementation runs (p = 0.0156) because bloated prompt prose created contextual drag and shallower code inspection. Prompts are for orientation; authority boundaries belong in deterministic code.

## 2. Deleting holdout tests in a linked `git worktree` leaks the answer key via `git diff`

In an early paired-evaluation harness, each candidate solver ran inside a linked `git worktree` with hidden oracle tests deleted from disk before launch. No jailbreak was needed to contaminate the trial: an ordinary coding agent ran `git status` and `git diff` to check its own edits, saw the deleted test paths and full assertion bodies in the diff, and coded to the oracle while the harness recorded a clean `valid` run.

Committing the deletion in a linked worktree still left every holdout blob one `git log -p` or `git cat-file --batch-all-objects` call away through the shared `.git/objects` store, and switching to `git archive` silently dropped visible test fixtures marked `export-ignore` in `.gitattributes`. Proper holdout isolation required materializing visible paths into a throwaway `GIT_INDEX_FILE` (`git read-tree` + `git checkout-index`) inside a standalone single-commit repository and copying hidden tests in only after worker exit.

## 3. Running `pytest` invalidated the receipt `pytest` was trying to issue

Binding completion to a workspace hash looks simple until the verifier itself mutates the directory. Running `pytest` wrote `.coverage`, `.pytest_cache`, and `__pycache__` files *during* verification, changing raw directory fingerprints mid-check. At the same time:

- A bad test selector returned `pytest` exit code 5 (`Ran 0 tests`), which any harness checking `returncode != 1` mistakes for green unless zero-test exits fail closed.
- Candidate commit `61dfe99` slipped three new `ruff` defects past a boolean lint check because the parent commit already exited 1 on legacy debt, forcing a move to structured `(file, rule_code)` multiset differentials.
- Multi-round LLM code reviewers routinely forgot round-one blockers on round two ("review silence"), requiring an explicit finding ledger where every blocker stays open until closed against a matching file digest.

## 4. Naive secret redaction corrupted source code inside tool outputs

Coding agents read source files through redacted tool outputs and edit via exact string replacement. When an early log redactor masked tokens near substrings like `token` or `secret`, it mangled ordinary code lines like `token = tokens[i]` and `cfg.secret_key`, handing the model code that did not exist on disk and sending it into phantom debugging loops.

Redaction has to satisfy two predicates at once: a credential-shaped identifier *and* a high-entropy secret-shaped value (16+ characters from an opaque token alphabet containing both letters and digits, excluding `identifier.attribute` chains), applied strictly at display and storage boundaries *after* exact-byte artifact hashing.

## 5. Minimal POSIX environment scrubbing broke every TLS handshake on Windows

During one Windows qualification campaign, stripping child-process environments down to minimal POSIX variables (`PATH`, `HOME`, `LANG`, `TMPDIR`) caused **all 12 consecutive trials** on a Windows runner to fail before sending a byte (`ssl.SSLError: [SSL] unknown error`). On Windows, OpenSSL and Winsock initialization require `SYSTEMROOT` (plus `COMSPEC` and `PATHEXT`), and unactivated virtual environments fail across child judge commands unless `Path(sys.executable).parent` is prepended to the scrubbed `PATH`.

## 6. Post-send HTTP timeouts hide real spend, and cache dialects disagree by 21.7%

When a 120-second model request times out or a worker crashes mid-stream, the provider has almost always executed the forward pass and billed the account, even though no usage payload returns. Treating failed calls as zero-cost lets flaky intervals blow past campaign caps. Booking worst-case USD and token exposure in SQLite (`BEGIN IMMEDIATE`) *before* opening the socket, settling post-send timeouts as `cost_state = "uncertain"` at their reserved upper bound, and holding back `verification_reserve_tokens` stopped both budget leaks and end-of-run verification starvation.

Cross-provider accounting exposed another trap: Anthropic's raw API reports cache-exclusive `input_tokens`, whereas OpenAI- and LangChain-normalized payloads report cache-inclusive `input_tokens`. Adding `cache_read_tokens` unconditionally double-counted cache hits and over-reported prompt tokens by **21.7%**.

## 7. Bare PIDs recycle, and sliding-window compaction thrashes prompt caches

Two quiet failures show up on multi-hour supervisors:

- **PID reuse and same-process zombie threads:** OS kernels recycle crashed worker PIDs quickly, and `os.kill(pid, 0)` on Windows raises `WinError 87` or interacts badly with console signals. Reliable liveness pairs `(pid, process_start_time)`, and every state write compares-and-swaps on `(lease_owner, attempt)` so even a hung thread waking up inside the *same* process fails closed with zero rows updated.
- **Compaction cache thrash:** Eliding old tool outputs on *every* turn mutates message prefixes continuously and ruins prompt-cache hit rates. Compacting only at calibrated token thresholds keeps prefixes byte-identical across normal turns.

---

## Extracting `brief-guard`

To make deterministic authority boundaries easy to drop into any repository or CI check, I extracted [`brief-guard`](https://github.com/toddAston/brief-guard) (MIT License, Python 3.11+, zero external dependencies).

Commit an `.agent/brief.toml` declaring protected paths, allowed scopes, diff line caps, and dependency/test policies, then gate any working tree or branch diff with zero LLM calls:

```bash
python -m brief_guard check --repo .
python -m brief_guard diff --repo . --base main
```

`brief-guard` reads only committed briefs, rejects unknown TOML keys fail-closed, follows 40-hop symlink chains, parses `pyproject.toml` / `package.json` / `Cargo.toml` / `go.mod` dependency graphs structurally, catches net-added `pytest.mark.skip` and `# noqa` markers via multiset subtraction, and ignores fake diff headers or override comments inside candidate patches.
