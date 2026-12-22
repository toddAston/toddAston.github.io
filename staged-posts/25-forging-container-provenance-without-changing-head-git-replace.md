---
title: "Forging Container Source Provenance Without Changing HEAD: The git replace and Partial-Clone Promisor Trap"
slug: "forging-container-provenance-without-changing-head-git-replace"
scarId: "SCAR-24"
pubDate: "2027-01-10"
kind: "field-note"
pillar: "Cloud, Billing & AppSec"
summary: "Verifying built container wheels against git cat-file blob HEAD:<path> can be spoofed without changing HEAD's commit SHA via .git/refs/replace/*, or tricked into phoning home via partial-clone promisor configs."
headlineMetric: "git cat-file blob HEAD:<path> returned forged bytes with HEAD SHA unchanged via .git/refs/replace/* & promisor lazy fetch"
provenance: "fibby-api.git commits 3e59c6a & 1cacceb (deployment/verify_runtime_provenance.py)"
featured: false
---

Verifying `git rev-parse HEAD` against an expected 40-character commit SHA and then hashing `git cat-file blob HEAD:<path>` to check every file installed inside a container wheel looks cryptographically solid. On an externally hydrated or untrusted `.git` directory, however, a single file under `.git/refs/replace/` lets `git cat-file` return completely forged source bytes without changing `HEAD`'s commit SHA by a single character.

We caught this while auditing `deployment/verify_runtime_provenance.py` (introduced in commit `3e59c6a` and hardened in commit `1cacceb`), our pre-release provenance tool that launches local `--network=none --read-only` Podman probes (running as `10001:10001`) to verify that installed Python package files match the exact source blobs at a pinned Git commit.

Two built-in Git features turn naive `git` subprocess reads into provenance and isolation traps:

1. **Transparent object replacement (`git replace`).** Running `git replace <original_blob_oid> <forged_blob_oid>` writes a ref under `.git/refs/replace/<original_blob_oid>`. By default, `git cat-file`, `git show`, `git log`, and `git archive` transparently substitute the replacement blob's payload while `git rev-parse HEAD` still reports the authentic, unmodified commit OID. In our regression test (`test_git_replacement_objects_cannot_rewrite_source`), replacing a module containing `value = 1` with `value = 999` caused naked `git cat-file blob <oid>` to output `b"value = 999\n"`. If both the wheel and `.git/refs/replace/` carry the tampered payload, an unhardened verifier matches their SHA-256 digests and stamps `"status": "passed"` on the provenance receipt.
2. **Partial-clone promisor lazy fetches (`remote.<name>.promisor = true`).** When `.git/config` enables `extensions.partialClone` against a promisor remote and a blob is missing from `.git/objects/`, running an ostensibly offline `git cat-file` command automatically spawns a background network fetch to retrieve the missing object from the configured remote URL. That turns a local verification script into an outbound network beacon or mid-audit payload fetcher.

Commit `1cacceb` locked down the `git()` subprocess helper in `deployment/verify_runtime_provenance.py` by stripping ambient `GIT_*` and credential prefixes from `os.environ` and pinning six explicit Git execution controls:

```python
def git(repo, *args):
    env = {
        key: value
        for key, value in os.environ.items()
        if not key.startswith(("GIT_", "AWS_", "PORTAL_", "LANGSMITH_", "LANGCHAIN_"))
    }
    env.update(
        GIT_NO_REPLACE_OBJECTS="1",
        GIT_NO_LAZY_FETCH="1",
        GIT_ALLOW_PROTOCOL="file",
        GIT_CONFIG_NOSYSTEM="1",
        GIT_CONFIG_GLOBAL=os.devnull,
        GIT_TERMINAL_PROMPT="0",
    )
    done = subprocess.run(
        ["git", "-C", repo, *args], capture_output=True, check=False, timeout=30, env=env
    )
    require(done.returncode == 0, "git_read_failed")
    return done.stdout
```

With those six variables enforced, `validate()` ignores `.git/refs/replace/*` and hashes the true committed `b"value = 1\n"` blob, while unlinking a partial-clone promisor object (`test_missing_promisor_blob_is_not_fetched`) fails closed immediately with `Refusal("git_read_failed")` and zero `.pack` files pulled.

## Takeaways

1. **`git rev-parse HEAD` does not authenticate `git cat-file` output unless replacement refs are disabled.** Always scrub inherited `GIT_*` variables and set `GIT_NO_REPLACE_OBJECTS=1` (or pass `--no-replace-objects`) in build, release, and provenance tooling.
2. **Disable lazy network hydration on local Git reads.** Set `GIT_NO_LAZY_FETCH=1`, `GIT_ALLOW_PROTOCOL=file`, and `GIT_TERMINAL_PROMPT=0` so missing partial-clone objects fail closed locally instead of dialing out.
3. **Detach host Git config files during verification.** Set `GIT_CONFIG_NOSYSTEM=1` and `GIT_CONFIG_GLOBAL=/dev/null` so developer `insteadOf` rewrites or credential helpers cannot influence repository inspection.
