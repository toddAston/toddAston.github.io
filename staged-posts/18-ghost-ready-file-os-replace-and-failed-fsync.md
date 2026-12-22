---
title: "The Ghost \"phase\": \"ready\" File: Why os.replace and a Failed Directory fsync Split-Brained Our Reconciler"
slug: "ghost-ready-file-os-replace-and-failed-fsync"
scarId: "SCAR-17"
pubDate: "2027-01-03"
kind: "essay"
pillar: "Postgres, POSIX & State"
summary: "Fault injection showed how write-temp, fsync, os.replace, and a failed directory fsync leave a ghost \"phase\": \"ready\" state file on disk while returning \"refused_or_unknown\" in memory, and how out-of-band SHA-256 receipt chaining prevents double execution."
headlineMetric: "os.replace() + failed directory fsync left ghost \"ready\" state -> double execution on reconcile"
provenance: "State-seal fault-injection harness & commits b8e3f93, 62dad4e, 41be185"
featured: false
---

Every systems engineer is taught the four-step POSIX atomic file-write recipe: write a new temporary file in the target directory, `os.fsync(fd)` its contents, atomically swap it into place with `os.replace()`, and `os.fsync(dir_fd)` the parent directory. Under fault-injection testing on our canary worker supervisor, that textbook sequence split-brained in three syscalls, returning `"refused_or_unknown"` to the caller while permanently leaving `"phase": "ready"` on disk and letting `reconcile` double-execute a side-effectful step.

Here is why single-file POSIX state markers cannot self-heal after `os.replace()`, and how out-of-band SHA-256 receipt chaining closes the gap.

---

## Spot the Split-Brain in the Textbook Pattern

Our worker guard (`src/customer_portal/preparation_canary_state.py`) supervised prepaid cloud-preparation ticks across process restarts. Before executing an external operation, `guarded_tick()` locked the private state directory (`fcntl.flock`), incremented `"generation"`, and wrote `"phase": "inflight"` to disk. After `operation(selected)` completed, it snapshotted the append-only S3 usage journal and sealed `"phase": "ready"` using the standard `dir_fd`-pinned atomic replacement helper:

```python
def _write_marker(directory: int, marker: dict) -> None:
    data = _marker_bytes(marker)
    tmp = ".state-" + uuid4().hex + ".tmp"
    fd = os.open(
        tmp, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600, dir_fd=directory
    )
    with os.fdopen(fd, "wb") as stream:
        stream.write(data)
        stream.flush()
        os.fsync(stream.fileno())
    os.replace(tmp, _MARKER, src_dir_fd=directory, dst_dir_fd=directory)
    os.fsync(directory)
```

We even wrote a defensive `except` block inside `guarded_tick()` to handle the exact edge case where `os.replace()` succeeded and the trailing directory `fsync` or post-write identity check failed:

```python
ready = {**marker, "phase": "ready", "files": current, "last_result": result}
try:
    _write_marker(root_fd, ready)
    _require(_same_directory(root, root_fd) == root_identity)
    return result
except Exception:
    try:
        if ready is not None and _read_marker(root_fd) == ready:
            _write_marker(root_fd, marker)  # attempt rollback to "inflight"
    except Exception:
        return {"state": "refused_or_unknown"}
    return {"state": "refused_or_unknown"}
```

On a healthy disk, that looks thorough. Under injected storage faults, it manufactures a ghost commit.

## The Three-Step Fault-Injection Trace

Walk through what happens in the kernel when transient I/O errors hit an EBS volume or local filesystem right at the directory sync boundary:

1. **`os.replace()` mutates the live directory entry.** `_write_new()` creates the temporary inode, writes `"phase": "ready"`, and flushes the file data blocks. Then `os.replace()` atomically repoints `_MARKER` to the new inode inside the kernel's VFS dentry and page cache. From this nanosecond forward, any process opening `_MARKER` on that host sees `"phase": "ready"`.
2. **`os.fsync(directory)` raises `OSError` (`EIO`).** Flushing the parent directory's metadata fails, throwing control into `except Exception:`. The caller will *not* receive a success response.
3. **The compensating rollback write fails on the same degraded mount.** Inside the `except` handler, `_read_marker(root_fd)` reads from the live page cache and confirms `"phase": "ready"` is visible. It immediately calls `_write_marker(root_fd, marker)` to restore `"phase": "inflight"`. Because the filesystem is currently faulted, allocating or syncing the rollback `.tmp` file *also* raises `OSError`. The inner `except` swallows the secondary failure and returns `{"state": "refused_or_unknown"}`.

Now compare what the two halves of the system believe:

- **In memory (caller / controller):** The tick returned `"refused_or_unknown"`. According to our own safety contract, an unknown tick must stay frozen in flight until an operator reconciles the remote task and financial hold.
- **On disk (`_MARKER`):** As long as the host stays up (or once background writeback flushes the dirty directory page after transient I/O clears), `_MARKER` permanently contains `"phase": "ready"` with a valid JSON schema, valid `generation`, and matching file hashes.

