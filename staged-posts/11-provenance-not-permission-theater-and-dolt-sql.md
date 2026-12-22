---
title: "Provenance, Not Permission Theater, and Why Dolt SQL Rejects CREATE DATABASE IF NOT EXISTS on Existing Databases"
slug: "provenance-not-permission-theater-and-dolt-sql"
scarId: "SCAR-08"
pubDate: "2026-12-27"
kind: "essay"
pillar: "Multi-Agent & Specs"
summary: "Why gating local multi-agent state transitions on unauthenticated reviewer strings incentivizes forged approvals, how 4,488 obligation-bound test combinations replaced them, and why Dolt SQL checks global CREATE privilege before IF NOT EXISTS."
headlineMetric: "4,488 obligation-bound test combinations replacing unauthenticated approvals + Dolt errno 1049 least-privilege fix"
provenance: "ServiceBerry commits 760010a5 and c30dc6d6"
featured: false
---

Two access-control bugs surfaced back-to-back while hardening `ServiceBerry`, our Dolt-backed specification and verification ledger for coding agents. First, gating local baseline transitions on required `--reviewer` approval records added zero real authorization while pressuring automation scripts to rubber-stamp fake names (`760010a5`). Second, tightening our SQL writer to least-privilege database grants crashed startup on `CREATE DATABASE IF NOT EXISTS` even when the target database already existed (`c30dc6d6`).

Both failures come down to the same security principle: align every gate with what the underlying trust boundary can actually verify.

## Part 1: Why Unauthenticated `"approved_by"` Gates Are Permission Theater

In the initial release of `ServiceBerry`, reconciling a specification baseline onto `main` required two explicit `ReviewDraft` records (`review_type == "specification"` and `review_type == "validation"`) carrying `decision == "approved"` against the exact `view.target_digest()`. Without both records, `validation.py` rejected reconciliation with `missing_approval` or `missing_validation`.

On a multi-tenant cloud service backed by hardware WebAuthn tokens or OIDC principals, that check enforces real separation of duties. On a single-host multi-agent CLI bus where orchestrators, worker scripts, and local tools run under the same POSIX account against a local Dolt server, `--reviewer alice` is an unauthenticated string assertion.

Requiring an unauthenticated string to unlock a state transition does not stop an autonomous script from advancing. Instead, it creates **permission theater** with actively harmful incentives:

- Wrapper scripts and helper agents pass `--reviewer alice` (or mint synthetic `"approved"` review payloads) automatically so unattended workflows do not stall.
- Once synthetic approvals mix into Dolt commit history, an auditor reading exported context bundles can no longer tell whether a human actually inspected a change or a script satisfied a CLI flag.

In commit `760010a5`, we deleted the 58-line `missing_approval` and `missing_validation` gate blocks from `src/serviceberry/validation.py` and demoted reviews to **optional provenance records**. If a human or named agent records an approval or rejection, `ServiceBerry` preserves its exact digest scope and verdict immutably without treating it as a cryptographic capability, and when a baseline reconciles without a review record, exported bundles label it honestly as `approval=proposed` rather than fabricating sign-off.

What *does* block reconciliation is deterministic, hash-bound `unverified_obligation` verification that code can actually check:

```python
for case_id in mandatory_cases:
    applicable = [
        pair for pair in coverage.get((obligation_id, case_id), [])
        if pair[1].subject == subject
    ]
    latest = max(applicable, key=lambda pair: _record_order(pair[0]), default=None)
    if latest and latest[1].outcome == "passed":
        passing_evidence_ids.add(latest[0].id)
if not passing_evidence_ids:
    issues.append(
        _issue(
            "unverified_obligation",
            f"Obligation {obligation_id} has no passing evidence for the exact subject",
            [obligation_id],
            stage=stage,
        )
    )
```

Every mandatory obligation must resolve to passing execution `EvidenceDraft` records bound to the exact report byte digest, obligation and test-case revisions, and exact Git commit and tree SHA, with latest-result ordering (`max(..., key=_record_order)`) so an older passing run cannot hide a newer failed or inconclusive execution.

