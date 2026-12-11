export interface CaseStudyMetric {
  readonly value: string;
  readonly label: string;
}

export interface CaseStudy {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly domain: string;
  readonly summary: string;
  readonly metrics: readonly CaseStudyMetric[];
  readonly architectureFlow: readonly string[];
  readonly whatBroke: readonly string[];
  readonly outcome: string;
  readonly artifactLinks: readonly { readonly label: string; readonly href: string }[];
}

export interface ProductionKitInfo {
  readonly code: string;
  readonly name: string;
  readonly availability: string;
  readonly tests: string;
  readonly problemSolved: string;
}

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    id: "crucible-dgm",
    title: "Crucible & Darwin Gödel Machine",
    subtitle: "18-Role Autonomous Coding & Evolutionary Evaluation Harness on AWS Fargate",
    domain: "Autonomous Systems · Empirical Evaluation · Budget Ledgers",
    summary:
      "Designed and operated a multi-hour software engineering harness coordinating 18 specialized model roles, isolated AWS Fargate verification cells, SQLite WAL lease fencing, and paired statistical promotion gates across 46+ paid evolutionary campaigns.",
    metrics: [
      { value: "142 runs", label: "Specification-uncertainty trials measuring silent scope invention" },
      { value: "6 arms", label: "Blinded requirements-format study (BDD 9/9 vs. All-5-Combined 5/9)" },
      { value: "711,101", label: "Tree-Sitter AST edges benchmarked against plain grep in paid A/B" },
      { value: "21.7%", label: "Cross-provider prompt-cache token overcount caught & normalized" },
    ],
    architectureFlow: [
      "Committed .agent/brief.toml Scope Gate",
      "SQLite WAL (lease_owner, attempt) Supervisor",
      "BEGIN IMMEDIATE Uncertain-Spend Reservation",
      "Isolated Fargate / Podman Verification Cell",
      "Paired McNemar + Multiset Lint Evidence Ledger",
    ],
    whatBroke: [
      "Upgrading a bare implementer to a stronger reasoning model dropped stakeholder decision fidelity from 45% to 35% without an explicit authority gate, while prepending heavy pre-digested specs lost 0-for-20 (p = 0.0156).",
      "Ten upstream discovery/skeptic roles talked themselves out of fixing add(2, 2) == 0 because speculative caveats mutated into counterevidence across handoffs.",
      "Requiring planners to dispose of every static call-graph edge burned $3.98 of a $4.00 cap reviewing 564 helper edges before writing a single line of code.",
    ],
    outcome:
      "Replaced prose prompt rules and mandatory pre-task critic loops (-364 lines) with deterministic diff boundaries, content-addressed check ledgers, and exact paired sign/McNemar promotion gates.",
    artifactLinks: [
      { label: "brief-guard (MIT Open Source)", href: "https://github.com/toddAston/brief-guard" },
      { label: "Essay: Seven Bugs After Hour Four", href: "/posts/seven-bugs-after-hour-four/" },
      { label: "Essay: 5 Requirements Formats Benchmark", href: "/posts/paralysis-by-specification/" },
    ],
  },
  {
    id: "hermit-sandbox",
    title: "Hermit Zero-Trust Execution Sandbox",
    subtitle: "Rootless Container Containment, Zero-History Holdout Isolation & Package Admission",
    domain: "Container Security · Supply-Chain Firewalls · Secret Redaction",
    summary:
      "Built a rootless Podman/Docker execution substrate for running untrusted coding agents against repositories with hidden evaluation tests, strict credential-mount refusals, in-memory symlink validation, and an authenticating PyPI/npm admission proxy.",
    metrics: [
      { value: "0 git blobs", label: "Holdout answer-key exposure via throwaway GIT_INDEX_FILE trees" },
      { value: "40 hops", label: "In-memory Git mode 120000 & tarball symlink chain validation" },
      { value: "4 bypasses", label: "pip/npm package firewall evasions closed in adversarial review" },
      { value: "UID 999", label: "Dedicated keyless Linux user running negative mount-escape probes" },
    ],
    architectureFlow: [
      "In-Memory Git 120000 Symlink Validator",
      "GIT_INDEX_FILE Single-Commit Materializer",
      "Rootless Podman --network none (--userns=keep-id:uid=1000)",
      "Out-of-Band Sealed Verdict Receipt",
      "Two-Predicate High-Entropy Boundary Redactor",
    ],
    whatBroke: [
      "Deleting hidden holdout tests inside a linked git worktree still leaked full test assertions via ordinary git diff and shared .git/objects.",
      "Early keyword-proximity log redaction mangled source lines like token = tokens[i], sending coding agents into phantom edit spirals.",
      "Making missing CVSS v3 scores fail-closed in the package admission proxy immediately blocked urllib3 until numeric v3/v4 vector parsing and artifact-download pinning were separated.",
    ],
    outcome:
      "Achieved zero-leak holdout evaluation, keyless negative security testing, and non-corrupting secret scrubbing applied strictly after exact-byte artifact hashing.",
    artifactLinks: [
      { label: "Volume 001 & hermit-sandbox Kit", href: "/books/" },
      { label: "Essay: Seven Bugs After Hour Four", href: "/posts/seven-bugs-after-hour-four/" },
    ],
  },
  {
    id: "pg17-posix-outbox",
    title: "PostgreSQL 17 Financial Outbox & Crash-Safe Reconciler",
    subtitle: "Least-Privilege Catalog Audits, Fault-Injected POSIX fsync Receipts & Offline ECS Forensics",
    domain: "PostgreSQL Internals · Distributed State · Cloud Recovery",
    summary:
      "Engineered schema cutovers, zero-Stripe worker isolation, rolling tariff retention, and crash-safe local/cloud reconciliation for financial outbox processing on PostgreSQL 17 and AWS ECS Fargate.",
    metrics: [
      { value: "99 sec", label: "Time from 288 lines of green mocked SQL tests to live PG17 WHERE crash" },
      { value: "9.37 days", label: "Financial outbox backlog drained cleanly to PendingCount: 0 in two passes" },
      { value: "33 layers", label: "Digest-verified OCI container layers audited offline for MISSING ECS task" },
      { value: "30 / 30", label: "Concurrent worktree Postgres test suites green after eliminating DDL deadlocks" },
    ],
    architectureFlow: [
      "Sequential CASE WHEN Catalog Privilege Audit",
      "Zero-Stripe Compute Worker Admission Split",
      "Out-of-Band SHA-256 Receipt Chain (previous_ready_sha256)",
      "Ephemeral Unix-Socket PG17 Planner Integration Gate",
    ],
    whatBroke: [
      "PostgreSQL WHERE c.relkind = 'S' AND has_sequence_privilege(...) reordered predicates and crashed on regular tables—invisible to 288 lines of mocked Python cursor tests.",
      "Fault-injecting os.replace() followed by a failed directory fsync and failed compensating rollback left a ghost \"phase\": \"ready\" file on disk while returning error to the caller, causing double reconciliation.",
      "botocore's InstanceMetadataFetcher(env={}) still routed IMDSv2 credentials (169.254.169.254) through mixed-case Http_Proxy until explicit URLLib3Session(proxies={}) injection was added.",
    ],
    outcome:
      "Eliminated compensating state-file writes in favor of hash-chained receipts, separated financial settlement keys from compute workers, and replaced mocked SQL checks with real PG17 planner gates.",
    artifactLinks: [
      { label: "Volume 001 & Companion Packages", href: "/books/" },
    ],
  },
] as const;

