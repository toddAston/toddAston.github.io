---
title: "The Keyless UID 999 Oracle User and Podman's Hidden --userns=keep-id Trap"
slug: "keyless-uid-999-and-podman-userns-keep-id-trap"
scarId: "SCAR-26"
pubDate: "2027-01-12"
kind: "field-note"
pillar: "Cloud, Billing & AppSec"
summary: "Running negative SSH credential mount-refusal tests under a dedicated keyless Linux user (UID 999) broke 100% of rootless Podman containers with Permission denied on /work, exposing a hidden UID 1000 assumption in bare --userns=keep-id."
headlineMetric: "100% of rootless Podman sandboxes failed with Permission denied on /work under keyless UID 999 until keep-id pinned uid=1000,gid=1000"
provenance: "hermit sandbox commit 017146c9 and oracle-deeplane.sh containment runner"
featured: false
---

When we moved our container containment suite under a dedicated keyless Linux user (`hermit-oracle`, UID 999) so a broken mount guard could never bind-mount real developer SSH keys, 100% of our rootless Podman sandboxes died immediately with `Permission denied` on `/work` before a single security probe executed.

Every test had passed moments earlier on the same Linux host under our normal operator account. Nothing in the image, seccomp profile, or mount flags had changed.

## Why Negative Mount Probes Need a Keyless Linux User

Our sandbox runner (`hermit`) isolates coding agents inside `--network none`, read-only rootless Podman cells with dropped capabilities and a single `/work` bind mount. Its escape suite runs negative mount-refusal probes passing real credential paths (`$HOME/.ssh`, `$HOME/.config/hermit`) as `--state` candidates to assert the CLI rejects them.

Negative credential tests carry a trap: if a refactoring run breaks the refusal guard while running as a developer user, the test bind-mounts live SSH keys into the container. To make a broken guard harmless, `oracle-deeplane.sh` runs the suite under `hermit-oracle`:

```bash
ORACLE_HOME=/home/hermit-oracle
STAMP="deeplane-$$-$(date +%s)"
sudo -n -u hermit-oracle env \
    HOME="$ORACLE_HOME" \
    XDG_RUNTIME_DIR=/run/user/999 \
    SRC="$SRC" STAMP="$STAMP" \
    bash -s <<'ORACLE'
set -uo pipefail
work="$HOME/$STAMP"
mkdir -p "$work" "$HOME/jail/sandboxes" "$HOME/jail/tmp"
trap 'rm -rf "$work"' EXIT
rsync -a --no-links --exclude='.git' "$SRC"/ "$work"/ || exit 2
cd "$work"
HERMIT_SANDBOXES="$HOME/jail/sandboxes" TMPDIR="$HOME/jail/tmp" timeout 1100 make test
ORACLE
```

`hermit-oracle` owns zero keys and uses an isolated Podman store, while `rsync --no-links` strips external symlinks. A broken guard mounts an empty home directory.

## The Hidden UID 1000 Coincidence in Bare `--userns=keep-id`

Inside the sandbox `Containerfile` (built on `node:22-bookworm-slim`), the worker runtime ran as the base image's non-root `node` account at UID 1000 and GID 1000:

```dockerfile
USER node
WORKDIR /work
```

Meanwhile, `bin/hermit` launched rootless Podman with bare `--userns=keep-id`:

```bash
# Buggy launcher flags: host UID N maps 1-to-1 to container UID N
podman run --rm --hostname hermit --userns=keep-id \
  --read-only --tmpfs /tmp --cap-drop=ALL --security-opt no-new-privileges \
  -v "$dir:/work:Z" -w /work hermit-agent:latest
```

Bare `--userns=keep-id` instructs rootless Podman to map the invoking host user's numeric UID directly to the *same numeric UID* inside the container namespace. On a single-user Linux workstation or standard Ubuntu cloud VM, the first human account is almost always UID 1000. Host UID 1000 mapped to container UID 1000, matching `USER node` purely by coincidence.

When `hermit-oracle` (system/service UID 999) ran the exact same script, bare `--userns=keep-id` mapped the invoking user to container UID 999 while the image's prebuilt home paths, caches, and runtime config remained owned by UID 1000. Every probe failed on startup with `Permission denied`, causing Stage A of the containment suite to abort as inconclusive.

## The Fix

Rootless Podman's `keep-id` mode accepts explicit target `uid` and `gid` parameters that map *any* invoking host UID onto the exact container-side worker identity (`commit 017146c9`):

```bash
# Fixed launcher flags: map any invoking host UID onto container UID/GID 1000
podman run --rm --hostname hermit --userns=keep-id:uid=1000,gid=1000 \
  --read-only --tmpfs /tmp --cap-drop=ALL --security-opt no-new-privileges \
  -v "$dir:/work:Z" -w /work hermit-agent:latest
```

With `:uid=1000,gid=1000` pinned, UID 999 in the keyless oracle runner, UID 1001 on a shared CI host, and UID 1000 on a developer laptop all map identically to `node` (UID 1000) inside the cell while files written to `/work` still land owned by the invoking host user outside the container.

## Practical Takeaways

1. **Run negative credential-mount tests under a keyless system UID.** Never rely on the guard under test to protect live `$HOME/.ssh` or cloud credential directories during automated test runs; copy the candidate tree with `rsync --no-links` into a keyless user's scratch space first.
2. **Never ship bare `--userns=keep-id` against an image with a fixed non-root `USER`.** Always pin `--userns=keep-id:uid=<container_uid>,gid=<container_gid>` so container permissions do not silently depend on the developer's host UID happening to be 1000.
3. **Test rootless container launchers from a non-1000 host UID in CI.** A single smoke run under UID 999 or UID 1001 immediately catches hardcoded UID 1000 ownership assumptions that every default developer laptop hides.