In our three-baseline `should_retry` walkthrough (red-test commit `70974fc5` to implementation commit `0aba213e`, Dolt checkpoint `fca3bp2t12cikmqra03kuj6tep15vadb`), baseline promotion needed zero `--reviewer` theater while verifying **4,488 passing obligation-bound test combinations** (8 eligible HTTP 429, 502, 503, and 504 retry cases, 2,480 non-retryable HTTP status combinations, and 2,000 exhausted-budget combinations) across isolated subprocess checkouts, backed by 64 disposable-server Dolt lifecycle tests in 15.82 seconds.

## Part 2: Why Dolt SQL Rejects `CREATE DATABASE IF NOT EXISTS` on an Existing Database

While our host snapshot daemon (`ops/dolt-backup.py`) connects locally to enumerate `SHOW DATABASES`, verify `dolt_branches` and `dolt_log` commit sets before and after `CALL DOLT_BACKUP('sync-url', %s)`, and run offline `dolt fsck` restore checks, normal `ServiceBerry` application writers should run with privileges scoped strictly to their own database (`GRANT ... ON serviceberry_app.*`).

The moment we tested a database-scoped SQL user against an **already-existing** Dolt database, `Store.initialize()` crashed with an access-denied error on its very first line:

```python
# Culprit in src/serviceberry/store.py before commit c30dc6d6:
cur.execute(f"CREATE DATABASE IF NOT EXISTS `{self.config.database}`")
```

Most engineers read `CREATE DATABASE IF NOT EXISTS` procedurally: *"Check if the database exists; if not, check privileges and create it."* MySQL-compatible engines, including Dolt SQL, evaluate authorization in the opposite order. Statement privilege checks run **before** catalog existence short-circuits: `CREATE DATABASE` demands global `CREATE` privilege on `*.*` even when `IF NOT EXISTS` would turn the statement into a no-op! A least-privilege writer granted rights only on `` `serviceberry_app`.* `` lacks global `CREATE`, so bootstrap fails on every restart.

In commit `c30dc6d6` (`src/serviceberry/store.py`), we inverted startup to probe database selection first and fall back to creation only on MySQL integer error code 1049 (`Unknown database`):

```python
try:
    cur.execute(f"USE `{self.config.database}`")
except pymysql.OperationalError as exc:
    # Probe the base database separately from /main: a missing branch
    # must never be misdiagnosed as an absent database.
    if not exc.args or type(exc.args[0]) is not int or exc.args[0] != 1049:
        raise
    cur.execute(f"CREATE DATABASE IF NOT EXISTS `{self.config.database}`")
cur.execute(f"USE `{self.config.database}/main`")
for statement in DDL:
    cur.execute(statement)
```

Two details in those ten lines prevented subtle regressions across 191 lines of new initialization tests (`tests/test_store_initialize.py`):

1. **Exact integer errno matching (`type(exc.args[0]) is int and exc.args[0] == 1049`):** Permission denials (MySQL errors 1044 and 1045), dropped sockets, and malformed identifiers re-raise immediately instead of falling through into a misleading `CREATE DATABASE` failure, and `type(...) is int` avoids Python's `isinstance(True, int)` trap.
2. **Probing ``USE `<db>` `` separately from ``USE `<db>/main` ``:** Dolt lets clients select a specific branch via ``USE `<db>/<branch>` ``. If `<db>` exists without a `main` branch, ``USE `<db>/main` `` also raises error 1049; checking the base database name first ensures a missing branch is never mistaken for an absent database.

## Practical Takeaways

1. **Never gate automated transitions on unauthenticated self-reported strings.** If a caller shares the OS trust boundary and lacks a separate cryptographic identity, required `--reviewer` flags only train scripts to forge audit trails. Record reviews as optional provenance (`approval=proposed` when absent) and gate on hash-bound test evidence instead.
2. **Enforce latest-result precedence on verification evidence.** Linking a passing test artifact to a commit SHA is not enough if an older green receipt can outvote a newer red run for the same `(obligation, case, subject)` tuple.
3. **Probe `USE <db>` before `CREATE DATABASE IF NOT EXISTS` under least-privilege SQL.** In MySQL and Dolt SQL, `CREATE DATABASE IF NOT EXISTS` checks global `CREATE` permission before checking existence; `USE <db>` requires only database-scoped grants and cleanly isolates errno 1049 for first-boot creation.