export const PRODUCTION_KITS: readonly ProductionKitInfo[] = [
  {
    code: "01-brief-guard",
    name: "brief-guard",
    availability: "MIT Open Source (GitHub) + Practitioner / Team",
    tests: "12 unit tests",
    problemSolved:
      "Deterministic .agent/brief.toml authority gate: fail-closed TOML validation, 40-hop symlink escape checks, structural pyproject/package.json/Cargo/go.mod dependency diffs, and multiset skip/# noqa weakening detection.",
  },
  {
    code: "02-hermit-sandbox",
    name: "hermit-sandbox",
    availability: "Practitioner / Team Editions",
    tests: "7 unit tests",
    problemSolved:
      "Rootless Podman/Docker --network none runner with 14-rule credential mount blocker, throwaway GIT_INDEX_FILE zero-history holdout isolator, and two-predicate high-entropy secret redactor.",
  },
  {
    code: "03-evidence-gates",
    name: "evidence-gates",
    availability: "Practitioner / Team Editions",
    tests: "6 unit tests",
    problemSolved:
      "Pytest exit-code-5 (0 tests) fail-closed guard, (file, rule) multiset lint differential gate for dirty legacy baselines, digest-bound review finding ledger, and exact paired McNemar + bootstrap CI evaluator.",
  },
  {
    code: "04-workbench",
    name: "workbench",
    availability: "Reader + Practitioner / Team Editions",
    tests: "69 unit tests",
    problemSolved:
      "Git-native Markdown task control plane (TASK-*.md state machine + validate.py) stripped of unbounded pre-task LLM review bureaucracy.",
  },
  {
    code: "05-durable-supervisor",
    name: "durable-supervisor",
    availability: "Practitioner / Team Editions",
    tests: "6 unit tests + EARS/arc42 specs",
    problemSolved:
      "SQLite WAL compare-and-swap (lease_owner, attempt) worker supervisor, (pid, start_time) reuse-safe liveness, and BEGIN IMMEDIATE pre-call USD/token reservation ledger with verification_reserve_tokens.",
  },
] as const;
