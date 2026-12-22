Checking `git rev-parse HEAD` against a pinned 40-char commit SHA and then hashing `git cat-file blob HEAD:<path>` to verify files inside a built container wheel looks cryptographically solid.

On an untrusted or externally hydrated `.git` directory, `.git/refs/replace/*` can make `git cat-file` return forged source bytes without changing `HEAD`'s commit SHA by a single character.

We hit this hardening `verify_runtime_provenance.py` (commits `3e59c6a` and `1cacceb`), which verifies Python wheels inside `--network=none --read-only` Podman images against committed Git blobs.

Two built-in Git mechanisms break naive `git` subprocess reads:
1. `git replace <orig_blob> <forged_blob>` writes `.git/refs/replace/<orig_blob>`. By default, `git cat-file`, `git show`, and `git archive` transparently substitute the forged bytes while `git rev-parse HEAD` stays unchanged.
2. Partial-clone `remote.origin.promisor = true` in `.git/config` makes a "local, offline" `git cat-file` silently spawn a network `git fetch` whenever a blob is missing from `.git/objects/`.

Lock down six environment flags whenever security or release tooling invokes `git`:

```python
env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
env.update(
    GIT_NO_REPLACE_OBJECTS="1",
    GIT_NO_LAZY_FETCH="1",
    GIT_ALLOW_PROTOCOL="file",
    GIT_CONFIG_NOSYSTEM="1",
    GIT_CONFIG_GLOBAL=os.devnull,
    GIT_TERMINAL_PROMPT="0",
)
```

Takeaways:
- `git rev-parse HEAD` does not authenticate blob reads unless `GIT_NO_REPLACE_OBJECTS=1` is set.
- Force `GIT_NO_LAZY_FETCH=1` and `GIT_ALLOW_PROTOCOL=file` so missing partial-clone blobs fail closed locally instead of phoning home.
