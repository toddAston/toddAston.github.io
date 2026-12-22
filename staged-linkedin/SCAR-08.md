Two access-control traps surfaced back-to-back while hardening `ServiceBerry`, our Dolt-backed specification ledger for coding agents (`760010a5`, `c30dc6d6`).

**1. Permission theater on a local agent bus (`760010a5`)**
Originally, promoting a baseline required `--reviewer` approval records matching the target digest. On a single-host CLI bus where helper scripts and agents share the same OS user, `--reviewer alice` is an unauthenticated string, not a cryptographic principal. Requiring it didn't add security; it incentivized wrapper scripts to rubber-stamp fake approvals that polluted audit history.

We deleted the 58-line approval gate, made named reviews optional provenance (`approval=proposed` when absent), and gated transitions purely on hash-bound `unverified_obligation` test receipts (with latest-result precedence so an old pass never hides a newer failure, verified across 4,488 obligation-bound test combinations).

**2. Why Dolt SQL rejects `CREATE DATABASE IF NOT EXISTS` on an existing DB (`c30dc6d6`)**
When we scoped our SQL writer down from `root` to database-only grants (`serviceberry_app.*`), startup immediately failed on `CREATE DATABASE IF NOT EXISTS`, even though the database already existed!

MySQL and Dolt SQL check global `CREATE` privilege (`*.*`) *before* checking catalog existence. Probing `USE` first and matching exact integer MySQL errno 1049 (`Unknown database`) fixed least-privilege startup cleanly:

```python
try:
    cur.execute(f"USE `{self.config.database}`")
except pymysql.OperationalError as exc:
    if not exc.args or type(exc.args[0]) is not int or exc.args[0] != 1049:
        raise
    cur.execute(f"CREATE DATABASE IF NOT EXISTS `{self.config.database}`")
cur.execute(f"USE `{self.config.database}/main`")
```

Note checking base ``USE `<db>` `` separately from Dolt's branch-qualified ``USE `<db>/main` `` so a missing branch is never misdiagnosed as an absent database.

Drop unauthenticated approval strings in favor of hash-bound evidence, and probe `USE` before `CREATE DATABASE IF NOT EXISTS` on scoped SQL users.