When the next `mode="reconcile"` invocation starts and checks `marker["phase"] == "ready"` on disk, the ghost marker passes every local invariant and admits reentry, launching a second execution on top of an unreconciled tick.

## Why Single-File State Cannot Self-Heal After `os.replace()`

The bug was not a missing `try/except`. The bug was asking a degraded filesystem to perform a compensating write to undo a `rename(2)` that had already taken effect in the VFS namespace.

Once `os.replace()` succeeds and `os.fsync(dir_fd)` fails, durability is genuinely indeterminate:

- If power is lost before the dirty directory page hits non-volatile media, recovery sees the old `"phase": "inflight"` inode.
- If the host survives (the common case for transient cloud volume I/O errors), the VFS cache already serves the new `"phase": "ready"` inode.

No local reader inspecting `_MARKER` after the fact can tell the difference between `"phase": "ready"` sealed with a clean `fsync` acknowledgement and `"phase": "ready"` stranded when `os.fsync(dir_fd)` threw `EIO`. To distinguish them, the proof of a completed seal has to leave the filesystem boundary and return out-of-band to the caller.

## The Fix: Out-of-Band SHA-256 Receipt Chaining

Across commits `b8e3f93`, `62dad4e`, and `41be185`, we deleted the compensating rollback write and bound every `reconcile` reentry to an out-of-band SHA-256 receipt chain (`previous_ready_sha256`):

```python
# On reconcile reentry (before advancing generation to "inflight"):
marker = _read_marker(root_fd)
_require(
    marker["phase"] == "ready"
    and _known_result(marker["last_result"])
    and marker["scope_sha256"] == scope
    and marker["root_identity"] == _expected_root_identity(selected)
    and hashlib.sha256(_marker_bytes(marker)).hexdigest()
    == selected["previous_ready_sha256"]
)
```

And at the end of `guarded_tick()`, `ready_sha256` is minted and returned *only* after `os.replace()`, `os.fsync(root_fd)`, directory `[st_dev, st_ino]` verification, and full readback all complete without error:

```python
ready = {**marker, "phase": "ready", "files": current, "last_result": result}
_write_marker(root_fd, ready)
_require(_same_directory(root, root_fd) == root_identity)
_require(_read_marker(root_fd) == ready)
return {
    **result,
    "ready_sha256": hashlib.sha256(_marker_bytes(ready)).hexdigest(),
}
```

If `os.fsync(root_fd)` or the post-write readback throws `OSError`, `guarded_tick()` makes zero attempt to rewrite `_MARKER`. It simply returns `{"state": "refused_or_unknown"}` with no `ready_sha256`. Even though disk now holds a ghost `"phase": "ready"` file at generation 1, the external controller only holds the confirmed `ready_sha256` from generation 0 (or `""` for initial mode). Any subsequent `reconcile` call fails the SHA-256 equality check deterministically before opening the operation directory.

Alongside `b8e3f93`, two companion commits closed adjacent filesystem-boundary gaps uncovered in the same review:

- **Pinned root `[st_dev, st_ino]` identity (`41be185`):** `selected` carries `state_root_device` and `state_root_inode` captured when the host root was provisioned, preventing an unmounted or recreated empty directory from masquerading as a fresh root.
- **Pre-read cumulative byte budgets (`62dad4e`):** `_snapshot()` bounds each file read to `min(_MAX_FILE, _MAX_TOTAL - total)` across the 256 MiB / 4,096-file ceiling *before* streaming bytes into `hashlib.sha256()`, so an oversized directory refuses on `fstat().st_size` rather than reading 256 MiB+ first.

## Three Practical Takeaways

1. Never use a compensating `os.replace()` inside `except OSError` to roll back a state transition. If `os.fsync(dir_fd)` just failed, a second temp-file creation and sync on the same mount is likely to fail too, stranding the first `os.replace()` in the VFS cache while your caller sees an error.
2. Separate on-disk state from seal acknowledgement. Mint a content-addressed receipt (`ready_sha256`) only after `os.fsync(dir_fd)` and readback succeed, retain it in the caller, and require `previous_ready_sha256` on reentry so unacknowledged ghost files fail closed.
3. Pin `dir_fd` operations to `[st_dev, st_ino]` (`O_NOFOLLOW`, `st_nlink == 1`, mode `0o600`/`0o700`) so symlink swaps and mount resets cannot bypass file-level locks (the same lease-and-receipt pattern we package in `durable-supervisor`).

---

Monograph and zero-dependency Python packages (`brief-guard`, `hermit-sandbox`, `evidence-gates`, `workbench`, `durable-supervisor`): [*Engineering Long-Horizon AI Agents*](https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents).
