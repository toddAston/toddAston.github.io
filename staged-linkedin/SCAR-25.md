Running an AI coding agent inside rootless Podman with `--network none --read-only --cap-drop=ALL` will not protect your host secrets if your host-side staging script copies a poisoned repository symlink 200 milliseconds before the container starts.

Our sandbox functional suite passed 8/8 green before an adversarial review uncovered 18 defects, including 2 critical host escapes in the pre-container stager (`hermit-docs-instantiate.py`). Calling `shutil.copy2` without `follow_symlinks=False` on an external snapshot dereferenced symlinks using host permissions, copying `~/.ssh/id_ed25519` or `~/.aws/credentials` into the agent's readable bind mount.

Banning all symlinks works for docs snapshots, but customer Git repos legitimately commit relative symlinks (Git mode `120000`). And checking paths with `posixpath.normpath()` fails because `sub/escape_link/../id_ed25519` collapses algebraically to `sub/id_ed25519`, whereas the Linux kernel follows `escape_link` outside the repo *before* evaluating `..`.

In `source_snapshot.py` (commits `8f4152b`, `998e1ce`, `659c65a`), we validate Git `120000` blobs 100% in memory before extracting a byte to disk:

```python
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

Takeaways:
1. Your sandbox boundary starts in the host staging script (`os.lstat` + `follow_symlinks=False`).
2. Walk symlink targets segment-by-segment before `..` can erase an intermediate link, and validate `120000` entries in RAM before extraction.
3. On live checkouts, enforce 40-hop symlink boundary checks against protected paths: https://github.com/toddAston/brief-guard
