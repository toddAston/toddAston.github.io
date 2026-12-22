---
title: "How a Repo Symlink Steals Host Secrets Before Your --network none Container Starts (Validating Git 120000 in Memory)"
slug: "repo-symlink-steals-host-secrets-before-network-none-starts"
scarId: "SCAR-25"
pubDate: "2027-01-11"
kind: "essay"
pillar: "Cloud, Billing & AppSec"
summary: "Rootless Podman with --network none cannot protect host credentials if a host-side staging script dereferences repository or corpus symlinks before container launch. Here is our 100% in-memory Git mode 120000 and tarball validator."
headlineMetric: "Host pre-container stager dereferenced poisoned symlinks (2 critical escapes in 18 findings) -> 100% in-memory Git 120000 validator"
provenance: "hermit libexec/hermit-docs-instantiate.py, crucible.git commits 8f4152b & 998e1ce, fibby-api.git commit 659c65a"
featured: false
---

Our automated sandbox test suite passed 8 of 8 checks green on a rootless `--network none` Podman cell, right before an adversarial security review uncovered 18 confirmed defects, including 2 critical host-secret escapes that executed 200 milliseconds *before* the container ever started.

Most AI agent sandbox designs concentrate every defense on the container runtime: `--network=none`, `--read-only`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, custom seccomp profiles, and unprivileged UIDs. None of those Linux namespaces exist yet while your host-side Python orchestrator is staging repository files or documentation snapshots onto disk to bind-mount into `/work` or `/knowledge`.

If a host staging script touches an untrusted symlink and dereferences it, the host kernel resolves that link using the *host process's* filesystem view and permissions, copying `~/.ssh/id_ed25519`, `~/.aws/credentials`, or a host API key straight into the agent's readable bind mount as an ordinary regular file. Once host secrets sit inside `/work` or `/knowledge`, `--network none` does not save you: the agent reads the file and echoes its contents into a patch comment, test failure message, or final run summary returned to the coordinator.

## Scar 1: The Pre-Container Documentation Stager (`hermit-docs-instantiate.py`)

In our hermetic agent sandbox, each container received a point-in-time documentation slice mounted read-only at `/knowledge`. Before `podman run`, a host helper (`libexec/hermit-docs-instantiate.py`) parsed `manifest.json` from an externally ingested documentation corpus and copied matching pages into the sandbox's instance folder.

Functional verification checked retrieval fidelity, lockfile version matching, and read-only mount permissions inside the container, with all 8 checks green. The adversarial review asked a simpler question: *what if the external corpus snapshot is poisoned?*

Because the corpus was ingested outside the trusted core, every `path` inside `manifest.json` and every file inside the snapshot directory was untrusted input. Calling `shutil.copy2(src, tgt)` with default settings dereferenced any symlinked corpus page on the host, and unnormalized relative paths in `manifest.json` could escape either the corpus root on read or the sandbox instance directory on write.

We locked down `hermit-docs-instantiate.py` fail-closed at the host boundary:

```python
rel = str(meta.get("path", ""))
if not rel or os.path.isabs(rel) or ".." in Path(rel).parts:
    fail(f"manifest path is not a safe relative path: {rel!r}")
src, tgt = corpus / rel, dest / rel
src_real = src.resolve(strict=True)
if not src_real.is_relative_to(corpus_real) or not tgt.resolve().is_relative_to(dest_real):
    fail(f"manifest path escapes the corpus/instance root: {rel!r}")
st = os.lstat(src)  # lstat: never dereference a symlinked page
if not stat.S_ISREG(st.st_mode):
    fail(f"manifest page is not a regular file: {rel}")
shutil.copy2(src, tgt, follow_symlinks=False)
```

## Scar 2: Why Disk-First Checks Fail on Customer Git Trees and Tarballs

Rejecting every symlink outright (`stat.S_ISREG`) works cleanly for a flat documentation corpus. It breaks as soon as you onboard real customer Git repositories and monorepos (`crucible.git` commits `8f4152b` and `998e1ce`; `fibby-api.git` commit `659c65a`), which legitimately commit internal relative symlinks (Git tree mode `120000`) for shared configs and workspace packages.

Many repository loaders extract a tarball or `git checkout` onto a host scratch disk *first* and run a `Path.resolve()` containment loop *afterward*. That disk-first pattern exposes three subtle failure modes:

| Validation Approach | Intermediate `link/..` Escape | Multi-Hop Symlink Chains | Archive vs. Git Tree Skew | Disk Materialization Risk |
| --- | --- | --- | --- | --- |
| **Naive `shutil.copy2` / `tar.extractall`** | Vulnerable | Vulnerable | Unchecked | Dereferences host secrets directly |
| **Lexical `posixpath.normpath` check** | **Vulnerable** (`..` erases preceding link) | Blind to link targets | Unchecked | Collapses `escape_link/../x` to `x` |
| **Extract first, `Path.resolve()` after** | Safe if every entry checked | OS-dependent loop errors | Late detection | Writes untrusted links to host disk before refusal |
| **100% in-memory Git `120000` validator** | **Blocked before `..` pop** | **Refused (`120000 -> 120000`)** | **SHA-1 blob verified** | **Zero bytes touch disk on failure** |

Row two shows why lexical normalization fails. Suppose an attacker commits a symlink `sub/out -> /home/runner/.ssh` alongside a path reference `sub/out/../id_ed25519`, or chains `a/b` through an intermediate symlink cancelled out by `..`. Pure string normalization (`posixpath.normpath("sub/out/../id_ed25519")`) collapses `out/..` algebraically and sees `"sub/id_ed25519"`, declaring it safely inside the repository. The POSIX kernel does the exact opposite: when traversing `sub/out/..`, the kernel resolves `sub/out` to `/home/runner/.ssh` *first*, and then applies `..` from `/home/runner`!

Meanwhile, when ingesting a GitHub archive tarball alongside a Git tree (`GitHubSourceCapture` in `src/customer_portal/source_capture.py`, commit `659c65a`), an archive could smuggle a symlink where the Git tree declared a regular file (`100644`), or alter a link target unless the tarball member's `member.issym()`, zero byte size (`member.size == 0`), and `sha1(f"blob {len(raw)}\0" + member.linkname)` are cross-checked against the Git tree's declared `120000` blob SHA in RAM.

## Validating Git `120000` Entries 100% in Memory

In `crucible_execution_contracts/source_snapshot.py` (commits `8f4152b` and `998e1ce`), `validate_safe_local_links(records, files)` validates every `120000` entry entirely in memory against the snapshot's `{path: mode}` directory map before a single file is materialized:

```python
def validate_safe_local_links(records, files):
    """Refuse links outside the tree or through another link; never follow them."""
    modes = {item["path"]: item["mode"] for item in records}
    directories = {""}
    for path in modes:
        parts = path.split("/")
        directories.update("/".join(parts[:i]) for i in range(1, len(parts)))
    for path, mode in modes.items():
        if mode != "120000":
            continue
        raw = files[path]
        target = raw.decode("utf-8")  # after <= 1024-byte bound check
        if not target or target.startswith("/") or "\\" in target or re.match(r"^[A-Za-z]:", target):
            invalid_snapshot()
        parts = path.split("/")[:-1]
        for component in target.split("/"):
            if "/".join(parts) not in directories or "/".join(parts) in modes:
                invalid_snapshot()
            if component == "..":
                if not parts:
                    invalid_snapshot()
                parts.pop()
            elif component not in {"", "."}:
                parts.append(component)
                if modes.get("/".join(parts)) == "120000":
                    invalid_snapshot()
        if modes.get("/".join(parts)) not in {"100644", "100755"}:
            invalid_snapshot()
```

Notice the three invariants enforced in those 26 lines (alongside rejecting ASCII control bytes below 32 or equal to 127):

1. **Stepwise traversal before `..` collapse.** Before handling each component, `/`.join(parts) must exist in `directories` and *not* in `modes` (so no intermediate path component can be a file or symlink that `..` later erases).
2. **Root-escape fail-close.** If `component == ".."` when `parts` is already empty, validation aborts immediately before popping above the repository root.
3. **Single-hop regular-file termination.** Landing on another `120000` mode at any step, or ending on anything other than a committed `100644` or `100755` regular blob, is rejected in memory.

## What Actually Works

1. **Treat host pre-container staging scripts as part of your privileged attack surface.** Audit every `shutil.copy2`, `tarfile`, and manifest loader that runs before `podman run`; enforce `os.lstat()` regular-file checks and `follow_symlinks=False` wherever symlinks are not required.
2. **Never use `posixpath.normpath()` to validate untrusted symlink targets.** Walk path segments one component at a time so `..` cannot algebraically erase an intermediate symlink traversal.
3. **Validate Git `120000` blobs in RAM before extraction, and cap symlink hops on live checkouts.** Verify tarball `member.issym()` and Git blob SHA-1 hashes in memory prior to disk extraction, and enforce deterministic 40-hop symlink boundary checks against protected paths on live agent working trees (shipped in our zero-dependency open-source gate at [github.com/toddAston/brief-guard](https://github.com/toddAston/brief-guard)).
