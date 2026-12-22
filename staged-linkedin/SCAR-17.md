Everyone is taught the four-step POSIX atomic file-write recipe: write a temp file in the target directory, `os.fsync(fd)`, `os.replace()`, and `os.fsync(dir_fd)`.

Under fault-injection testing on our canary worker supervisor, that exact sequence split-brained in three syscalls—returning `"refused_or_unknown"` to the caller while permanently leaving `"phase": "ready"` on disk, allowing `reconcile` to execute a side-effectful step twice.

Here was the culprit in our post-tick seal block:

```python
ready = {**marker, "phase": "ready", "files": current, "last_result": result}
try:
    _write_marker(root_fd, ready)  # write tmp -> fsync(tmp) -> os.replace -> fsync(dir_fd)
    return result
except Exception:
    try:
        if _read_marker(root_fd) == ready:
            _write_marker(root_fd, marker)  # try to restore "inflight"
    except Exception:
        return {"state": "refused_or_unknown"}
    return {"state": "refused_or_unknown"}
```

Trace what happens when transient volume I/O fails right after `os.replace()`:

1. `os.replace()` repoints the directory entry to the new `"phase": "ready"` inode in the kernel VFS cache.
2. `os.fsync(dir_fd)` raises `OSError` (`EIO`).
3. Inside `except`, the compensating write tries to create and sync a rollback `.tmp` file on the same degraded filesystem, hits `OSError` again, and returns `"refused_or_unknown"`.

Now the controller thinks the tick failed unknown, while the file on disk says `"phase": "ready"`.

Commits `b8e3f93` and `41be185` deleted compensating rollback writes entirely. Instead, `guarded_tick()` returns `ready_sha256` to the external controller *only* after `os.replace()`, `os.fsync(root_fd)`, `[st_dev, st_ino]` verification, and readback succeed—and every `reconcile` call must pass `previous_ready_sha256` matching the on-disk marker. An unacknowledged ghost `"ready"` file has no receipt in the controller and fails closed immediately.

Never use a second `os.replace()` on a faulted mount to undo the first.

Monograph & `durable-supervisor` Python kit: https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents
