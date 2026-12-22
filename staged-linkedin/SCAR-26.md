Running negative SSH credential mount-refusal tests under a dedicated keyless Linux user (`hermit-oracle`, UID 999) broke 100% of our rootless Podman sandboxes with `Permission denied` on `/work` before a single security probe executed.

Minutes earlier, every test had passed on the exact same Linux host under our normal developer account.

Why did we introduce UID 999 in the first place? Our container containment suite passes real credential locations (`$HOME/.ssh`, `$HOME/.config/hermit`) as candidate `--state` mounts to verify that the CLI refuses them. If an automated refactoring run ever broke that refusal guard while running under a developer account, a dry-run test would actually bind-mount live SSH keys into the cell. Running under `hermit-oracle` (zero keys, isolated Podman store, `rsync --no-links` scratch copy) makes a broken guard harmless by construction.

That keyless user immediately exposed a hidden UID 1000 assumption in our Podman launcher:

- Our `Containerfile` (`node:22-bookworm-slim`) ran as `USER node` (UID 1000, GID 1000).
- Our launcher invoked `podman run --userns=keep-id -v "$dir:/work:Z"`.
- Bare `--userns=keep-id` maps host UID N directly to container UID N. It only worked on developer laptops because the first human Linux user happened to be UID 1000! Under `hermit-oracle` (UID 999), `999 != 1000` broke every container startup.

The fix (`commit 017146c9`) pins explicit target IDs on `keep-id`:

`podman run --userns=keep-id:uid=1000,gid=1000 --read-only --cap-drop=ALL -v "$dir:/work:Z"`

Now UID 999 in the keyless oracle runner, UID 1001 in CI, and UID 1000 locally all map deterministically onto `node` inside the container.

Three takeaways:
1. Run negative credential-mount probes under a dedicated keyless system UID so a broken guard mounts nothing worth stealing.
2. Never pair bare `--userns=keep-id` with a fixed non-root container `USER`; always pin `:uid=<id>,gid=<id>`.
3. Add one non-1000 UID smoke run in CI to catch developer-laptop UID coincidences early.
