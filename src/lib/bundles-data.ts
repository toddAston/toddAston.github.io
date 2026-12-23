// Auto-generated from verified allowlisted public fields of MASTER_MANIFEST.json & PUBLISHING_PLAYBOOK.md.
// Contains zero paid fulfillment archive references, zero private evaluator keys, and zero local OS paths.

export type BundleKind = "bundle" | "collection";

export type PlaybookStageId =
  | "opening-offers"
  | "operations"
  | "finance-cloud"
  | "client-work"
  | "engineering"
  | "evidence-creative";

export interface PlaybookStage {
  readonly id: PlaybookStageId;
  readonly label: string;
  readonly buyerQuestion: string;
  readonly evidenceToVerify: string;
  readonly skuIds: readonly string[];
}

export interface BundleDeliverable {
  readonly file: string;
  readonly description: string;
}

export interface BundleModule {
  readonly name: string;
  readonly description: string;
}

export interface BundleSpecialNotice {
  readonly kind: "overlap" | "open-license" | "teaching-boundary";
  readonly badge: string;
  readonly text: string;
}

export interface FreeSampleArchive {
  readonly name: string;
  readonly checkedResult: string;
  readonly intake: number;
  readonly accepted: number;
  readonly held: number;
  readonly files: readonly string[];
  readonly filename: string;
  readonly publicPath: string;
  readonly bytes: number;
  readonly archiveMembers: number;
  readonly sha256: string;
}

export interface PublicBundleSku {
  readonly id: string;
  readonly kind: BundleKind;
  readonly version: string;
  readonly title: string;
  readonly slug: string;
  readonly stageId: PlaybookStageId;
  readonly stageLabel: string;
  readonly pricesUsd: {
    readonly internal: number;
    readonly agency: number;
  };
  readonly members: readonly string[];
  readonly includedInSuites: readonly string[];
  readonly individualTotalsUsd: {
    readonly internal: number;
    readonly agency: number;
  } | null;
  readonly differenceVsIndividualUsd: {
    readonly internal: number;
    readonly agency: number;
  } | null;
  readonly pitch: string;
  readonly cardHighlightsLabel: string;
  readonly cardHighlights: readonly string[];
  readonly cardSampleTeaser: string;
  readonly description: string;
  readonly buyer: string;
  readonly reviewOwner: string;
  readonly limits: readonly string[];
  readonly deliverables: readonly BundleDeliverable[];
  readonly modules: readonly BundleModule[];
  readonly counts: {
    readonly skills: number;
    readonly tools: number;
    readonly evals: number;
    readonly scenarios: number;
    readonly assertions: number;
  };
  readonly specialNotices: readonly BundleSpecialNotice[];
  readonly freeSample: FreeSampleArchive;
}

export interface HostCompatibilityRow {
  readonly host: string;
  readonly mode: string;
  readonly evidence: string;
  readonly modelInferenceTested: boolean;
}

export interface SuiteComparisonRow {
  readonly id: string;
  readonly title: string;
  readonly membersLabel: string;
  readonly internalUsd: number;
  readonly agencyUsd: number;
  readonly individualTotalsLabel: string;
  readonly differenceLabel: string;
  readonly notes: string;
}

export interface LicenseGrantRow {
  readonly use: string;
  readonly internal: string;
  readonly agency: string;
}

export interface ExerciseField {
  readonly label: string;
  readonly value: string;
}

export interface ExerciseRecord {
  readonly recordId: string;
  readonly heading: string;
  readonly citation: string;
  readonly fields: readonly ExerciseField[];
  readonly expectedDisposition: "HOLD" | "ACCEPTED";
  readonly reasonCode: string;
  readonly verdictHeadline: string;
  readonly explanation: string;
  readonly clearingEvidence: string;
}

export interface LiveHoldExercise {
  readonly id: string;
  readonly skuId: string;
  readonly stageLabel: string;
  readonly title: string;
  readonly promptQuestion: string;
  readonly runSummary: string;
  readonly reviewOwner: string;
  readonly sample: FreeSampleArchive;
  readonly relatedSamples: readonly FreeSampleArchive[];
  readonly records: readonly ExerciseRecord[];
}

export interface BundleFaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export const CATALOG_META = {
  name: "Agent Knowledge Bundles",
  edition: "1.0.0",
  releaseDate: "2026-12-13",
  currency: "USD",
  bundleCount: 24,
  collectionCount: 5,
  totalSkus: 29,
  totalFreeSampleBytes: 584985,
  ccBySaUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
} as const;

export const PLAYBOOK_STAGES: readonly PlaybookStage[] = [
  {
    "id": "operations",
    "label": "Commerce & wholesale",
    "buyerQuestion": "Supplier catalog imports, 3-way PO & invoice matching, multi-site inventory, warehouse shipping, and marketplace payouts.",
    "evidenceToVerify": "1 multi-pack suite + 5 individual workflow packs.",
    "skuIds": [
      "C01",
      "B01",
      "B02",
      "B03",
      "B04",
      "B05"
    ]
  },
  {
    "id": "finance-cloud",
    "label": "Finance, close & cloud cost",
    "buyerQuestion": "Accounts payable & month-end close, AWS/cloud & AI spend attribution, and SaaS cash-runway stress testing.",
    "evidenceToVerify": "1 multi-pack suite + 3 individual packs (suite also includes Marketplace Payouts above).",
    "skuIds": [
      "C02",
      "B06",
      "B07",
      "B08"
    ]
  },
  {
    "id": "client-work",
    "label": "Agencies, proposals & client work",
    "buyerQuestion": "Launch email checks, website migration redirects, RFP & bid compliance, client workbooks, support QA, and construction handovers.",
    "evidenceToVerify": "1 multi-pack suite + 6 individual workflow packs.",
    "skuIds": [
      "C03",
      "B09",
      "B10",
      "B11",
      "B12",
      "B13",
      "B14"
    ]
  },
  {
    "id": "engineering",
    "label": "Software & AI engineering",
    "buyerQuestion": "Multi-repo migrations, bug-fix regression gates, calibrated PR review, local RAG evaluations, database cutovers, and agent memory.",
    "evidenceToVerify": "1 multi-pack suite + 6 individual workflow packs.",
    "skuIds": [
      "C04",
      "B15",
      "B16",
      "B17",
      "B18",
      "B19",
      "B20"
    ]
  },
  {
    "id": "evidence-creative",
    "label": "Research, video & teaching",
    "buyerQuestion": "Data-journalism claim verification, short-form video edit QA, animation pose readability, and instructor grading rubrics.",
    "evidenceToVerify": "1 multi-pack suite + 4 individual workflow packs.",
    "skuIds": [
      "C05",
      "B21",
      "B22",
      "B23",
      "B24"
    ]
  }
];

export const HOST_COMPATIBILITY: readonly HostCompatibilityRow[] = [
  {
    "host": "Claude Code",
    "mode": "Plugin & folder layout verified",
    "evidence": "Ready-to-load manifest and workflow modules",
    "modelInferenceTested": false
  },
  {
    "host": "Claude Projects",
    "mode": "Portable Markdown guide",
    "evidence": "Single-file manual and project instructions",
    "modelInferenceTested": false
  },
  {
    "host": "OpenAI Codex",
    "mode": "Local skill package verified",
    "evidence": "Ready-to-copy local skill files and scripts",
    "modelInferenceTested": false
  },
  {
    "host": "Google Antigravity",
    "mode": "Plugin & workspace skill layout",
    "evidence": "Plugin manifest, skill folders, and workspace guide",
    "modelInferenceTested": false
  },
  {
    "host": "Cursor",
    "mode": "Workspace rules & module layout",
    "evidence": "Project instructions and tool entrypoints",
    "modelInferenceTested": false
  },
  {
    "host": "Windsurf",
    "mode": "Portable Markdown instructions",
    "evidence": "Plain Markdown runbooks and local script handoff",
    "modelInferenceTested": false
  },
  {
    "host": "Roo Code",
    "mode": "Skill folder & frontmatter layout",
    "evidence": "Structured skill directories and portable guide",
    "modelInferenceTested": false
  },
  {
    "host": "Cline",
    "mode": "Skill folder & frontmatter layout",
    "evidence": "Structured skill directories and portable guide",
    "modelInferenceTested": false
  },
  {
    "host": "Standalone Python / Custom AI Setup",
    "mode": "Offline Python 3.10+ scripts",
    "evidence": "Self-contained operating manual and command-line checks",
    "modelInferenceTested": false
  }
];

export const SUITE_COMPARISON_ROWS: readonly SuiteComparisonRow[] = [
  {
    "id": "C01",
    "title": "Commerce & Wholesale Operations Suite",
    "membersLabel": "Wholesale Catalog Conversion & Store Import Kit; Order, Packing List & Three-Way Invoice Match Kit; Multi-Location Inventory, Replenishment & Margin Planner; Warehouse Fulfillment, Slotting & Carrier Logistics Kit; E-Commerce & Marketplace Payout Reconciliation Kit",
    "internalUsd": 199,
    "agencyUsd": 399,
    "individualTotalsLabel": "$315 / $795",
    "differenceLabel": "Save $116 / $396",
    "notes": "Includes the E-Commerce & Marketplace Payout Reconciliation Kit, which is also part of the Finance, Bookkeeping & Cloud Cost Suite."
  },
  {
    "id": "C02",
    "title": "Finance, Bookkeeping & Cloud Cost Suite",
    "membersLabel": "E-Commerce & Marketplace Payout Reconciliation Kit; Accounts Payable, Vendor Statement & Month-End Close Desk; Cloud & AI Cost Attribution Analyst; Subscription Revenue, Cash Runway & Stress-Testing Kit",
    "internalUsd": 179,
    "agencyUsd": 349,
    "individualTotalsLabel": "$266 / $666",
    "differenceLabel": "Save $87 / $317",
    "notes": "Includes the E-Commerce & Marketplace Payout Reconciliation Kit, which is also part of the Commerce & Wholesale Operations Suite."
  },
  {
    "id": "C03",
    "title": "Client Proposal, Consulting & Growth Suite",
    "membersLabel": "Launch Email, Claim Verification & Deliverability Gate; Website Migration, Redirect & Search Visibility Auditor; Proposal Operations, Bid Amendment & Scope Compliance Desk; Client Workbooks, Workshop Kits & Consulting Deliverables; Customer Support Escalation, Policy & Quality Coaching Kit; Construction Handover, Property Operations & Trade Closeout Kit",
    "internalUsd": 199,
    "agencyUsd": 399,
    "individualTotalsLabel": "$344 / $854",
    "differenceLabel": "Save $145 / $455",
    "notes": "Keeps facilitator answer keys separate from client workshop handouts."
  },
  {
    "id": "C04",
    "title": "Software Engineering & AI Operations Suite",
    "membersLabel": "Framework, Interface & Multi-Repository Migration Kit; Verified Bug Repair, Refactoring Safety & Regression Gate; Code Review, Reviewer Calibration & Spec Compliance Auditor; Document Search, Data Extraction & AI Evaluation Lab; Database Cutover, Reliability & Incident Recovery Runbook Pack; Multi-Agent Orchestration, Session Memory & Algorithm Kit",
    "internalUsd": 199,
    "agencyUsd": 399,
    "individualTotalsLabel": "$314 / $774",
    "differenceLabel": "Save $115 / $375",
    "notes": "Includes an open-licensed computer science reference folder (Creative Commons ShareAlike 4.0) inside the Multi-Agent Orchestration kit."
  },
  {
    "id": "C05",
    "title": "Video Storytelling & Motion Direction Suite",
    "membersLabel": "Reproducible Data Journalism, Benchmarking & Claim Auditor; Short-Form Video Storytelling, Edit Revision & Media Quality Studio; Biomechanics, Pose Readability & Animation Direction Pack; Adaptive Motion Tutor, Critique & Skill Assessment System",
    "internalUsd": 169,
    "agencyUsd": 329,
    "individualTotalsLabel": "$256 / $636",
    "differenceLabel": "Save $87 / $307",
    "notes": "Keeps student grading rubrics in a separate instructor-only folder."
  }
];

export const LICENSE_GRANT_ROWS: readonly LicenseGrantRow[] = [
  {
    "use": "1 person running the AI guides & Python scripts inside your company",
    "internal": "Included",
    "agency": "Included"
  },
  {
    "use": "Share the generated spreadsheets & checked reports with teammates",
    "internal": "Included",
    "agency": "Included"
  },
  {
    "use": "Run checks on client project files with your staff or contractors",
    "internal": "Not included (choose Client & Agency)",
    "agency": "Included"
  },
  {
    "use": "Deliver finished spreadsheets, audits & reports to paying clients",
    "internal": "Not included",
    "agency": "Included"
  },
  {
    "use": "Hand clients the raw pack ZIP, resell templates, or republish source prompts",
    "internal": "Not permitted",
    "agency": "Not permitted"
  },
  {
    "use": "Open-licensed study reference folders (CC BY-SA 4.0 where included)",
    "internal": "Open license terms apply",
    "agency": "Open license terms apply"
  }
];

export const LIVE_EXERCISES: readonly LiveHoldExercise[] = [
  {
    "id": "ex-b01",
    "skuId": "B01",
    "stageLabel": "Interactive Example 1 · Wholesale Catalog Import",
    "title": "Twelve pieces in a carton, one wrong store price",
    "promptQuestion": "A supplier quotes $48.00 per 12-piece carton. Your online store sells items individually (1 piece at a time) and divides carton prices by unit count. Click HOLD or ACCEPT on each product below to see how the check responds.",
    "runSummary": "Sample check: 2 products · 1 cleared · 1 held for review",
    "reviewOwner": "Final sign-off: Merchandising or store catalog owner.",
    "sample": {
      "name": "Twelve pieces, one wrong price",
      "checkedResult": "1 of 2 records held",
      "intake": 2,
      "accepted": 1,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/pack_ledger.csv",
        "preview/supplier_questions.md"
      ],
      "filename": "B01-wholesale-catalog-import-architect-FREE-SAMPLE.zip",
      "publicPath": "/samples/B01-wholesale-catalog-import-architect-FREE-SAMPLE.zip",
      "bytes": 8680,
      "archiveMembers": 6,
      "sha256": "3a855db6657bda2fc732dd09c24e44d4cfeb7a1c49c483dcc6651e60761c1963"
    },
    "relatedSamples": [],
    "records": [
      {
        "recordId": "Item 1",
        "heading": "Cabinet Knob, Salt Finish (Catalog #00419)",
        "citation": "Supplier price sheet row 2 vs. proposed store import row 2",
        "fields": [
          {
            "label": "Supplier quote",
            "value": "$48.00 per 12-piece carton"
          },
          {
            "label": "Online store unit",
            "value": "Sold individually (1 piece)"
          },
          {
            "label": "Proposed store price",
            "value": "$48.00 per piece"
          }
        ],
        "expectedDisposition": "HOLD",
        "reasonCode": "Carton price applied to single item",
        "verdictHeadline": "HELD · Full 12-piece carton price was entered for 1 piece",
        "explanation": "A $48.00 carton of 12 pieces works out to $4.00 per piece. This row accidentally carries the full $48.00 carton cost onto a single cabinet knob.",
        "clearingEvidence": "Held out of draft_import.csv while preserving the leading zero in catalog number 00419. Ask the merchant to confirm $4.00 per piece (or approve a custom retail price) before importing."
      },
      {
        "recordId": "Item 2",
        "heading": "Cabinet Knob, Clay Finish (Catalog #00420)",
        "citation": "Supplier price sheet row 3 vs. proposed store import row 3",
        "fields": [
          {
            "label": "Supplier quote",
            "value": "$48.00 per 12-piece carton"
          },
          {
            "label": "Online store unit",
            "value": "Sold individually (1 piece)"
          },
          {
            "label": "Proposed store price",
            "value": "$4.00 per piece"
          }
        ],
        "expectedDisposition": "ACCEPTED",
        "reasonCode": "Exact per-piece conversion",
        "verdictHeadline": "ACCEPTED · Correct $4.00 unit price with leading zero preserved",
        "explanation": "$48.00 divided across 12 pieces equals $4.00 per piece, matching the approved store mapping while keeping catalog number 00420 intact.",
        "clearingEvidence": "Added to draft_import.csv and ready for final staging comparison before store upload."
      }
    ]
  },
  {
    "id": "ex-b09",
    "skuId": "B09",
    "stageLabel": "Interactive Example 2 · Launch Email & Claim Review",
    "title": "Customer quote borrowed from a different service",
    "promptQuestion": "You are reviewing a winter launch email for Rainfold's full-service jacket repair desk. Every factual claim or customer quote must match the service it was approved for. Predict which lines clear and which should be held.",
    "runSummary": "Sample check: 57 campaign items · 56 cleared · 1 held for review",
    "reviewOwner": "Final sign-off: Marketing or campaign release lead.",
    "sample": {
      "name": "Licensed quote from a different service",
      "checkedResult": "1 of 57 records held",
      "intake": 57,
      "accepted": 56,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/email_03.md",
        "preview/holds.csv",
        "preview/stripped_claims.csv"
      ],
      "filename": "B09-agency-launch-email-deliverability-gate-FREE-SAMPLE.zip",
      "publicPath": "/samples/B09-agency-launch-email-deliverability-gate-FREE-SAMPLE.zip",
      "bytes": 66599,
      "archiveMembers": 6,
      "sha256": "d03d8d0ece065784b2e0485811224e3e6fee67c2a4aab9057f054d8dcf966260"
    },
    "relatedSamples": [],
    "records": [
      {
        "recordId": "Line 1",
        "heading": "Email opening question",
        "citation": "Draft email paragraph 1 · Approved for Winter Jacket Repair",
        "fields": [
          {
            "label": "Draft copy",
            "value": "\"Is the rip along the seam, or in the fabric beside it?\""
          },
          {
            "label": "Approved for",
            "value": "Full-Service Winter Jacket Repair Desk"
          },
          {
            "label": "Approval window",
            "value": "Active through January 1, 2027"
          }
        ],
        "expectedDisposition": "ACCEPTED",
        "reasonCode": "Approved for this service",
        "verdictHeadline": "ACCEPTED · Matches approved service, market, and campaign dates",
        "explanation": "This opening line is approved for the current winter jacket repair campaign within the active launch window.",
        "clearingEvidence": "Kept in email_03.md with its source citation attached for final pre-send review."
      },
      {
        "recordId": "Line 2",
        "heading": "Walk-in inspection & estimate policy",
        "citation": "Draft email paragraph 2 · Verified shop policy",
        "fields": [
          {
            "label": "Draft copy",
            "value": "\"Bring the jacket to Rainfold so we can look together. We give you an estimate after we inspect it.\""
          },
          {
            "label": "Approved for",
            "value": "Full-Service Winter Jacket Repair Desk"
          },
          {
            "label": "Proof on file",
            "value": "Matches published shop intake rules"
          }
        ],
        "expectedDisposition": "ACCEPTED",
        "reasonCode": "Verified shop policy",
        "verdictHeadline": "ACCEPTED · Factual estimate policy matches current shop rules",
        "explanation": "The walk-in estimate promise matches the verified shop intake policy for full-service jacket repairs.",
        "clearingEvidence": "Kept in email_03.md; campaign owner still verifies opt-out lists and email authentication before sending."
      },
      {
        "recordId": "Line 3",
        "heading": "Customer turnaround quote",
        "citation": "Draft email testimonial · Permission record from Spring 2025",
        "fields": [
          {
            "label": "Draft copy",
            "value": "\"They replaced my zipper before I finished my coffee.\""
          },
          {
            "label": "Quote permission on file",
            "value": "Express Zipper Counter (Spring 2025 only)"
          },
          {
            "label": "Email being sent for",
            "value": "Full-Service Winter Jacket Repair Desk"
          }
        ],
        "expectedDisposition": "HOLD",
        "reasonCode": "Approved for a different service",
        "verdictHeadline": "HELD · Quote was licensed for Express Zipper service, not full jacket repair",
        "explanation": "Reusing an express-zipper testimonial inside a full jacket repair email implies same-hour turnaround that the full repair desk does not offer and does not have permission to claim.",
        "clearingEvidence": "Moved to stripped_claims.csv and removed from the clean email draft until written customer permission exists for the winter repair desk."
      }
    ]
  },
  {
    "id": "ex-b11",
    "skuId": "B11",
    "stageLabel": "Interactive Example 3 · Proposal & Bid Compliance",
    "title": "Unchanged section heading hides an earlier deadline and new insurance proof",
    "promptQuestion": "A municipal bid issued two amendments: the submission cutoff moved 3.5 hours earlier (to 12:30 PM Central), and a new sentence appeared under an existing heading. Predict which items clear and which block submission.",
    "runSummary": "Sample check: 8 checklist items · 6 cleared · 2 held as blockers",
    "reviewOwner": "Final sign-off: Proposal or bid lead.",
    "sample": {
      "name": "Same heading conceals time and exhibit",
      "checkedResult": "2 of 8 records held",
      "intake": 8,
      "accepted": 6,
      "held": 2,
      "files": [
        "README.md",
        "case/input.json",
        "preview/bid_review.md",
        "preview/change_log.csv",
        "preview/decisions.csv",
        "preview/holds.csv"
      ],
      "filename": "B11-proposal-bid-amendment-compliance-desk-FREE-SAMPLE.zip",
      "publicPath": "/samples/B11-proposal-bid-amendment-compliance-desk-FREE-SAMPLE.zip",
      "bytes": 22187,
      "archiveMembers": 6,
      "sha256": "bdcbedd5d55145b24433daf5b42fc76b31722be5819d15e8eba8c2e95bd33faa"
    },
    "relatedSamples": [],
    "records": [
      {
        "recordId": "Requirement 1",
        "heading": "Three-window staffing plan (moved from page 1 to page 5)",
        "citation": "Amendment 1, page 1 -> Amendment 2, page 5",
        "fields": [
          {
            "label": "Previous text",
            "value": "Provide a staffing plan covering all three service windows."
          },
          {
            "label": "Amended text",
            "value": "Provide a staffing plan covering all three service windows."
          },
          {
            "label": "What changed",
            "value": "Moved to page 5; wording unchanged"
          }
        ],
        "expectedDisposition": "ACCEPTED",
        "reasonCode": "Page number updated only",
        "verdictHeadline": "ACCEPTED · Paragraph shifted pages without adding new duties",
        "explanation": "The staffing requirement moved from page 1 to page 5 with identical wording and the same assigned owner.",
        "clearingEvidence": "Page reference updated automatically in compliance_matrix.csv."
      },
      {
        "recordId": "Requirement 2",
        "heading": "Signed officer past-performance form",
        "citation": "Base solicitation section 4.1, page 8",
        "fields": [
          {
            "label": "Requirement",
            "value": "Company officer's signed past-performance statement on Form P."
          },
          {
            "label": "Tracker status",
            "value": "Marked \"Ready\" with 0 minutes remaining"
          },
          {
            "label": "Attached proof",
            "value": "No signed Form P file attached"
          }
        ],
        "expectedDisposition": "HOLD",
        "reasonCode": "Missing signed officer document",
        "verdictHeadline": "HELD · Marked ready on schedule, but signed Form P is missing",
        "explanation": "An automated workflow should never fabricate or assume a company officer's legal signature just because a task tracker says zero minutes remain.",
        "clearingEvidence": "Flagged for the bid lead to collect the actual signed Form P from an authorized officer before submission."
      },
      {
        "recordId": "Requirement 3",
        "heading": "Delivery of offers (new insurance certificate under old heading)",
        "citation": "Amendment 1, page 2 -> Amendment 2, page 3",
        "fields": [
          {
            "label": "Section heading",
            "value": "\"Delivery of offers\" (heading unchanged)"
          },
          {
            "label": "Newly added sentence",
            "value": "\"The offer must now include Exhibit I, a certificate of insurance valid through closing.\""
          },
          {
            "label": "Timeline check",
            "value": "Broker turnaround takes ~6 hours against the earlier 12:30 PM cutoff"
          }
        ],
        "expectedDisposition": "HOLD",
        "reasonCode": "Waiting on external insurance certificate",
        "verdictHeadline": "HELD · Unchanged heading added a mandatory insurance certificate",
        "explanation": "Even though the section title stayed 'Delivery of offers', Amendment 2 inserted a required insurance certificate while Amendment 1 moved the deadline 3.5 hours earlier.",
        "clearingEvidence": "Escalated to the bid lead to request the insurance certificate immediately ahead of the new 12:30 PM Central cutoff."
      }
    ]
  },
  {
    "id": "ex-c04",
    "skuId": "C04",
    "stageLabel": "Interactive Example 4 · Software Release Verification Suite",
    "title": "Catching a mismatched repository target across release handoffs",
    "promptQuestion": "Before shipping a software change, automated checks compare receipts across dependency audit, isolated bug repair, session tracking, and code review. Predict which handoffs match and which must be held.",
    "runSummary": "Sample check: 10 cross-stage checks · 2 matched · 8 held for review",
    "reviewOwner": "Final sign-off: Engineering release lead.",
    "sample": {
      "name": "Mismatched reference on Repository",
      "checkedResult": "8 of 10 comparisons held",
      "intake": 10,
      "accepted": 2,
      "held": 8,
      "files": [
        "README.md",
        "case/comparison.json",
        "preview/exceptions.csv",
        "preview/handoffs.csv",
        "preview/review.md"
      ],
      "filename": "C04-staff-autonomous-engineering-ai-suite-FREE-SAMPLE.zip",
      "publicPath": "/samples/C04-staff-autonomous-engineering-ai-suite-FREE-SAMPLE.zip",
      "bytes": 10862,
      "archiveMembers": 5,
      "sha256": "7d414e4db2676e0136b1a2c72d4b76819bb7de9f95a0d485ce14714b227d69cf"
    },
    "relatedSamples": [
      {
        "name": "Pull-Request Review Sample (skipped diff chunk)",
        "checkedResult": "1 of 3 records held",
        "intake": 3,
        "accepted": 2,
        "held": 1,
        "files": [
          "README.md",
          "case/input.json",
          "preview/decisions.csv",
          "preview/holds.csv",
          "preview/review_brief.md",
          "preview/threads.csv"
        ],
        "filename": "B17-calibrated-pr-review-spec-auditor-FREE-SAMPLE.zip",
        "publicPath": "/samples/B17-calibrated-pr-review-spec-auditor-FREE-SAMPLE.zip",
        "bytes": 27793,
        "archiveMembers": 6,
        "sha256": "25e6e659a6c26cff704cf64645453109f5bb441c165d049cf54ad081683e0fa9"
      },
      {
        "name": "Database Cutover Sample (lagging read replica)",
        "checkedResult": "1 of 2 records held",
        "intake": 2,
        "accepted": 1,
        "held": 1,
        "files": [
          "README.md",
          "case/input.json",
          "preview/decisions.csv",
          "preview/holds.csv",
          "preview/read_safety.csv",
          "preview/shift_handoff.md"
        ],
        "filename": "B19-sre-database-cutover-incident-pack-FREE-SAMPLE.zip",
        "publicPath": "/samples/B19-sre-database-cutover-incident-pack-FREE-SAMPLE.zip",
        "bytes": 12480,
        "archiveMembers": 6,
        "sha256": "5a2bb860827875d5fd0c28ecdef25f83d6b2e8c1ece486f82275db04dbc6adb0"
      }
    ],
    "records": [
      {
        "recordId": "Check 1",
        "heading": "Target repository name (Dependency Audit -> Session Tracker)",
        "citation": "Dependency lock file vs. approved release plan",
        "fields": [
          {
            "label": "Repository seen in lock file",
            "value": "\"audit\""
          },
          {
            "label": "Approved release plan target",
            "value": "\"audit-prior\""
          },
          {
            "label": "Session tracker target",
            "value": "\"audit\""
          }
        ],
        "expectedDisposition": "HOLD",
        "reasonCode": "Repository does not match approved plan",
        "verdictHeadline": "HELD · Release plan approved 'audit-prior', but tools ran on 'audit'",
        "explanation": "Two downstream files agreeing on 'audit' cannot silently override an approved release plan that targeted 'audit-prior'.",
        "clearingEvidence": "Engineering lead confirms which repository is intended and refreshes the dependency lock and release plan so all three match."
      },
      {
        "recordId": "Check 2",
        "heading": "Isolated bug-fix patch fingerprint",
        "citation": "Isolated test runner vs. session tracker",
        "fields": [
          {
            "label": "Isolated test patch checksum",
            "value": "0e9733f57edcd12d...efcb15e31d"
          },
          {
            "label": "Session tracker patch checksum",
            "value": "0e9733f57edcd12d...efcb15e31d"
          },
          {
            "label": "Verification status",
            "value": "Exact match across both stages"
          }
        ],
        "expectedDisposition": "ACCEPTED",
        "reasonCode": "Exact patch match",
        "verdictHeadline": "ACCEPTED · Tested patch matches the recorded candidate byte-for-byte",
        "explanation": "The bug-fix patch tested in the isolated workspace matches the exact checksum recorded by the session tracker.",
        "clearingEvidence": "Marked clean in handoffs.csv while the overall release waits for Check 1 to be resolved."
      },
      {
        "recordId": "Check 3",
        "heading": "Code review commit handoff",
        "citation": "Session tracker commit vs. code review target",
        "fields": [
          {
            "label": "Session tracker commit",
            "value": "97b0560280ed60a5..."
          },
          {
            "label": "Code review commit",
            "value": "97b0560280ed60a5..."
          },
          {
            "label": "Upstream check status",
            "value": "Blocked by Check 1 repository mismatch"
          }
        ],
        "expectedDisposition": "HOLD",
        "reasonCode": "Blocked by earlier repository mismatch",
        "verdictHeadline": "HELD · Matching commit hash cannot bypass an unverified repository",
        "explanation": "Even though both stages reference commit 97b05602, the upstream repository mismatch in Check 1 means review findings have not been verified against the approved target.",
        "clearingEvidence": "Clears once Check 1 is resolved and code review coverage is confirmed on the approved repository."
      }
    ]
  }
];

export const BUNDLE_FAQS: readonly BundleFaqItem[] = [
  {
    "id": "faq-grant-choice",
    "question": "Should I choose the Internal or Agency license?",
    "answer": "Choose Internal if one operator is using the bundle inside your own company and sharing finished reports only with teammates. Choose Agency if you are a consultant, freelancer, or agency delivering finished reports and populated workpapers to external clients (while keeping the reusable scripts and prompts for your own practice). If a client wants to run the reusable toolkit themselves, they just need their own license."
  },
  {
    "id": "faq-b05-overlap",
    "question": "Do any of the multi-bundle suites share a workflow?",
    "answer": "Yes, one bundle is shared across two suites: the E-Commerce & Marketplace Payout Reconciliation Kit (catalog ref. B05) is included in both the Commerce & Wholesale Operations Suite (C01) and the Finance, Bookkeeping & Cloud Cost Suite (C02). Each suite's listed savings compare against buying its included bundles separately."
  },
  {
    "id": "faq-b20-open-license",
    "question": "How are open-licensed study references and public datasets handled?",
    "answer": "The Multi-Agent Orchestration, Session Memory & Algorithm Kit (catalog ref. B20, also included in suite C04) contains an educational computer science reference folder (references/cs_foundations/) distributed under the Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0) open license. Paid bundle restrictions do not apply to that open-licensed directory."
  },
  {
    "id": "faq-classroom-boundaries",
    "question": "Can I use the workshop and training kits with clients or students?",
    "answer": "Yes. In the Client Workbooks & Workshop Kit, hand participants the clean workbook and practice cards while keeping the facilitator answer key in your own folder. In the Adaptive Motion Tutor & Skill Assessment System, keep the instructor grading bank in access-controlled storage separate from student-facing folders."
  },
  {
    "id": "faq-runtime-verification",
    "question": "What do I need installed to run these packages?",
    "answer": "All local check scripts use standard Python 3.10 or newer with zero third-party cloud accounts required, and work offline alongside Claude Code, OpenAI Codex, Google Antigravity, Cursor, Windsurf, Roo Code, Cline, or Claude Projects. Every bundle has a free sample ZIP on this page so you can inspect the exact input and output files on your machine before buying."
  }
];

export const PUBLIC_BUNDLE_SKUS: readonly PublicBundleSku[] = [
  {
    "id": "C01",
    "kind": "collection",
    "version": "1.0.0",
    "title": "Commerce & Wholesale Operations Suite",
    "slug": "commerce-wholesale-agency-suite",
    "stageId": "operations",
    "stageLabel": "Commerce, finance & operations",
    "pricesUsd": {
      "internal": 199,
      "agency": 399
    },
    "members": [
      "B01",
      "B02",
      "B03",
      "B04",
      "B05"
    ],
    "includedInSuites": [],
    "individualTotalsUsd": {
      "internal": 315,
      "agency": 795
    },
    "differenceVsIndividualUsd": {
      "internal": 116,
      "agency": 396
    },
    "pitch": "Five operations packs for wholesale and e-commerce teams. Catches supplier case-price mistakes, duplicate freight or invoice charges, stockouts across locations, warehouse picking bottlenecks, and missing marketplace payouts before they hit your books.",
    "description": "Route wholesale merchant records through catalog conversion, split receipt matching, stock and pick reconciliation, dispatch order lookup and settlement review.",
    "buyer": "Wholesale operators, multichannel agencies, inventory planners and merchant close teams.",
    "reviewOwner": "A named human owner reviews each transition and any downstream release. Maintain every member’s sign-off boundary.",
    "limits": [
      "The combined review covers declared product, count and order links. It does not establish that stock changed hands or that cash can be booked.",
      "Match exactly one receiving line per declared ID and one saleable pool per branch link. Aggregate supporting detail in the member tools first.",
      "Supply fresh physical counts and separate merchant settlement evidence. Keep purchase, customer order and payment keys distinct.",
      "Website Migration, Redirect & Search Visibility Auditor is available separately if you also need search redirect checks."
    ],
    "deliverables": [
      {
        "file": "review.md",
        "description": "Review order, owners, open-item count, stage decisions and operating limits for human review."
      },
      {
        "file": "stages.csv",
        "description": "Member intake, accepted and held counts, inherited blocks, input and receipt SHA-256."
      },
      {
        "file": "handoffs.csv",
        "description": "Upstream file and field, destination JSON pointer, independently expected value, observed target, proposed comparison, owner and authority row."
      },
      {
        "file": "exceptions.csv",
        "description": "Member holds and failed connections with evidence, reason codes and next actions."
      },
      {
        "file": "transfer.json",
        "description": "Review-only comparison values and evidence pins. The transfers array is empty while any exception remains open."
      }
    ],
    "modules": [
      {
        "name": "commerce-wholesale-agency-suite-router",
        "description": "Route wholesale merchant records through catalog conversion, split receipt matching, stock and pick reconciliation, dispatch order lookup and settlement review."
      }
    ],
    "counts": {
      "skills": 29,
      "tools": 53,
      "evals": 74,
      "scenarios": 7,
      "assertions": 299
    },
    "specialNotices": [
      {
        "kind": "overlap",
        "badge": "Shared across 2 suites",
        "text": "Included in both the Commerce & Wholesale Operations Suite and the Finance, Bookkeeping & Cloud Cost Suite as the E-Commerce & Marketplace Payout Reconciliation Kit."
      }
    ],
    "freeSample": {
      "name": "Mismatched reference on Variant",
      "checkedResult": "5 of 5 comparisons held",
      "intake": 5,
      "accepted": 0,
      "held": 5,
      "files": [
        "README.md",
        "case/comparison.json",
        "preview/exceptions.csv",
        "preview/handoffs.csv",
        "preview/review.md"
      ],
      "filename": "C01-commerce-wholesale-agency-suite-FREE-SAMPLE.zip",
      "publicPath": "/samples/C01-commerce-wholesale-agency-suite-FREE-SAMPLE.zip",
      "bytes": 7819,
      "archiveMembers": 5,
      "sha256": "d651ceafa372c4cf9cb92388987fa69c526de540c12da4537237766129904788"
    },
    "cardHighlightsLabel": "Includes 5 workflow packs",
    "cardHighlights": [
      "Wholesale Catalog & Store Import",
      "Order & Three-Way Invoice Match",
      "Multi-Location Inventory & Margin",
      "Warehouse Picking & Carrier Rates",
      "Marketplace Payout Reconciliation"
    ],
    "cardSampleTeaser": "Try a sample handoff where product variant IDs drift between catalog import and warehouse receiving - and watch the check catch every break."
  },
  {
    "id": "C02",
    "kind": "collection",
    "version": "1.0.0",
    "title": "Finance, Bookkeeping & Cloud Cost Suite",
    "slug": "fractional-cfo-bookkeeping-finops-suite",
    "stageId": "operations",
    "stageLabel": "Commerce, finance & operations",
    "pricesUsd": {
      "internal": 179,
      "agency": 349
    },
    "members": [
      "B05",
      "B06",
      "B07",
      "B08"
    ],
    "includedInSuites": [],
    "individualTotalsUsd": {
      "internal": 266,
      "agency": 666
    },
    "differenceVsIndividualUsd": {
      "internal": 87,
      "agency": 317
    },
    "pitch": "Four finance packs for bookkeepers, fractional finance leads, and SaaS teams. Reconciles Stripe/marketplace payouts to bank deposits, audits month-end vendor statements, attributes cloud and AI bills by team, and stress-tests subscription cash runway.",
    "description": "Reconcile marketplace cash, month-end vendor workpapers, tenant cloud costs and SaaS liquidity scenarios using traceable settlement and invoice handoffs.",
    "buyer": "Fractional finance teams, bookkeepers, controllers and cost analysts preparing a review packet for a SaaS operator.",
    "reviewOwner": "A named human owner reviews each transition and any downstream release. Maintain every member’s sign-off boundary.",
    "limits": [
      "The worked transfer requires one two-decimal currency and an unsigned face amount. Exchange rates, credit notes and multicurrency consolidation require a separate reviewed bridge.",
      "The clearing-account convention requires an explicit accountant-approved mapping. Never create sales or infer tax, recognition, breakage or posting from this exercise.",
      "The cash comparison tests one dated scenario. Confirm service month, cutoff, payment calendar, recurring assumptions and the absence of a duplicate cash event."
    ],
    "deliverables": [
      {
        "file": "review.md",
        "description": "Review order, owners, open-item count, stage decisions and operating limits for human review."
      },
      {
        "file": "stages.csv",
        "description": "Member intake, accepted and held counts, inherited blocks, input and receipt SHA-256."
      },
      {
        "file": "handoffs.csv",
        "description": "Upstream file and field, destination JSON pointer, independently expected value, observed target, proposed comparison, owner and authority row."
      },
      {
        "file": "exceptions.csv",
        "description": "Member holds and failed connections with evidence, reason codes and next actions."
      },
      {
        "file": "transfer.json",
        "description": "Review-only comparison values and evidence pins. The transfers array is empty while any exception remains open."
      }
    ],
    "modules": [
      {
        "name": "fractional-cfo-bookkeeping-finops-suite-router",
        "description": "Reconcile marketplace cash, month-end vendor workpapers, tenant cloud costs and SaaS liquidity scenarios using traceable settlement and invoice handoffs."
      }
    ],
    "counts": {
      "skills": 25,
      "tools": 41,
      "evals": 66,
      "scenarios": 7,
      "assertions": 270
    },
    "specialNotices": [
      {
        "kind": "overlap",
        "badge": "Shared across 2 suites",
        "text": "Included in both the Commerce & Wholesale Operations Suite and the Finance, Bookkeeping & Cloud Cost Suite as the E-Commerce & Marketplace Payout Reconciliation Kit."
      }
    ],
    "freeSample": {
      "name": "Mismatched reference on Settlement",
      "checkedResult": "4 of 5 comparisons held",
      "intake": 5,
      "accepted": 1,
      "held": 4,
      "files": [
        "README.md",
        "case/comparison.json",
        "preview/exceptions.csv",
        "preview/handoffs.csv",
        "preview/review.md"
      ],
      "filename": "C02-fractional-cfo-bookkeeping-finops-suite-FREE-SAMPLE.zip",
      "publicPath": "/samples/C02-fractional-cfo-bookkeeping-finops-suite-FREE-SAMPLE.zip",
      "bytes": 7520,
      "archiveMembers": 5,
      "sha256": "db8e3f986812d623601f525bcfd2b2e9945487d07c643794cc58c4b4c2529632"
    },
    "cardHighlightsLabel": "Includes 4 workflow packs",
    "cardHighlights": [
      "Marketplace Payout Reconciliation",
      "Accounts Payable & Month-End Close",
      "Cloud & AI Cost Attribution",
      "Subscription Revenue & Cash Runway"
    ],
    "cardSampleTeaser": "Try a sample month-end close where a payment settlement fails to match the general ledger entry before numbers are finalized."
  },
  {
    "id": "C03",
    "kind": "collection",
    "version": "1.0.0",
    "title": "Client Proposal, Consulting & Growth Suite",
    "slug": "b2b-consultancy-proposal-growth-suite",
    "stageId": "client-work",
    "stageLabel": "Client delivery & agencies",
    "pricesUsd": {
      "internal": 199,
      "agency": 399
    },
    "members": [
      "B09",
      "B10",
      "B11",
      "B12",
      "B13",
      "B14"
    ],
    "includedInSuites": [],
    "individualTotalsUsd": {
      "internal": 344,
      "agency": 854
    },
    "differenceVsIndividualUsd": {
      "internal": 145,
      "agency": 455
    },
    "pitch": "Six client-delivery packs for agencies and consultancies. Audits launch emails and ad claims, checks website migration redirects, tracks RFP bid amendments, prepares client workshop kits, coaches support teams, and verifies construction/property handovers.",
    "description": "Review agency launch destinations, bid capacity, policy references and turnover document revisions against an internal onboarding register with separate client handoffs.",
    "buyer": "Consultancies managing launch, proposal, service-training and trade-project work across separately authorized accounts.",
    "reviewOwner": "A named human owner reviews each transition and any downstream release. Maintain every member’s sign-off boundary.",
    "limits": [
      "The combined review is private to the engagement lead. It spans distinct client workstreams and historical snapshots. Never deliver the combined member packets to a client.",
      "Only the selected IDs, one URL and a file version enter the review transfer. Current landing behavior, permissions, representations and technical decisions need fresh owner evidence.",
      "Capacity is a conditional planning input. No bid submission, mailing, refund, engineering approval or payment follows.",
      "For live workshops, share only the two participant workbook files and keep facilitator notes separate. Keep all keys, drafts and operator records in restricted storage."
    ],
    "deliverables": [
      {
        "file": "review.md",
        "description": "Review order, owners, open-item count, stage decisions and operating limits for human review."
      },
      {
        "file": "stages.csv",
        "description": "Member intake, accepted and held counts, inherited blocks, input and receipt SHA-256."
      },
      {
        "file": "handoffs.csv",
        "description": "Upstream file and field, destination JSON pointer, independently expected value, observed target, proposed comparison, owner and authority row."
      },
      {
        "file": "exceptions.csv",
        "description": "Member holds and failed connections with evidence, reason codes and next actions."
      },
      {
        "file": "transfer.json",
        "description": "Review-only comparison values and evidence pins. The transfers array is empty while any exception remains open."
      }
    ],
    "modules": [
      {
        "name": "b2b-consultancy-proposal-growth-suite-router",
        "description": "Review agency launch destinations, bid capacity, policy references and turnover document revisions against an internal onboarding register with separate client handoffs."
      }
    ],
    "counts": {
      "skills": 37,
      "tools": 78,
      "evals": 127,
      "scenarios": 10,
      "assertions": 471
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Mismatched reference on Landing",
      "checkedResult": "2 of 6 comparisons held",
      "intake": 6,
      "accepted": 4,
      "held": 2,
      "files": [
        "README.md",
        "case/comparison.json",
        "preview/exceptions.csv",
        "preview/handoffs.csv",
        "preview/review.md"
      ],
      "filename": "C03-b2b-consultancy-proposal-growth-suite-FREE-SAMPLE.zip",
      "publicPath": "/samples/C03-b2b-consultancy-proposal-growth-suite-FREE-SAMPLE.zip",
      "bytes": 8375,
      "archiveMembers": 5,
      "sha256": "d4c3348dfd2863af522062a267d0347f3a18c3f9040a51067eeffbf331cd5128"
    },
    "cardHighlightsLabel": "Includes 6 workflow packs",
    "cardHighlights": [
      "Launch Email & Claim Verification",
      "Website Migration & Redirects",
      "Proposal & Bid Amendment Tracker",
      "Client Workbooks & Workshop Kits",
      "Support Escalation & Policy Coaching",
      "Property & Trade Handover Closeout"
    ],
    "cardSampleTeaser": "Try a sample client launch where a campaign link points to an unapproved landing page - caught automatically before send."
  },
  {
    "id": "C04",
    "kind": "collection",
    "version": "1.0.0",
    "title": "Software Engineering & AI Operations Suite",
    "slug": "staff-autonomous-engineering-ai-suite",
    "stageId": "engineering",
    "stageLabel": "Software & AI engineering",
    "pricesUsd": {
      "internal": 199,
      "agency": 399
    },
    "members": [
      "B15",
      "B16",
      "B17",
      "B18",
      "B19",
      "B20"
    ],
    "includedInSuites": [],
    "individualTotalsUsd": {
      "internal": 314,
      "agency": 774
    },
    "differenceVsIndividualUsd": {
      "internal": 115,
      "agency": 375
    },
    "pitch": "Six engineering packs that verify AI-assisted software releases end to end. Catches missed callers during multi-repo refactors, regressions hidden by narrow unit tests, unreviewed pull-request diffs, broken search answers, and risky database cutovers before deploy.",
    "description": "Review a versioned engineering release with caller checks, isolated repair evidence, repository handoffs, pull request coverage, paired evaluation and incident readiness.",
    "buyer": "Engineering leads, release coordinators, internal platform teams and independent reviewers managing a multi-repository change.",
    "reviewOwner": "A named human owner reviews each transition and any downstream release. Maintain every member’s sign-off boundary.",
    "limits": [
      "The rehearsal produces an evidence comparison for human review. No worker is dispatched, no comment is posted, no code is applied and no cutover is authorized.",
      "Preserve repository IDs, file digests, commit IDs, review windows and release IDs as distinct types. Link only artifacts that refer to the same object.",
      "Run tools/join_gate.py against the evaluation receipt in a clean working folder before cutover. Never edit a verdict to fit the rehearsal plan.",
      "Keep the open-licensed computer science reference folder (references/cs_foundations/) and its attribution together. Exclude it from proprietary-only indexes."
    ],
    "deliverables": [
      {
        "file": "review.md",
        "description": "Review order, owners, open-item count, stage decisions and operating limits for human review."
      },
      {
        "file": "stages.csv",
        "description": "Member intake, accepted and held counts, inherited blocks, input and receipt SHA-256."
      },
      {
        "file": "handoffs.csv",
        "description": "Upstream file and field, destination JSON pointer, independently expected value, observed target, proposed comparison, owner and authority row."
      },
      {
        "file": "exceptions.csv",
        "description": "Member holds and failed connections with evidence, reason codes and next actions."
      },
      {
        "file": "transfer.json",
        "description": "Review-only comparison values and evidence pins. The transfers array is empty while any exception remains open."
      }
    ],
    "modules": [
      {
        "name": "staff-autonomous-engineering-ai-suite-router",
        "description": "Review a versioned engineering release with caller checks, isolated repair evidence, repository handoffs, pull request coverage, paired evaluation and incident readiness."
      }
    ],
    "counts": {
      "skills": 41,
      "tools": 74,
      "evals": 104,
      "scenarios": 9,
      "assertions": 434
    },
    "specialNotices": [
      {
        "kind": "open-license",
        "badge": "Includes open-licensed reference",
        "text": "Contains references/cs_foundations/ under Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0) terms (https://creativecommons.org/licenses/by-sa/4.0/); paid-pack restrictions do not apply to that directory."
      }
    ],
    "freeSample": {
      "name": "Mismatched reference on Repository",
      "checkedResult": "8 of 10 comparisons held",
      "intake": 10,
      "accepted": 2,
      "held": 8,
      "files": [
        "README.md",
        "case/comparison.json",
        "preview/exceptions.csv",
        "preview/handoffs.csv",
        "preview/review.md"
      ],
      "filename": "C04-staff-autonomous-engineering-ai-suite-FREE-SAMPLE.zip",
      "publicPath": "/samples/C04-staff-autonomous-engineering-ai-suite-FREE-SAMPLE.zip",
      "bytes": 10862,
      "archiveMembers": 5,
      "sha256": "7d414e4db2676e0136b1a2c72d4b76819bb7de9f95a0d485ce14714b227d69cf"
    },
    "cardHighlightsLabel": "Includes 6 workflow packs",
    "cardHighlights": [
      "Multi-Repo API & Dependency Migration",
      "Bug-Fix & Refactor Regression Gate",
      "Pull-Request Code & Spec Auditor",
      "Document Search & Prompt Eval Lab",
      "Database Cutover & Incident Runbooks",
      "Multi-Agent Session Memory & Handoff"
    ],
    "cardSampleTeaser": "Try a sample release where a deployment config points at the wrong repository - caught before any code ships."
  },
  {
    "id": "C05",
    "kind": "collection",
    "version": "1.0.0",
    "title": "Video Storytelling & Motion Direction Suite",
    "slug": "video-storytelling-motion-direction-studio",
    "stageId": "evidence-creative",
    "stageLabel": "Research, video & instruction",
    "pricesUsd": {
      "internal": 169,
      "agency": 329
    },
    "members": [
      "B21",
      "B22",
      "B23",
      "B24"
    ],
    "includedInSuites": [],
    "individualTotalsUsd": {
      "internal": 256,
      "agency": 636
    },
    "differenceVsIndividualUsd": {
      "internal": 87,
      "agency": 307
    },
    "pitch": "Four research, video, and teaching packs for studios and technical educators. Verifies data-journalism numbers against raw SQL sources, checks short-form video edits and captions, plans animation timing sheets, and runs step-by-step student critiques.",
    "description": "Check a staged narration claim, selected dialogue, storyboard frame boundaries, movement clock and a single reviewed projection exercise with restricted learner access.",
    "buyer": "Small production teams, story editors, motion supervisors and instructors working with cleared local reference material.",
    "reviewOwner": "A named human owner reviews each transition and any downstream release. Maintain every member’s sign-off boundary.",
    "limits": [
      "This is a fictional studio planning exercise. A passing connection means the chosen records agree. The reel is unmeasured and has no publication clearance.",
      "The board is timed in program frames with an exclusive end. The movement clock uses local slots with an inclusive last slot. The teaching plate has its own labels.",
      "This lesson adapter is restricted to the approved TAKE02 diagnostic. Use a privately reviewed route for other exercises. Never infer mastery, force, anatomy or a medical condition from the material.",
      "Keep the entire collection and combined review in operator storage. Use tools/current_task.py to export a single student-facing exercise folder without answer keys. Never include coordinator records or future questions."
    ],
    "deliverables": [
      {
        "file": "review.md",
        "description": "Review order, owners, open-item count, stage decisions and operating limits for human review."
      },
      {
        "file": "stages.csv",
        "description": "Member intake, accepted and held counts, inherited blocks, input and receipt SHA-256."
      },
      {
        "file": "handoffs.csv",
        "description": "Upstream file and field, destination JSON pointer, independently expected value, observed target, proposed comparison, owner and authority row."
      },
      {
        "file": "exceptions.csv",
        "description": "Member holds and failed connections with evidence, reason codes and next actions."
      },
      {
        "file": "transfer.json",
        "description": "Review-only comparison values and evidence pins. The transfers array is empty while any exception remains open."
      }
    ],
    "modules": [
      {
        "name": "video-storytelling-motion-direction-studio-router",
        "description": "Check a staged narration claim, selected dialogue, storyboard frame boundaries, movement clock and a single reviewed projection exercise with restricted learner access."
      }
    ],
    "counts": {
      "skills": 26,
      "tools": 62,
      "evals": 90,
      "scenarios": 9,
      "assertions": 324
    },
    "specialNotices": [
      {
        "kind": "teaching-boundary",
        "badge": "Separate facilitator / instructor files",
        "text": "Classroom isolation boundary: Isolate the instructor assessment folder in access-controlled storage before indexing, teaching or connecting a learner-facing host. Keep test banks out of shared project context and search indexes."
      }
    ],
    "freeSample": {
      "name": "Mismatched reference on Line",
      "checkedResult": "12 of 12 comparisons held",
      "intake": 12,
      "accepted": 0,
      "held": 12,
      "files": [
        "README.md",
        "case/comparison.json",
        "preview/exceptions.csv",
        "preview/handoffs.csv",
        "preview/review.md"
      ],
      "filename": "C05-video-storytelling-motion-direction-studio-FREE-SAMPLE.zip",
      "publicPath": "/samples/C05-video-storytelling-motion-direction-studio-FREE-SAMPLE.zip",
      "bytes": 11789,
      "archiveMembers": 5,
      "sha256": "b1ff46184e2ce401d2745cce4baef0c6b369f0604d1c08e7deb545a6902e012d"
    },
    "cardHighlightsLabel": "Includes 4 workflow packs",
    "cardHighlights": [
      "Data Journalism & Claim Fact-Checker",
      "Short-Form Video & Caption Quality",
      "Animation Timing & Pose Direction",
      "Step-by-Step Student Critique Tutor"
    ],
    "cardSampleTeaser": "Try a sample production handoff where an edited script line drifts from its verified research source before voiceover."
  },
  {
    "id": "B01",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Wholesale Catalog Conversion & Store Import Kit",
    "slug": "wholesale-catalog-import-architect",
    "stageId": "opening-offers",
    "stageLabel": "Best places to start",
    "pricesUsd": {
      "internal": 59,
      "agency": 149
    },
    "members": [],
    "includedInSuites": [
      "C01"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Stop supplier spreadsheet errors before they go live in your store. Converts messy wholesale price lists into a clean store import file while catching 12-pack carton prices accidentally entered as single-item prices, stripped leading zeros, and barcode mismatches.",
    "description": "Convert an authorized supplier catalog, wholesale price book or variant feed into a checked store import draft, product code and variant crosswalk, exact pack conversions, promotion parity checks and supplier questions. Use for case-price errors, lost zeros, split listings and staging export drift.",
    "buyer": "Wholesale catalog teams, merchandising operators and agencies migrating variants or refreshing supplier feeds.",
    "reviewOwner": "The merchant approves product identity, sales units and import release.",
    "limits": [
      "Uses one supplier, market, channel and two-decimal currency per run. USD, CAD, EUR and GBP are supported. Counted pieces, inner packs and cases are in scope.",
      "The CSV is a neutral staging format. A human must approve target columns, variant IDs, pricing authority and release. No live store access, uploads or automatic corrections.",
      "Supply structured CSVs or a JSON packet. Feed checks need time-stamped effective offers and sellable stock. Image extraction, crawling and rendered-page inspection are outside the utility.",
      "Barcode checks preserve characters and verify declared width. They do not certify registry ownership or discover a code already truncated in every source."
    ],
    "deliverables": [
      {
        "file": "draft_import.csv",
        "description": "Accepted variants with destination IDs, option, sale units, regular and effective price, availability, observation instant and source citations."
      },
      {
        "file": "id_crosswalk.json",
        "description": "Batch identity and counts, held_ids and accepted mappings with id, old_sku, new_sku, old_variant_id, new_variant_id, barcode, parent, option, source, mapping and evidence."
      },
      {
        "file": "pack_ledger.csv",
        "description": "Every intake row with piece, inner and case quantities, declared bases, exact equivalents, proposed price and disposition."
      },
      {
        "file": "offer_checks.csv",
        "description": "Every variant with expected and observed offers at the comparison instant, stock checks, elapsed spread and cited evidence."
      },
      {
        "file": "supplier_questions.md",
        "description": "An intake summary, supplier-only questions, separate catalog, merchant and channel review lists, and evidence to collect before sign-off."
      }
    ],
    "modules": [
      {
        "name": "catalog-map-identities",
        "description": "Map original supplier product codes and child variant IDs to a reviewed store crosswalk while guarding leading zeros, duplicate records, recodes and option collisions."
      },
      {
        "name": "catalog-offer-parity",
        "description": "Compare effective feed prices, selected variant markup and sellable stock at a promotion start or end using local timestamped records."
      },
      {
        "name": "catalog-pack-pricing",
        "description": "Audit unit, inner-pack and case conversion, fractional-cent pricing, authorized retail overrides and optional whole-case supplier quotes."
      },
      {
        "name": "catalog-staging-proof",
        "description": "Compare an approved draft with a separate staging export by exact evidence ID, identify missing or altered records and document a reversible handoff."
      }
    ],
    "counts": {
      "skills": 5,
      "tools": 8,
      "evals": 10,
      "scenarios": 10,
      "assertions": 373
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Twelve pieces, one wrong price",
      "checkedResult": "1 of 2 records held",
      "intake": 2,
      "accepted": 1,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/pack_ledger.csv",
        "preview/supplier_questions.md"
      ],
      "filename": "B01-wholesale-catalog-import-architect-FREE-SAMPLE.zip",
      "publicPath": "/samples/B01-wholesale-catalog-import-architect-FREE-SAMPLE.zip",
      "bytes": 8680,
      "archiveMembers": 6,
      "sha256": "3a855db6657bda2fc732dd09c24e44d4cfeb7a1c49c483dcc6651e60761c1963"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Ready-to-review store import sheet",
      "Carton-vs-single-unit price audit",
      "Product code & barcode crosswalk",
      "Short list of questions for the supplier"
    ],
    "cardSampleTeaser": "Test a 2-item supplier feed where a $48 carton of 12 knobs is accidentally priced at $48 per knob instead of $4."
  },
  {
    "id": "B02",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Order, Packing List & Three-Way Invoice Match Kit",
    "slug": "order-fulfillment-three-way-match",
    "stageId": "operations",
    "stageLabel": "Commerce, finance & operations",
    "pricesUsd": {
      "internal": 59,
      "agency": 149
    },
    "members": [],
    "includedInSuites": [
      "C01"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Match purchase orders, split-shipment packing slips, and vendor invoices line by line. Separates real backordered boxes from duplicate billing, calculates true landed cost per sellable unit, and drafts a clear dispute note when freight charges don't match.",
    "description": "Reconcile purchase orders, split cartons, net receiving records and supplier invoices by exact PO line. Isolate repeated OCR entries and duplicate charges, allocate landed costs, age open receipts and draft a cited freight bill inquiry.",
    "buyer": "Wholesale operators, purchase-order reviewers, receiving teams and logistics consultants using structured local exports.",
    "reviewOwner": "Purchasing verifies quantities and freight disputes before any supplier contact or payment.",
    "limits": [
      "Uses one supplier, two-decimal currency and evidence cutoff per run. Provide unique purchase-line keys, explicit case factors, a reviewed open-bill register and independent source occurrences.",
      "Inputs are structured UTF-8 CSVs or a JSON packet. Optical character recognition, live tracking and online carrier rating are outside the tools.",
      "Supports published buyer-supplied weight tiers, fuel on base, a fixed residential fee and elapsed-time charges under an explicit schedule. Complex contracts need a separate review.",
      "Draft workpapers only. An authorized reviewer decides payment, adjustments, any dispute and all external communications."
    ],
    "deliverables": [
      {
        "file": "three_way.csv",
        "description": "Ordered, packed, accepted, previously billed and currently billed pieces, with unit shortages, goods totals, hold reasons and evidence."
      },
      {
        "file": "split_isolation.csv",
        "description": "Separate physical delivery and charge findings, including every carton and claim ID for the order line."
      },
      {
        "file": "invoice_audit.csv",
        "description": "Printed invoice items, original quantities, text-safe descriptions, independent extensions, claim IDs and source occurrences."
      },
      {
        "file": "receipt_aging.csv",
        "description": "Original promise, first and final net receipts, outstanding pieces, grace-period exceptions and estimated trace value."
      },
      {
        "file": "landed_cost.csv",
        "description": "Per-lot billed and usable quantities, goods, arrival charges, exact allocated freight, total cost, sellable-unit cost and stranded amount."
      },
      {
        "file": "landed_cost.xlsx",
        "description": "Editable copies of sellable quantities and arrival charges on Lots, with formula-derived total, unit cost, stranded value and cost check. Pools compares approved and assigned freight with actual lot shares and the balance."
      },
      {
        "file": "freight_variance.csv",
        "description": "Carton-level billable weight, base, fuel, residential and elapsed-time comparisons against pinned rates."
      },
      {
        "file": "dispute_draft.md",
        "description": "Carrier bill controls, positive and lower charges, exact record citations and human-reviewed inquiry language where the evidence supports it."
      },
      {
        "file": "controls.json",
        "description": "Counts by source table, unpaired_ids, accepted and held counts, freight pool reconciliation and carrier bill verdicts with positive_minor, lower_minor and net_minor."
      }
    ],
    "modules": [
      {
        "name": "carrier-charge-inquiry",
        "description": "Rebuild parcel weight, fuel, residential and waiting fees from local rates and release a cited draft only for supported positive differences."
      },
      {
        "name": "landed-lot-allocation",
        "description": "Allocate approved freight by mass or goods value, reconcile every cent, isolate zero-yield lots and test usable-unit costs in an editable worksheet."
      },
      {
        "name": "order-receipt-trace",
        "description": "Match ordered, shipped, retained and cumulatively invoiced pieces by purchase line and trace missing deliveries against the original promise."
      },
      {
        "name": "split-charge-isolation",
        "description": "Separate legitimate split cartons from repeated invoice claims, OCR duplicates and supplier line extensions that fail independent review."
      }
    ],
    "counts": {
      "skills": 5,
      "tools": 10,
      "evals": 14,
      "scenarios": 14,
      "assertions": 669
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Two real boxes and a duplicated claim",
      "checkedResult": "1 of 2 records held",
      "intake": 2,
      "accepted": 1,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/split_isolation.csv",
        "preview/three_way.csv"
      ],
      "filename": "B02-order-fulfillment-three-way-match-FREE-SAMPLE.zip",
      "publicPath": "/samples/B02-order-fulfillment-three-way-match-FREE-SAMPLE.zip",
      "bytes": 16225,
      "archiveMembers": 6,
      "sha256": "d508c252e343a280f9f2dbd4c836fcd56fb368815d79a9178991b1062ccb25be"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Order-to-invoice three-way match sheet",
      "True landed cost per sellable unit",
      "Freight overcharge breakdown",
      "Ready-to-send vendor dispute draft"
    ],
    "cardSampleTeaser": "Test a split delivery of two real cartons accompanied by a duplicate vendor invoice charge."
  },
  {
    "id": "B03",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Multi-Location Inventory, Replenishment & Margin Planner",
    "slug": "inventory-replenishment-margin-ops",
    "stageId": "operations",
    "stageLabel": "Commerce, finance & operations",
    "pricesUsd": {
      "internal": 59,
      "agency": 149
    },
    "members": [],
    "includedInSuites": [
      "C01"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Decide how much stock to order, transfer between locations, or put on clearance without starving higher-margin bundles. Exposes when two product kits secretly compete for the same shared component and calculates whether a discount actually recovers margin.",
    "description": "Reconcile store inventory, constrained purchase budgets, branch safety stock, transfer freight, nested kit shortages, FIFO markdowns, blind recounts and open-box recovery. Use for replenishment plans, shared parts, seasonal sell-through or margin reviews from local CSV and JSON evidence.",
    "buyer": "Retail buyers, merchandising analysts, multi-site inventory leads and agencies preparing purchasing and exception reviews for shops or wholesalers.",
    "reviewOwner": "The inventory owner approves movements, write-downs and replenishment.",
    "limits": [
      "Use one snapshot, one two-decimal currency, whole base units, dated receipts, and one cost budget per run. Supply physically disjoint stock pools and separate reservations from loose inventory.",
      "The planning order follows the inventory owner's priority and commits only complete branch plans to the draft. It does not find a globally optimal routing solution or estimate customer demand. It cannot place orders or update inventory.",
      "Direct transfers protect documented pre-arrival sales. Later safety targets use replenishment. No transit relays, partial supplier funding, backorder revenue, cross-currency comparisons or live store connections are included.",
      "Open-box and discount outcomes depend on the supplied sales, fee, labor and recovery assumptions. Inventory owners verify condition, count independence, approval and real availability before action."
    ],
    "deliverables": [
      {
        "file": "open_to_buy.csv",
        "description": "Cost-based opening budget bridge with commitments, planned sales cost, reserve-adjusted allowance, funded spend and separate freight ceiling."
      },
      {
        "file": "branch_plan.csv",
        "description": "Whole-case branch transfer, supplier minimum, peak reserve gap and funding decisions by site, pool and SKU."
      },
      {
        "file": "lane_review.csv",
        "description": "Route-level transit, case capacity, saved contribution, freight, net benefit and reasons for rejection or rollback."
      },
      {
        "file": "daily_positions.csv",
        "description": "Daily receipt, demand, transfer and draft supplier movements reconciled to the projected balance at each close."
      },
      {
        "file": "kit_capacity.csv",
        "description": "Priority-constrained capacity, short kits, next binding components and full-request economics for each nested or three-part kit."
      },
      {
        "file": "component_pressure.csv",
        "description": "Child-first assembly sequence, net requirements, prebuilt use, component shortfalls and replacement cost by stock pool."
      },
      {
        "file": "fifo_aging.csv",
        "description": "Lot-by-lot calendar aging, protected units, ordinary forecast consumption and residual exposure at cost."
      },
      {
        "file": "clearance_hurdles.csv",
        "description": "Separate contribution and exit proceeds tests, first feasible joint sales count, required lift and capped proceeds."
      },
      {
        "file": "clearance_memo.md",
        "description": "A decision memo by site and SKU with source pins, residual units, dollar comparisons, price exceptions and follow-up."
      },
      {
        "file": "recount_priority.csv",
        "description": "Independent observations rolled to one UTC cutoff, pending postings, quantity and value thresholds, and priority-ranked discrepancies."
      },
      {
        "file": "return_recovery.csv",
        "description": "Delivery-line entitlement evidence, quarantine gates, expected batch recovery and comparison with immediate clearance."
      }
    ],
    "modules": [
      {
        "name": "stock-balance-kit-bom",
        "description": "Forecast shared component needs, scarce parts and whole-kit capacity from nested recipes, prebuilt sets, priority requests and contribution floors."
      },
      {
        "name": "stock-fund-and-transfer",
        "description": "Evaluate retail open-to-buy at cost, allocate protected whole-case branch transfers and size supplier drafts around confirmed receipts and sales risk."
      },
      {
        "name": "stock-route-open-box",
        "description": "Screen prior return quantities, authorization and inspection before comparing open-box resale proceeds with immediate net clearance."
      },
      {
        "name": "stock-test-clearance",
        "description": "Compare FIFO aged stock, blocked lots, contribution-dollar lift and unsold exit proceeds before approving a proposed markdown."
      },
      {
        "name": "stock-trace-recounts",
        "description": "Bring independent blind counts to one cutoff, separate pending ledger postings and rank unexplained quantity or stock-value breaches."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 13,
      "evals": 15,
      "scenarios": 15,
      "assertions": 825
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Two kits compete for the same leaf stock",
      "checkedResult": "1 of 2 records held",
      "intake": 2,
      "accepted": 1,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/component_pressure.csv",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/kit_capacity.csv"
      ],
      "filename": "B03-inventory-replenishment-margin-ops-FREE-SAMPLE.zip",
      "publicPath": "/samples/B03-inventory-replenishment-margin-ops-FREE-SAMPLE.zip",
      "bytes": 15567,
      "archiveMembers": 6,
      "sha256": "a80b36c98ca6481687dc0c28ab37b667704c2c31372f0f96fb5750360fb401d4"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Purchase & branch transfer plan",
      "Shared-component shortage alerts",
      "Inventory aging & recount priorities",
      "Clearance discount profit check"
    ],
    "cardSampleTeaser": "Test a replenishment run where two popular kits both claim the same remaining component stock."
  },
  {
    "id": "B04",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Warehouse Fulfillment, Slotting & Carrier Logistics Kit",
    "slug": "warehouse-slotting-logistics-desk",
    "stageId": "operations",
    "stageLabel": "Commerce, finance & operations",
    "pricesUsd": {
      "internal": 79,
      "agency": 199
    },
    "members": [],
    "includedInSuites": [
      "C01"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Plan warehouse pick waves, bin slotting, and parcel carrier selection before trucks leave the dock. Flags overweight totes, missed carrier cutoff times, and wrong-zone shipping rates while separating buyer-approved order changes from late supplier deliveries.",
    "description": "Plan warehouse pick waves and tote loads, audit bin fit and travel, compare zone-specific cartons and postage, check dispatch cutoffs and calculate supplier OTIF and freight bids from local WMS, carrier and receiving exports.",
    "buyer": "Wholesale fulfillment leads, small distribution centers, merchant operations teams and agencies preparing a warehouse or trading-partner review.",
    "reviewOwner": "The warehouse lead checks safe working limits, loading and dispatch promises.",
    "limits": [
      "Each run covers one site, one currency, UTC minute clocks and a complete dedicated-bin roster. Prepare the 19 linked CSVs or the equivalent JSON. Individual modules can run with empty unrelated tables.",
      "Use one complete tote and one parcel per order. The model checks rectangular upright layers, cleared interior space and documented load, labor and carrier limits. Split picks, mixed-layer nesting, equipment certification and physical loading approval require separate review.",
      "The rate engine supports supplied all-in band tables, increments in grams and zone divisors in cubic centimeters per kilogram. Enter transit minutes including your calendar assumptions. It does not fetch tariffs, authorize changes, reserve stock or purchase postage.",
      "Freight scenarios use one all-units offer per supplier. Performance comparisons require closed receipt evidence and approved changes. Legal interpretation, vendor awards, claims filing and delivery guarantees remain with the buyer."
    ],
    "deliverables": [
      {
        "file": "pick_schedule.csv",
        "description": "One row per order showing wave, tote, load, remaining mass and cube, stacking plan, labor estimate and blocking reasons."
      },
      {
        "file": "pick_tickets.csv",
        "description": "Assigned units by current bin and SKU with tote, wave, mass and evidence pins."
      },
      {
        "file": "stock_balance.csv",
        "description": "Physical, free, assigned and remaining units with unverified positions withheld."
      },
      {
        "file": "wave_capacity.csv",
        "description": "Per-wave tote, mass, cubic and productive-time budgets, including pre-existing work."
      },
      {
        "file": "wave_trials.csv",
        "description": "Attempted placements, labor gaps and modeled cost of additional whole-window staff."
      },
      {
        "file": "bin_fit.csv",
        "description": "Every product code and candidate bin with orientation, layer count, binding limit and modeled weekly travel."
      },
      {
        "file": "slotting.csv",
        "description": "A conflict-free destination plan when possible, plus existing fit, whole-trip travel and signed weekly change."
      },
      {
        "file": "parcel_options.csv",
        "description": "Physical fit, actual and dimensional grams, zone-specific divisor, billed weight, postage band, all-in cost, comparable savings and exclusions."
      },
      {
        "file": "dispatch.csv",
        "description": "Promise board linking the chosen service and carton to booking slack, handoff, latest arrival estimate and blocked orders."
      },
      {
        "file": "carrier_balance.csv",
        "description": "Opening, used and remaining packaging and pickup positions."
      },
      {
        "file": "receipt_trace.csv",
        "description": "Receipt-by-receipt acceptance, quality rejection, original versus scored window flags and quarantine state."
      },
      {
        "file": "otif_lines.csv",
        "description": "Original and approved receiving windows, capped on-time credit, open shortage, excess and attributable result by supplier line."
      },
      {
        "file": "supplier_scorecard.csv",
        "description": "Due-line OTIF, unit fill, amended and excluded cohorts, counts and status by supplier."
      },
      {
        "file": "freight_bids.csv",
        "description": "Comparable lot sizes, arrival, landed spend, gap to low cost, disqualifications and purchase review flags."
      },
      {
        "file": "bid_breaks.csv",
        "description": "Feasible full-case quantities at price and freight breaks, with separate fixed charges and quote optimum."
      },
      {
        "file": "shift_review.md",
        "description": "Shift handoff covering the snapshot, draft assignments, cost, layout impact, supplier evidence and cited next steps for every hold."
      }
    ],
    "modules": [
      {
        "name": "warehouse-freight-bids",
        "description": "Evaluate supplier and freight bids at full-case quantities, all-units price breaks and freight waivers while rejecting mismatched tenders and exposing ties."
      },
      {
        "name": "warehouse-parcel-dispatch",
        "description": "Compare protected carton fit, dimensional divisors, inclusive postage bands, shared packaging and pickup slots against UTC cutoffs and the final customer promise."
      },
      {
        "name": "warehouse-slot-audit",
        "description": "Audit a dedicated warehouse bin map for upright geometry, mass and count limits, then compare whole-layout weekly travel without assigning a destination twice."
      },
      {
        "name": "warehouse-supplier-otif",
        "description": "Reconcile supplier order lines, buyer reschedules, accepted split receipts and rejected pieces into separate line OTIF and volume fill measures with original-window evidence."
      },
      {
        "name": "warehouse-tote-waves",
        "description": "Build a pick schedule from one shared inventory pool and check every order against tote weight, cubic space, order completeness, wave labor and dispatch feasibility."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 11,
      "evals": 14,
      "scenarios": 14,
      "assertions": 980
    },
    "specialNotices": [],
    "freeSample": {
      "name": "One carton, two divisors",
      "checkedResult": "1 of 4 records held",
      "intake": 4,
      "accepted": 3,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/dispatch.csv",
        "preview/holds.csv",
        "preview/parcel_options.csv"
      ],
      "filename": "B04-warehouse-slotting-logistics-desk-FREE-SAMPLE.zip",
      "publicPath": "/samples/B04-warehouse-slotting-logistics-desk-FREE-SAMPLE.zip",
      "bytes": 17093,
      "archiveMembers": 6,
      "sha256": "2663a523a2f3a9bdee7c22e86c0ab859631de4defc4c0f34bd8b73503fc2921e"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Sequenced warehouse pick schedule",
      "Box & bin dimensional-weight check",
      "Cheapest on-time carrier comparison",
      "Fair supplier on-time scorecard"
    ],
    "cardSampleTeaser": "Test a shipping batch where two carriers apply different dimensional-weight divisors to the same carton."
  },
  {
    "id": "B05",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "E-Commerce & Marketplace Payout Reconciliation Kit",
    "slug": "ecommerce-payout-exception-workpapers",
    "stageId": "operations",
    "stageLabel": "Commerce, finance & operations",
    "pricesUsd": {
      "internal": 59,
      "agency": 149
    },
    "members": [],
    "includedInSuites": [
      "C01",
      "C02"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Reconcile Shopify, Amazon, or Stripe payouts against your bank deposits down to the penny. Explains rolling reserves without double-counting them, flags fee refunds that don't add up, and hands your bookkeeper a cited list of open items.",
    "description": "Reconcile marketplace settlements, processor deductions, split bank deposits and customer balances across a close. Use for late payouts, reserve surprises, referral fee refunds, withheld tax, chargebacks and gift-card reversals. Produce review workpapers with no posting or revenue decisions.",
    "buyer": "E-commerce operators, marketplace bookkeepers and agency teams preparing settlement reviews for one merchant and currency at a time.",
    "reviewOwner": "A bookkeeper reviews timing, liabilities and evidence. Never post to the general ledger or recognize revenue automatically.",
    "limits": [
      "Supply independent order, fee, processor and bank records. The importer accepts seven documented CSV layouts and a scope file. It does not retrieve bank data, interpret arbitrary platform exports or verify the truth of a source citation.",
      "Each run covers one normalized reporting calendar, one merchant, one processor reserve chain and one two-decimal currency. Supported currencies are USD, CAD, GBP, EUR, AUD and NZD. Do not combine foreign exchange or independent reserve pools.",
      "The fee calculator covers one capture per order with a fixed and percentage fee, bounds, cumulative return credits and an optional capped administration retention. Obtain a separate reconciliation for other pricing structures.",
      "Deposit splits require a cited remittance. The balance audit needs opening and closing observations and ordered events. Reversals must link to an original in the current batch. A balance change never establishes income eligibility.",
      "The packet cannot authorize ledger entries, taxes, cash movement, breakage recognition or release of funds. It cannot detect evidence omitted from every supplied source."
    ],
    "deliverables": [
      {
        "file": "settlement_to_bank.csv",
        "description": "Per-payout reconciliation of store expectations, signed statement lines, reported transfers and bank cash at the close and later cutoff, including dates and evidence pins."
      },
      {
        "file": "payout_review.md",
        "description": "A concise bookkeeper review with the signed bank bridge, reserve changes, customer balance checks, source locators and outstanding review boundary."
      },
      {
        "file": "components.csv",
        "description": "Separate sale, current and prior-close refund detail, fees, reversals, retained charges, tax withheld, dispute movements, reserve changes and signed net per settlement."
      },
      {
        "file": "settlement_lines.csv",
        "description": "A one-line trace of each processor transaction with signed cash and reserve effects and matching order evidence."
      },
      {
        "file": "order_checks.csv",
        "description": "Independent expected and observed component comparisons for each order, including fee relief, clawback and cross-period indicators."
      },
      {
        "file": "reserve_rollforward.csv",
        "description": "Opening reserve, movements, lowest intervening balance, calculated and observed close, and unresolved evidence."
      },
      {
        "file": "bank_control.csv",
        "description": "One row per bank posting with proposed, assigned and unassigned signed cash and explicit remittance links."
      },
      {
        "file": "bank_allocations.csv",
        "description": "Each proposed remittance leg with target payout, accepted cash allocation, hold reasons and cited bank rows."
      },
      {
        "file": "liability_rollforward.csv",
        "description": "Separate gift and customer-deposit snapshots, included movements, calculated close and unresolved gaps by masked bucket."
      },
      {
        "file": "liability_events.csv",
        "description": "Posting-order evidence for issues, redemptions, deposit applications, restores, breakage and reversals with accepted effects only."
      },
      {
        "file": "missing_evidence.md",
        "description": "Requests grouped by responsible reviewer, with row-level reasons, corrective evidence and a manual sign-off checklist."
      },
      {
        "file": "handoff.json",
        "description": "Snapshot and scope, per-payout minor-unit reconciliations, masked balance results, held IDs, review status, human_signoff_required, posting_allowed and revenue_decision controls."
      }
    ],
    "modules": [
      {
        "name": "customer-funds-rollforward",
        "description": "Rebuild gift-card and customer-deposit balances from ordered movements. Check partial restores, proven breakage reversals, voids, duplicate event IDs and unsupported income claims."
      },
      {
        "name": "payout-cash-cutoff",
        "description": "Reconcile a payout to split bank deposits and combined remittances at a close and at a later cutoff. Isolate cash in transit, delayed debits, deposit replays and unexplained bank amounts."
      },
      {
        "name": "payout-fee-bridge",
        "description": "Explain marketplace settlement deductions by recomputing commissions, refund fee credits, retained clawbacks, chargeback wins, batch charges and rolling reserve changes from signed source evidence."
      },
      {
        "name": "settlement-evidence-handoff",
        "description": "Prepare a bookkeeper handoff from an existing close packet. Verify row conservation, original scope, remittance coverage, held records, source citations and non-posting limits before manual sign-off."
      }
    ],
    "counts": {
      "skills": 5,
      "tools": 8,
      "evals": 14,
      "scenarios": 14,
      "assertions": 778
    },
    "specialNotices": [
      {
        "kind": "overlap",
        "badge": "Shared across 2 suites",
        "text": "Included in both the Commerce & Wholesale Operations Suite and the Finance, Bookkeeping & Cloud Cost Suite as the E-Commerce & Marketplace Payout Reconciliation Kit."
      }
    ],
    "freeSample": {
      "name": "The transfer is still inside its window",
      "checkedResult": "1 of 5 records held",
      "intake": 5,
      "accepted": 4,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/reserve_rollforward.csv",
        "preview/settlement_to_bank.csv"
      ],
      "filename": "B05-ecommerce-payout-exception-workpapers-FREE-SAMPLE.zip",
      "publicPath": "/samples/B05-ecommerce-payout-exception-workpapers-FREE-SAMPLE.zip",
      "bytes": 10291,
      "archiveMembers": 6,
      "sha256": "54e13e4f0664917386e098d59ce1a01f9962b86f33cb5566339b21be54c00642"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Payout-to-bank deposit reconciliation",
      "Rolling reserve & holdback tracker",
      "Order-level fee & refund audit",
      "Bookkeeper checklist for missing payouts"
    ],
    "cardSampleTeaser": "Test a payout check that distinguishes a normal in-transit bank transfer from a genuinely missing deposit."
  },
  {
    "id": "B06",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Accounts Payable, Vendor Statement & Month-End Close Desk",
    "slug": "ap-ar-close-workpaper-desk",
    "stageId": "operations",
    "stageLabel": "Commerce, finance & operations",
    "pricesUsd": {
      "internal": 59,
      "agency": 149
    },
    "members": [],
    "includedInSuites": [
      "C02"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Close the books faster at month-end by checking vendor statements, unapplied credits, billable hours, and spreadsheet formulas against raw invoices. Catches hardcoded numbers hiding behind right-looking subtotals before your controller signs off.",
    "description": "Reconcile vendor statements and split credit memos, age receivables and broken promises, assemble hourly, retainer and change-order billing backup, and identify overwritten totals in local XLSX files for a month-end evidence review.",
    "buyer": "Bookkeepers, studio operations leads, fractional finance teams and agencies preparing a documented close for human review.",
    "reviewOwner": "Finance approves credits, billability and closing entries. Never post, invoice or contact a debtor from this review.",
    "limits": [
      "One business, one period and one two-decimal currency per run. Use USD, CAD, AUD, NZD, GBP or EUR and normalize to integer cents. Supply complete open-item history and distinct row identities.",
      "Input is structured JSON or the supplied CSV profile plus optional XLSX cell maps. Statements, receipts and approvals need prior transcription and human verification. The tool cannot discover documents omitted from both sides.",
      "The workbook review monitors designated numeric cells against an independent control map. It supports ordinary same-sheet arithmetic, rectangular SUM ranges and ROUND. It does not execute workbook formulas, macros, links or refreshes.",
      "Retainers use one prior lot, one current grant and a whole-minute carry cap. Fixed scope changes are separate from variable work. Use human review for different expiry rules, tax, foreign exchange or complex contract interpretation.",
      "No journal entries, invoices, payments, collection messages, compensation decisions, audit opinions or professional sign-offs are issued."
    ],
    "deliverables": [
      {
        "file": "close_brief.md",
        "description": "Coverage by workstream, accepted and held counts, signed differences, internal follow-up amounts, project totals and specific requests for evidence."
      },
      {
        "file": "vendor_summary.csv",
        "description": "Signed supplier and ledger balances, count of differing documents, positive unused credit and hold reasons for each vendor."
      },
      {
        "file": "vendor_open.csv",
        "description": "Open-item match by vendor, type and reference, with original amount, cash, total allocations, signed variance and both sets of citations."
      },
      {
        "file": "credit_trace.csv",
        "description": "One row per credit application showing the shared memo ceiling, cumulative use, remaining invoice and credit, and linked records."
      },
      {
        "file": "ar_aging.csv",
        "description": "Five aging bands, open principal, disputes and credit balances with included row IDs for reconciliation."
      },
      {
        "file": "ar_queue.csv",
        "description": "Internal review queue with owner, days from due, current and missed promises, uncovered principal, route and source rows."
      },
      {
        "file": "hours.csv",
        "description": "Service time, billability, selected dated rate and independently rounded line amount for each timer."
      },
      {
        "file": "retainer.csv",
        "description": "Prior and current minutes consumed, expiries, closing credit, next commitment, authorized and uncovered excess by agreement."
      },
      {
        "file": "changes.csv",
        "description": "Revision and acceptance history distilled to approved value, pending movement, previous billing, deposit coverage and supported remainder."
      },
      {
        "file": "expenses.csv",
        "description": "Gross, personal and business amounts compared with receipt evidence and project cap."
      },
      {
        "file": "invoice_backup.csv",
        "description": "Incremental project backup split into hourly, retainer, fixed changes and expenses with held project amounts withheld."
      },
      {
        "file": "financial_controls.csv",
        "description": "Optional commission carry, holdback and draft differences alongside grant exposure and category match checks."
      },
      {
        "file": "cell_checks.csv",
        "description": "Monitored assumptions, expected and observed formulas, stored values, differences, sensitivity probes and source cells."
      },
      {
        "file": "workbook_audit.md",
        "description": "Workbook and control-map digests, assumption evidence, overridden cells, affected dependencies, project comparison and recheck steps."
      }
    ],
    "modules": [
      {
        "name": "close-plan-controls",
        "description": "Rebuild marginal commissions with carry and minimums or check award categories for encumbrances, match shortfalls and pending transfers."
      },
      {
        "name": "close-promise-aging",
        "description": "Age unpaid business invoices, respect account pauses and distinguish live promises, missed commitments and disputed amounts in an internal follow-up queue."
      },
      {
        "name": "close-retainer-backup",
        "description": "Assemble project invoice backup from dated hourly rates, retainer minutes, revised change orders, deposits and receipt evidence while withholding unsupported charges."
      },
      {
        "name": "close-vendor-credit",
        "description": "Rebuild a vendor statement, reconcile open bills and trace split credit applications across invoice balances without double-counting unused credit."
      },
      {
        "name": "close-workbook-controls",
        "description": "Inspect monitored numeric XLSX cells for frozen subtotals, stale caches and broken propagation against an independently approved assumption map."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 10,
      "evals": 13,
      "scenarios": 13,
      "assertions": 813
    },
    "specialNotices": [],
    "freeSample": {
      "name": "The subtotal still looks right",
      "checkedResult": "1 of 1 records held",
      "intake": 1,
      "accepted": 0,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/cell_checks.csv",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/workbook_audit.md"
      ],
      "filename": "B06-ap-ar-close-workpaper-desk-FREE-SAMPLE.zip",
      "publicPath": "/samples/B06-ap-ar-close-workpaper-desk-FREE-SAMPLE.zip",
      "bytes": 14484,
      "archiveMembers": 6,
      "sha256": "41904be1efd42834ddb50ef6eb1a63f06accf6a76c8c4c0dfdf358604ccd58e7"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Vendor statement & open-credit tie-out",
      "Overdue receivables follow-up queue",
      "Spreadsheet formula & paste audit",
      "Month-end close exceptions summary"
    ],
    "cardSampleTeaser": "Test a workbook where a pasted subtotal looks right on the surface while two underlying invoices disagree."
  },
  {
    "id": "B07",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Cloud & AI Cost Attribution Analyst",
    "slug": "cloud-finops-ai-cost-attribution",
    "stageId": "operations",
    "stageLabel": "Commerce, finance & operations",
    "pricesUsd": {
      "internal": 79,
      "agency": 199
    },
    "members": [],
    "includedInSuites": [
      "C02"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Break down cloud and AI model bills by product feature, customer tenant, and engineering team. Shows how retry storms inflate API costs, uncovers forgotten storage snapshots, and tests whether a committed-spend discount actually saves money.",
    "description": "Reconcile cloud and model charges to a payer export, attribute signed costs and token use to tenants and teams, audit hidden object versions and multipart uploads, compare AI routes and batch limits, and test commitment and cold-tier economics.",
    "buyer": "Cloud cost analysts, platform leads and service agencies reviewing a closed billing period with exported usage and cost records.",
    "reviewOwner": "Finance and service owners authorize allocation rules, contracts and retention changes. No live cloud operation or chargeback is authorized.",
    "limits": [
      "Use one closed service month and one currency per packet. Supply an independent count and invoice total, explicit allocation shares, and the applicable rates. The tools accept documented JSON and a normalized CSV import.",
      "Model invoices need a full attempt chain per request on one charge line, with fresh, cached and output token counts. Reconcile separate fees, credits and adjustments on their own lines. Fixed contract and job fees require whole currency minor units.",
      "Usage checks cover a single monthly graduated meter group per line. Reconcile split pools, proration and changing tariffs separately. Seat projections depend on owner-confirmed assignments, annual rates and release approvals.",
      "Inventory evidence is a snapshot. Projections require buyer-provided prices, timing, retention, rate-card and workload assumptions. No live provider price lookup or guaranteed savings.",
      "No provider connection, cost posting, object deletion, access change, model dispatch, procurement commitment, tax treatment or professional approval. The payer and workload owners review every proposed action."
    ],
    "deliverables": [
      {
        "file": "chargeback.csv",
        "description": "Signed attribution by export line, tenant and team, with basis, residual minor unit, measured tokens, source evidence and hold status."
      },
      {
        "file": "tenant_team.csv",
        "description": "Reconciled cost destinations with cloud and AI subtotals, net held amount, token classes and an explicit UNALLOCATED_SHARED bucket."
      },
      {
        "file": "reconciliation.json",
        "description": "Payer controls, export residual, invoice gap, per-bucket totals and cited line-level schedules for billing, token metering, storage, commitments, graduated usage and seat renewal."
      },
      {
        "file": "token_audit.csv",
        "description": "Billed invocation trace with initial calls, retries, escalations and class-specific costs at the supplied model rates."
      },
      {
        "file": "contract_margin.csv",
        "description": "Fixed-fee contribution after all model calls, support and direct costs, with the minimum fee for the target margin."
      },
      {
        "file": "route_comparison.csv",
        "description": "Matched small-only, large-only and routed trial costs alongside manual capacity, coverage, automated errors and projected contribution."
      },
      {
        "file": "routing_trace.csv",
        "description": "Per-case evidence of model paths, paid attempts, handoffs and marginal costs."
      },
      {
        "file": "batch_windows.csv",
        "description": "Whole-cycle capacity, minimum workers, retry shortfall, optional memory gates and independent job margin."
      },
      {
        "file": "storage_audit.csv",
        "description": "Per-object version, marker and incomplete-upload exposure, with ownership exclusions and a separate review population."
      },
      {
        "file": "commitments.csv",
        "description": "Demand-block coverage, paid idle capacity, spillover, utilization threshold and signed period savings."
      },
      {
        "file": "cold_crossover.csv",
        "description": "Restore limit, remaining storage obligations, byte floors, minimum days, retrieval crossover and adverse-read comparison."
      },
      {
        "file": "review_brief.md",
        "description": "Payer-facing reconciliation, exclusions, model cost findings, compute and cold-storage recommendations, renewal planning dates and human review actions."
      }
    ],
    "modules": [
      {
        "name": "finops-chargeback",
        "description": "Reconcile a signed payer export, assign approved tenant and team charges, preserve uncovered NAT and egress, and diagnose repeated or overlapping claims."
      },
      {
        "name": "finops-commitment-crossover",
        "description": "Check hourly compute coverage and idle cost, compare a cold-storage move with staying, and find the retrieval boundary under minimum days and recovery requirements."
      },
      {
        "name": "finops-inference-margin",
        "description": "Audit paid model attempts, cached input and escalation charges, reconcile invocation controls and calculate a fixed-fee margin with a rounded-up target quote."
      },
      {
        "name": "finops-meter-renewal",
        "description": "Reconcile graduated event charges, detect offsetting base and usage errors, and plan approved seat renewals with idle controls, pack rounding and notice dates."
      },
      {
        "name": "finops-model-window",
        "description": "Compare small-only, large-only and routed policies on paired evidence, then check batch timing, retries, cache headroom, worker costs and human review capacity."
      },
      {
        "name": "finops-storage-exposure",
        "description": "Audit noncurrent object versions, current and past delete markers, abandoned multipart uploads and active recovery exclusions against independent snapshot controls."
      }
    ],
    "counts": {
      "skills": 7,
      "tools": 11,
      "evals": 19,
      "scenarios": 19,
      "assertions": 1078
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Untagged network and partially attributed egress",
      "checkedResult": "2 of 2 records held",
      "intake": 2,
      "accepted": 0,
      "held": 2,
      "files": [
        "README.md",
        "case/input.json",
        "preview/chargeback.csv",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/tenant_team.csv"
      ],
      "filename": "B07-cloud-finops-ai-cost-attribution-FREE-SAMPLE.zip",
      "publicPath": "/samples/B07-cloud-finops-ai-cost-attribution-FREE-SAMPLE.zip",
      "bytes": 8283,
      "archiveMembers": 6,
      "sha256": "749c7daf6ee0f982564acee56d655520485379a70c66a16b4e82109ec9562fd5"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Team & customer cost attribution table",
      "AI token & retry-waste breakdown",
      "Hidden storage & egress cost audit",
      "Reserved-commitment savings check"
    ],
    "cardSampleTeaser": "Test a cloud billing export with untagged network traffic and shared data-transfer charges."
  },
  {
    "id": "B08",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Subscription Revenue, Cash Runway & Stress-Testing Kit",
    "slug": "saas-unit-economics-runway-analyst",
    "stageId": "operations",
    "stageLabel": "Commerce, finance & operations",
    "pricesUsd": {
      "internal": 69,
      "agency": 169
    },
    "members": [],
    "includedInSuites": [
      "C02"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Audit subscription revenue changes, customer retention cohorts, usage-tier pricing, and cash runway scenarios. Shows exactly which upgrades, downgrades, proration rules, or SLA credits moved revenue this month - and where cash gets tight under stress.",
    "description": "Reconcile subscription monthly recurring revenue (MRR), opening-cohort retention and invoice-level movement. Use for annual plan downgrades, missing churn, trial payback, graduated versus retroactive tiers, seat proration, cash runway and SLA credit stress tests.",
    "buyer": "SaaS operators, revenue analysts and fractional finance teams checking a close, repricing usage or challenging a plan before review.",
    "reviewOwner": "Finance validates assumptions and cash scenarios. No posting, investment advice or commitment is authorized.",
    "limits": [
      "Use one two-decimal currency and one observation window per packet. Provide a complete, independently controlled account roster for retention. Consolidate eligible recurring lines into one supported term per account at each boundary.",
      "The invoice model uses whole seats, calendar-day proration, a pooled allowance and one usage breakpoint. It excludes taxes, currency conversions, stepped minimums and custom billing rules outside the stated contract.",
      "The four-sheet workbook models acquisition, binary trial outcomes and renewal recovery. Trial projections are sensitivity estimates. They cannot prove causality or validate a source experiment.",
      "The cash calendar covers the immediate outlay and up to 60 month ends. Supply cash billings, obligations, explicit shocks and dated credit terms. This is a review aid with no automated posting, billing, forecast guarantee or professional sign-off."
    ],
    "deliverables": [
      {
        "file": "mrr_bridge.csv",
        "description": "Account movement from normalized term amounts, invoice IDs, source rows, discount basis, lifecycle state and adoption signals."
      },
      {
        "file": "mrr_summary.json",
        "description": "Bridge status, scope controls, missing and unexpected accounts, held IDs and reconciled totals for new, expansion, contraction, churn, reactivation and opening-base retention."
      },
      {
        "file": "retention.csv",
        "description": "Book and acquisition-cohort views with a frozen opening denominator, gross retention, NDR, closing tie-out and cited input IDs."
      },
      {
        "file": "economics.xlsx",
        "description": "Editable overview, acquisition, trials and recovery sheets with input validation, cached formulas, downside cases and three simulation rows per model."
      },
      {
        "file": "economics.csv",
        "description": "Source-linked results for customer acquisition cost, all-in payback, trial break-even, downside impact and incremental renewal outreach."
      },
      {
        "file": "meter_audit.csv",
        "description": "Seat-day proration, pooled allowance, waived and billable usage, signed draft gap and exact evidence references."
      },
      {
        "file": "tier_boundaries.csv",
        "description": "Graduated and all-unit boundary revenue, incremental margin after unit cost and the first volume restoring the original invoice level."
      },
      {
        "file": "sla_credits.csv",
        "description": "Merged outage minutes, exclusions, availability, threshold tier, modeled service credit and remaining exposure."
      },
      {
        "file": "cash_path.csv",
        "description": "Scenario-by-month balances, inflows, payments, credits, event shocks and reserve headroom from commitment day."
      },
      {
        "file": "stress_memo.md",
        "description": "First reserve and cash crossings, minimum headroom, funded months, assumptions, cited service exposure and unresolved decisions."
      }
    ],
    "modules": [
      {
        "name": "saas-frozen-mrr",
        "description": "Audit recurring movement against a frozen roster, distinguish annual downgrades from churn and recover a defensible opening-base retention denominator."
      },
      {
        "name": "saas-meter-cliff",
        "description": "Audit seat-day proration, waivers, pooled usage and pricing cliffs for graduated and retroactive volume discounts against a local invoice draft."
      },
      {
        "name": "saas-reserve-stress",
        "description": "Model overlapping service outages, capped availability credits, immediate outlays and alternative monthly cash paths with reserve and negative-balance crossings."
      },
      {
        "name": "saas-trial-payback",
        "description": "Calculate acquisition payback, two-arm trial rollout economics and conditional renewal recovery using an editable workbook and source-linked result ledger."
      }
    ],
    "counts": {
      "skills": 5,
      "tools": 9,
      "evals": 13,
      "scenarios": 13,
      "assertions": 669
    },
    "specialNotices": [],
    "freeSample": {
      "name": "The 501st export costs more than it earns",
      "checkedResult": "1 of 1 records held",
      "intake": 1,
      "accepted": 0,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/meter_audit.csv",
        "preview/tier_boundaries.csv"
      ],
      "filename": "B08-saas-unit-economics-runway-analyst-FREE-SAMPLE.zip",
      "publicPath": "/samples/B08-saas-unit-economics-runway-analyst-FREE-SAMPLE.zip",
      "bytes": 7951,
      "archiveMembers": 6,
      "sha256": "f7172563a107b668df825ff3e78dc40c21a4f63cdd0f9c340fb6b09bebbc6ce8"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Month-over-month revenue bridge",
      "Cohort retention & churn breakdown",
      "Usage-tier & overage pricing audit",
      "Cash runway stress-test memo"
    ],
    "cardSampleTeaser": "Test a usage-pricing tier where a customer's 501st export accidentally costs you more to serve than it bills."
  },
  {
    "id": "B09",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Launch Email, Claim Verification & Deliverability Gate",
    "slug": "agency-launch-email-deliverability-gate",
    "stageId": "opening-offers",
    "stageLabel": "Best places to start",
    "pricesUsd": {
      "internal": 39,
      "agency": 99
    },
    "members": [],
    "includedInSuites": [
      "C03"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Review product launch emails and marketing sequences before anyone hits send. Verifies every factual claim and customer quote against approved proof, strips unverified claims cleanly, and checks opt-out lists and sender authentication (DMARC).",
    "description": "Draft and review a five-email launch or retention sequence with testimonial proof, opt-in and late unsubscribe checks, bounce and queued retry triage, DMARC alignment, UTM validation and sponsor makegoods.",
    "buyer": "Lifecycle marketers, email agencies, editorial leads and newsletter sponsorship operators",
    "reviewOwner": "A release owner verifies the final audience, applicable permissions and approved claims. Never send mail or override suppression.",
    "limits": [
      "Use one revision, opt-in scope, direct route and at most one sponsorship contract per packet. Prepare pseudonymous local exports and approved wording first.",
      "Only human reviewers can verify rights, eligibility, domain evidence, rendered unsubscribe controls and live cancellations. Every draft needs a fresh review before use.",
      "The offline tools do not send, retry, contact a provider, inspect DNS, resolve URLs, publish, reserve inventory or decide local compliance."
    ],
    "deliverables": [
      {
        "file": "account_brief.md",
        "description": "Shareable after internal review. Campaign revision, copy availability, audience exceptions, observation totals, sponsor exposure and named decisions without recipient tokens."
      },
      {
        "file": "email_01.md",
        "description": "Opening invitation with subject, preheader, paragraphs, tracked call to action, footer and line references. Missing essentials withhold the message."
      },
      {
        "file": "email_02.md",
        "description": "Reader problem with subject, preheader, paragraphs, tracked call to action, footer and line references. Missing essentials withhold the message."
      },
      {
        "file": "email_03.md",
        "description": "Evidence and process with subject, preheader, paragraphs, tracked call to action, footer and line references. Missing essentials withhold the message."
      },
      {
        "file": "email_04.md",
        "description": "Practical reminder with subject, preheader, paragraphs, tracked call to action, footer and line references. Missing essentials withhold the message."
      },
      {
        "file": "email_05.md",
        "description": "Retention note with subject, preheader, paragraphs, tracked call to action, footer and line references. Missing essentials withhold the message."
      },
      {
        "file": "sequence.md",
        "description": "Five-issue editorial map with relative days, audience, purpose, proof coverage, cuts and draft availability."
      },
      {
        "file": "claim_proof.csv",
        "description": "Exact retained wording, issue position, approval key, source pin, revision, SKU, edition and effective window."
      },
      {
        "file": "stripped_claims.csv",
        "description": "Rejected lines, provenance, reasons and what the editor needs to replace or retire each one."
      },
      {
        "file": "permission.csv",
        "description": "One pseudonymous decision per candidate with grant, negative evidence, late flags and merged engagement minutes."
      },
      {
        "file": "permission_history.csv",
        "description": "Every scoped grant and stop, its event and ingestion clocks, independent proof, scope and effect."
      },
      {
        "file": "gate_report.md",
        "description": "Frozen cohort, four control references, counts, time limits, exception owners and conditions for a fresh review."
      },
      {
        "file": "dmarc_alignment.csv",
        "description": "Weighted receiver rows with raw authenticated identifiers, organizational comparisons and reported alignment."
      },
      {
        "file": "alignment_totals.csv",
        "description": "Independent receiver and source splits with included, excluded, aligned, neither and review denominators."
      },
      {
        "file": "retry_review.csv",
        "description": "Per notice and destination, evidence references, replay counts, pending age, suppression and next investigation."
      },
      {
        "file": "delivery_events.csv",
        "description": "Raw event conservation and replay accounting with attempt, notice, status and event evidence pins."
      },
      {
        "file": "deliverability.md",
        "description": "Reconciled message-weighted alignment, excluded observations and delivery triage with explicit retry stops."
      },
      {
        "file": "links.csv",
        "description": "Per-issue tracking checks with proposed missing tags, approved URLs, conflicts and source references."
      },
      {
        "file": "placements.csv",
        "description": "Placement guarantee, reporting due date, proof and verified delivery with local deficits and surplus."
      },
      {
        "file": "makegoods.csv",
        "description": "One row per inventory option with eligibility, proposed assignment, forecast and uncovered obligation."
      },
      {
        "file": "sponsor_review.md",
        "description": "Per-placement or pooled reconciliation with counts, missed placements, unallocated shortfall and human approval steps."
      },
      {
        "file": "review.json",
        "description": "Machine-readable handoff with gate, revision, as-of time, totals, issue statuses, links, list counts, alignment, retry and sponsor figures."
      }
    ],
    "modules": [
      {
        "name": "campaign-links-sponsor-makegoods",
        "description": "Check campaign tracking links and UTM conflicts, reconcile sponsor impression guarantees, report lag, missed placements and nonduplicated makegood inventory."
      },
      {
        "name": "dmarc-aggregate-alignment-review",
        "description": "Audit DMARC receiver aggregates using message weights, raw SPF and DKIM identifiers, strict or relaxed organizational alignment and direct-route inventory."
      },
      {
        "name": "launch-copy-proof-editor",
        "description": "Write and check five launch or retention drafts against exact phrase approvals, product edition, testimonial use rights, source pins and validity dates."
      },
      {
        "name": "opt-in-withdrawal-review",
        "description": "Reconcile pseudonymous opt-in grants, late unsubscribe and bounce events, suppression coverage, overlapping webinar attendance and human release controls."
      },
      {
        "name": "transactional-notice-queue-triage",
        "description": "Trace transactional delivery histories, duplicate receipt risks, pending queues, delayed and failed notifications, hard bounces and conflicting replay evidence."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 12,
      "evals": 10,
      "scenarios": 10,
      "assertions": 742
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Licensed quote from a different service",
      "checkedResult": "1 of 57 records held",
      "intake": 57,
      "accepted": 56,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/email_03.md",
        "preview/holds.csv",
        "preview/stripped_claims.csv"
      ],
      "filename": "B09-agency-launch-email-deliverability-gate-FREE-SAMPLE.zip",
      "publicPath": "/samples/B09-agency-launch-email-deliverability-gate-FREE-SAMPLE.zip",
      "bytes": 66599,
      "archiveMembers": 6,
      "sha256": "d03d8d0ece065784b2e0485811224e3e6fee67c2a4aab9057f054d8dcf966260"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "5-email launch sequence with source links",
      "Log of unverified claims removed",
      "Opt-out & email authentication check",
      "Sponsor placement & broken-link audit"
    ],
    "cardSampleTeaser": "Test a launch email that borrows a glowing customer quote approved for a different service."
  },
  {
    "id": "B10",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Website Migration, Redirect & Search Visibility Auditor",
    "slug": "technical-seo-migration-release-auditor",
    "stageId": "client-work",
    "stageLabel": "Client delivery & agencies",
    "pricesUsd": {
      "internal": 49,
      "agency": 119
    },
    "members": [],
    "includedInSuites": [
      "C03"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Protect search traffic during a website redesign or platform migration. Builds an exact 301 redirect map, flags lazy 'redirect everything to the homepage' traps, compares raw server HTML against the rendered page, and checks sitemap limits before launch.",
    "description": "Audit website migrations from local captures when a team needs an ID-matched 301 map, retired product decisions, service-area and facet gates, hreflang returns, sitemap byte limits or JavaScript hydration parity.",
    "buyer": "Website migration leads, search specialists, ecommerce migration teams, content operations and agency release managers",
    "reviewOwner": "Merchandising and search owners approve mappings and deployment. Keep changes local.",
    "limits": [
      "Offline evidence only. Supply approved inventories, observed responses, two HTML snapshots per page, launch evidence and UTF-8 sitemap files. The tools never crawl, render, deploy or submit URLs.",
      "Designed for one approved target origin, exact ASCII HTTPS URLs, balanced HTML, explicit self-canonical and index/follow declarations, and a single root-level index with child URL sets. Extended XML, cross-host alternates and complex rewrite patterns need a separate review.",
      "The packet cannot establish search engine behavior, ranking, real service availability, translation quality or authority to redirect. A human owner must confirm intent, delivery conditions and rollback."
    ],
    "deliverables": [
      {
        "file": "release_review.md",
        "description": "Batch decision, accepted and held populations, direct moves and retirements, exposed backlinks, XML headroom, repair owners and release record."
      },
      {
        "file": "redirect_301.csv",
        "description": "Single-hop review candidates tied to old and new content or variant IDs, string SKUs, observed responses, destination evidence and approval anchors."
      },
      {
        "file": "merchandising.csv",
        "description": "Retired products and split collections with competing destinations, backlink exposure, disposition, rationale and accountable approval."
      },
      {
        "file": "redirect_trace.csv",
        "description": "Proposed and observed path walks with hop count, terminal address, loop and query-loss flags, and first-response source."
      },
      {
        "file": "service_areas.csv",
        "description": "Coverage age, capacity, hub links, handoff and local evidence by district."
      },
      {
        "file": "facet_budget.csv",
        "description": "Filter identity, inventory hits, pagination, demand, observed requests and release-wide budget comparisons."
      },
      {
        "file": "hreflang.csv",
        "description": "Expected, observed and reverse targets for every language edge in both capture stages, with line references."
      },
      {
        "file": "sitemap_report.json",
        "description": "Inventory totals and per-partition format, raw SHA-256, uncompressed bytes, entry counts, signed headroom, structural findings and final status."
      },
      {
        "file": "sitemap_entries.csv",
        "description": "Indexed children and page locations with XML ordinals, declared and expected dates, frequency and exceptions."
      },
      {
        "file": "dom_diff.csv",
        "description": "Field-level pre-render and post-render values for head metadata, titles, headings, links, language, main-text fingerprints and token differences."
      },
      {
        "file": "page_evidence.json",
        "description": "Build and policy pins, per-capture SHA-256, token and link counts, area similarity pairs, matching products and optional upstream identity scope."
      },
      {
        "file": "launch_checks.csv",
        "description": "Localized asset variant and controlled event journey findings without event property values."
      },
      {
        "file": "scope.csv",
        "description": "Exact count and source reconciliation for planned versus supplied legacy addresses, pages, files and required checks."
      }
    ],
    "modules": [
      {
        "name": "dom-locale-parity",
        "description": "Compare original and hydrated HTML, detect missing canonical or robots tags, trace important content and links, and verify every hreflang return and fallback."
      },
      {
        "name": "launch-proof-review",
        "description": "Check localized image slots, alt policy and typed synthetic event journeys before reviewing a migration release or its rollback."
      },
      {
        "name": "redirect-intent-review",
        "description": "Map legacy product or content IDs to exact one-hop 301 candidates, ingest a B01 crosswalk, and route discontinued products or split collections to merchandising."
      },
      {
        "name": "service-facet-gates",
        "description": "Evaluate service-area coverage and near-duplicate pages, calculate product matches and pagination, and test aggregate faceted crawl allocations."
      },
      {
        "name": "sitemap-byte-audit",
        "description": "Measure real XML and gzip sitemap exports, test URL and index limits, locate coverage omissions, and repartition approved URL and lastmod rows offline."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 12,
      "evals": 19,
      "scenarios": 19,
      "assertions": 1072
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Many former pages converge on the home page",
      "checkedResult": "1 of 6 records held",
      "intake": 6,
      "accepted": 5,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/merchandising.csv",
        "preview/release_review.md"
      ],
      "filename": "B10-technical-seo-migration-release-auditor-FREE-SAMPLE.zip",
      "publicPath": "/samples/B10-technical-seo-migration-release-auditor-FREE-SAMPLE.zip",
      "bytes": 15242,
      "archiveMembers": 6,
      "sha256": "fc34ef404bbd5d66e8840f341fedd370543c9030966d6adb1aad32751e1c1a67"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Page-by-page 301 redirect map",
      "Retired product & split-category queue",
      "Server HTML vs. browser render check",
      "Sitemap size & language-tag audit"
    ],
    "cardSampleTeaser": "Test a site migration plan where dozens of old product URLs are mistakenly dumped onto the homepage."
  },
  {
    "id": "B11",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Proposal Operations, Bid Amendment & Scope Compliance Desk",
    "slug": "proposal-bid-amendment-compliance-desk",
    "stageId": "opening-offers",
    "stageLabel": "Best places to start",
    "pricesUsd": {
      "internal": 79,
      "agency": 199
    },
    "members": [],
    "includedInSuites": [
      "C03"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Stay on top of high-stakes RFPs and contract bids when agencies issue last-minute amendments. Compares old and new solicitation PDFs/docs page by page, spots earlier deadlines or new insurance exhibits hidden under unchanged headings, and tracks missing signatures.",
    "description": "Compare bid and solicitation amendments, trace renumbered duties, build a cited proposal compliance matrix, verify required exhibits, walkthroughs and closing time zones, and test agency or trade scope, capacity and supplier quotes.",
    "buyer": "Proposal managers, bid coordinators, facilities contractors, creative agencies and estimators working from an authorized set of issued documents.",
    "reviewOwner": "The named bid lead verifies amendments, representations and deadlines. No signature, legal determination or submission is authorized.",
    "limits": [
      "One tender and one dated snapshot per run. Supply an indexed transcription, a reviewed obligation crosswalk, explicit UTC offset windows and evidence references. An optional text check compares page extracts. The tools do not read PDFs, discover missing amendments or authenticate records.",
      "The lead confirms processing permission and each authoritative source. Keep restricted material out. The packet never writes attestations, signs, submits, forecasts awards or gives legal advice.",
      "Use whole-minute clocks and independent USD planning worksheets. Reserve each resource pool separately. The schedule checks dependencies and serial open work by owner. Actual multi-owner staffing and calendar feasibility need confirmation.",
      "A separate local award-watch utility records published dates and check reminders. It cannot monitor notices, infer renewals or update a live calendar."
    ],
    "deliverables": [
      {
        "file": "bid_review.md",
        "description": "A lead briefing with changed duties, paired citations, timing margin, routed questions, estimator checks and the outstanding human decision."
      },
      {
        "file": "change_log.csv",
        "description": "Every source occurrence with before and after wording, exact page and section links, duty key, change class, time difference and authority status."
      },
      {
        "file": "compliance_matrix.csv",
        "description": "One line per stable duty with history, current response owner, outline section, dependencies reflected in required status, proof, blockers and next step."
      },
      {
        "file": "document_register.csv",
        "description": "Issue and effective sequence, previous document, coverage counts, acknowledgment keys and authority exceptions."
      },
      {
        "file": "deadline_board.csv",
        "description": "Printed clock, precise issuer-selected quote and offset, zone evidence, UTC minute and status for each original, revised or disputed event."
      },
      {
        "file": "evidence_plan.csv",
        "description": "Current artifacts with owner, dependencies, timing, first issue, prerequisite event, filing margin, evidence revision, reviewer, validity and unresolved checks."
      },
      {
        "file": "readiness.json",
        "description": "Review route, lead, UTC close, handoff, critical path, serial owner loads, controlling time bound, reserve, counts, changes, open checks and authorization limits."
      },
      {
        "file": "scope_review.csv",
        "description": "Per-scope resource reservations, modeled effort, capacity, headroom in cents, missing inputs and estimator holds."
      },
      {
        "file": "agency_work.csv",
        "description": "Creative quantity, base effort, upstream art, missing specifications, net working days, revision effort and total labor cost."
      },
      {
        "file": "trade_tasks.csv",
        "description": "Work per pass, elapsed minutes against each access window, monthly direct costs, fee by task, cushion and peak crew minutes."
      },
      {
        "file": "language_quote.csv",
        "description": "Source count reconciliation, weighted words, rate, reuse adjustment, minimum, hourly return and supplement needed."
      },
      {
        "file": "print_options.csv",
        "description": "Flat stock and fold checks, grid yields, allowed rotation, overage, sheets and face capacity for each alternative."
      },
      {
        "file": "quote_matrix.csv",
        "description": "Supplier basis, exact volume, timing, firm period, like-for-like difference to the lowest eligible total and exclusion reasons."
      }
    ],
    "modules": [
      {
        "name": "bid-amendment-crosswalk",
        "description": "Compare original tender and amendment pages by stable obligation, isolate renumbering, document explicit additions and deletions, and stop on conflicting issue dates."
      },
      {
        "name": "bid-deadline-review",
        "description": "Check a mandatory walkthrough, filing deadline, submission close and reserve across dated UTC offset windows, repeated local clocks and changed amendment times."
      },
      {
        "name": "bid-evidence-owners",
        "description": "Assign response sections and owners, validate current attachments and signed records, promote required dependencies and recheck stale upstream work before bid-lead review."
      },
      {
        "name": "bid-quote-proof",
        "description": "Verify print layouts and RFQ quantity alternatives, compare supplier prices only on identical terms and exclude stale, undersized or unsupported offers."
      },
      {
        "name": "bid-scope-capacity",
        "description": "Review agency production effort, trade service passes, peak crew coverage and weighted language pricing against confirmed briefs, resource reservations and recovery floors."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 10,
      "evals": 28,
      "scenarios": 28,
      "assertions": 1663
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Same heading conceals time and exhibit",
      "checkedResult": "2 of 8 records held",
      "intake": 8,
      "accepted": 6,
      "held": 2,
      "files": [
        "README.md",
        "case/input.json",
        "preview/bid_review.md",
        "preview/change_log.csv",
        "preview/decisions.csv",
        "preview/holds.csv"
      ],
      "filename": "B11-proposal-bid-amendment-compliance-desk-FREE-SAMPLE.zip",
      "publicPath": "/samples/B11-proposal-bid-amendment-compliance-desk-FREE-SAMPLE.zip",
      "bytes": 22187,
      "archiveMembers": 6,
      "sha256": "bdcbedd5d55145b24433daf5b42fc76b31722be5819d15e8eba8c2e95bd33faa"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Amendment-by-amendment change log",
      "Full requirement & owner matrix",
      "Countdown board for forms & signatures",
      "Submission-blocker readiness report"
    ],
    "cardSampleTeaser": "Test a two-amendment city bid where an unchanged heading quietly adds an insurance certificate and moves the deadline up 3.5 hours."
  },
  {
    "id": "B12",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Client Workbooks, Workshop Kits & Consulting Deliverables",
    "slug": "client-workbooks-consulting-reporting-kit",
    "stageId": "client-work",
    "stageLabel": "Client delivery & agencies",
    "pricesUsd": {
      "internal": 49,
      "agency": 119
    },
    "members": [],
    "includedInSuites": [
      "C03"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Turn raw client operational data into clean executive briefings and live workshop materials. Adjusts comparisons for calendar quirks (like a 28-day February vs. 31-day January) and keeps facilitator answer keys strictly separate from participant handouts.",
    "description": "Build branded editable participant workbooks and practice cards, isolate facilitator answers, inspect monthly metric claims and calendar effects, and reconcile client onboarding, studio capacity and retainer burn.",
    "buyer": "Consultants, agency account leads and workshop producers who prepare recurring client reviews and run practice sessions.",
    "reviewOwner": "The facilitator holds the scoring key separately. The client lead approves externally shared copy and interpreted metrics.",
    "limits": [
      "Each run covers one project. Include at most one workshop edition with one to eight fictional cases, two turns per case and three choices per turn. Each turn has one zero, one partial and one complete response. The editable Word files use text branding and a choice of three accessible dark accents.",
      "Two distinct recorded reviewers are required for the workshop. The checker verifies supplied marks, bound content and exact generated bytes. It cannot authenticate reviewers, guarantee free-text neutrality or approve arbitrary edited exports. Visually inspect each edition in the intended reader.",
      "Monthly comparisons require consecutive full calendar months, matching scope and measure definition, whole counts and a fixed conversion window. Aggregate files do not establish participant identity, cause, statistical significance or source completeness.",
      "Service estimates use whole minutes, one carry expiry, an hourly rate in minor currency units, and a straight-line pace scenario. Staffing and seat proposals are separate. No customer communication, billing, external booking or policy approval is automated."
    ],
    "deliverables": [
      {
        "file": "participant/workbook.docx",
        "description": "Editable branded policy reference, pair notes and one response sheet per case with separate spaces for both decisions and reflection."
      },
      {
        "file": "participant/practice_cards.docx",
        "description": "One two-turn practice card per case with a situation, updated information and three unscored alternatives for each turn."
      },
      {
        "file": "facilitator/guide.md",
        "description": "Private rehearsal plan, setup, timings, rule-linked reasoning, coaching prompts and checks for changes to the policy."
      },
      {
        "file": "facilitator/answer_key.csv",
        "description": "Restricted case, turn and choice ledger with practice points, rule, explanation and source pointer."
      },
      {
        "file": "facilitator/proof_log.csv",
        "description": "Reviewer and edition history, latest decision, exact proof binding and mark agreement."
      },
      {
        "file": "export_audit.csv",
        "description": "Participant export status, files, edition, byte counts, hashes, checked package parts and private phrase matches."
      },
      {
        "file": "monthly_report.md",
        "description": "Claim-by-claim monthly review citing measured totals, calendar days, eligibility, rate changes, approved adjustments and unexplained movement."
      },
      {
        "file": "metric_bridge.csv",
        "description": "Full earlier and later month bases, additive calendar, exposure and performance components, printed precision, residuals and draft checks."
      },
      {
        "file": "variance_register.csv",
        "description": "Driver-by-driver amounts, authority, acceptance, exclusions and source locations."
      },
      {
        "file": "onboarding.csv",
        "description": "Current and required asset revisions, prerequisite pins, blocked work, owner and next action."
      },
      {
        "file": "burn_schedule.csv",
        "description": "Dated allocation of actual work, protected bookings and estimated extra demand to carry, fresh minutes and gaps."
      },
      {
        "file": "retainer_status.csv",
        "description": "Recorded and projected coverage, carry expiry, first shortfall, total gap, estimated cost and eligible fresh carry."
      },
      {
        "file": "capacity.csv",
        "description": "Weekly sellable and booked hours, weighted and full-demand room, shortage flags and largest-account delay sensitivity."
      },
      {
        "file": "proposal_review.csv",
        "description": "Opportunity, owner coverage, partner status, stage decision, proposed minutes, chance and included hours at weighted and full demand."
      },
      {
        "file": "seat_plan.csv",
        "description": "Anonymous proposed seats, conflict and prerequisite reasons and waiting order."
      },
      {
        "file": "status_brief.md",
        "description": "Source-linked readiness, retainer pressure, forecast caveats and weekly staffing room for owner review."
      }
    ],
    "modules": [
      {
        "name": "client-calendar-bridge",
        "description": "Check unequal month lengths, conversion denominators, unsupported explanations and recurring client metric claims against supplied CSV records."
      },
      {
        "name": "client-onboarding-seats",
        "description": "Check kickoff prerequisites, stale asset approvals, workshop capacity, busy intervals and waiting positions before scheduling."
      },
      {
        "name": "client-practice-proof",
        "description": "Build branded editable Word practice materials, verify independent marks and detect visible or hidden facilitator content before participant use."
      },
      {
        "name": "client-retainer-coverage",
        "description": "Protect dated retainer commitments, calculate first uncovered ad hoc demand and test weekly staffing under weighted proposal scenarios."
      }
    ],
    "counts": {
      "skills": 5,
      "tools": 12,
      "evals": 25,
      "scenarios": 25,
      "assertions": 1501
    },
    "specialNotices": [
      {
        "kind": "teaching-boundary",
        "badge": "Separate facilitator / instructor files",
        "text": "Workshop handoff boundary: Give participants only the reviewed workbook and practice cards. Keep source rows, facilitator materials, validation logs and review schedules with the facilitator."
      }
    ],
    "freeSample": {
      "name": "A shorter month conceals stronger daily throughput",
      "checkedResult": "1 of 1 records held",
      "intake": 1,
      "accepted": 0,
      "held": 1,
      "files": [
        "README.md",
        "case/claims.csv",
        "case/drivers.csv",
        "case/input.json",
        "case/months.csv",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/metric_bridge.csv",
        "preview/monthly_report.md"
      ],
      "filename": "B12-client-workbooks-consulting-reporting-kit-FREE-SAMPLE.zip",
      "publicPath": "/samples/B12-client-workbooks-consulting-reporting-kit-FREE-SAMPLE.zip",
      "bytes": 12617,
      "archiveMembers": 9,
      "sha256": "3e79561cf1ab2152b68bce2d224183b3e052e85cf39c99561b8d8c2edfa8e6ea"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Day-adjusted client performance brief",
      "Editable participant workshop workbook",
      "Printable team practice cards",
      "Private facilitator guide & answer key"
    ],
    "cardSampleTeaser": "Test a monthly client report where a shorter calendar month disguises an actual jump in daily output."
  },
  {
    "id": "B13",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Customer Support Escalation, Policy & Quality Coaching Kit",
    "slug": "customer-support-escalation-qa-suite",
    "stageId": "client-work",
    "stageLabel": "Client delivery & agencies",
    "pricesUsd": {
      "internal": 49,
      "agency": 119
    },
    "members": [],
    "includedInSuites": [
      "C03"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Help customer support teams handle tricky escalations, policy updates, and quality coaching without making unauthorized promises. Pinpoints which refund or warranty rule applies, budgets shift capacity, and drafts safe customer replies within agent authority.",
    "description": "Draft private customer support replies against dated policy pages, distinguish contractual first-response terms from goodwill, prepare SLA shift handoffs, escalate ticket clusters and calibrate independent quality reviews with redacted practice cards.",
    "buyer": "Support leads, service operations teams, agency account managers and quality coaches who own a reviewed policy library and work from local ticket exports.",
    "reviewOwner": "The policy owner approves any promise, refund or credit. Keep drafts and coaching material separate.",
    "limits": [
      "The operator supplies verified, anonymized facts, approved clause categories, document hashes and UTC minute intervals. The CSV adapter compares reviewed PDF bytes. It cannot transcribe pages, establish legal authority or infer facts from a conversation.",
      "English drafts cover the supplied response categories and require human approval. The desk cannot contact customers, approve money, issue service credits, assign live work or declare an incident.",
      "Plan a single snapshot for one service calendar. Recalculation after priority changes uses the latest target across the full waiting period. Roster placement is a whole-case proposal and does not guarantee a finish time.",
      "Training cards use fictional scenarios. Independent scoring, scope, panel references and permission to share results remain with the coordinator. Keep reviewer and incident records private."
    ],
    "deliverables": [
      {
        "file": "reply_drafts.md",
        "description": "One internal section per ticket with dated page citations and a bounded private customer block where permitted. Held or answered cases have no customer block."
      },
      {
        "file": "reply_register.csv",
        "description": "Customer-copy eligibility, selected support and service clauses, estimate and commitment flags by intake key."
      },
      {
        "file": "policy_trace.csv",
        "description": "Each considered clause, controlling day, replacement relationship, authority, source verification and scope decision."
      },
      {
        "file": "first_response.csv",
        "description": "Measured active and paused minutes, human response, forecast warning, deadline and route for each clock."
      },
      {
        "file": "handoff.csv",
        "description": "Outgoing owner, proposed receiver, escalation level, capacity exception, linked incident and next action for each ticket."
      },
      {
        "file": "shift_brief.md",
        "description": "Ordered internal handoff brief with ownership, timing, required checks and source rows. The outgoing owner keeps responsibility until acknowledgment."
      },
      {
        "file": "roster_load.csv",
        "description": "Prior commitments, new whole-case workload, unavailable minutes and remaining online capacity."
      },
      {
        "file": "shift_budget.csv",
        "description": "Queue closure target, active minutes, relief shifts and estimated spend in the supplied currency."
      },
      {
        "file": "ticket_windows.csv",
        "description": "Recent, prior, excluded and duplicate reports with within-run anonymous account groups and coded observations."
      },
      {
        "file": "cluster_evidence.csv",
        "description": "Complete-link symptom groups, distinct affected accounts, baseline growth, candidate open issues and review gates."
      },
      {
        "file": "incident_packet.md",
        "description": "Supervisor brief with window boundaries, linked evidence, impact limits, escalation questions and communication ownership."
      },
      {
        "file": "calibration_summary.csv",
        "description": "Panel integrity, reviewer pair counts, critical and scope exceptions, external reference gaps and exercise lookup by subject."
      },
      {
        "file": "review_pairs.csv",
        "description": "Shared rubric coverage, weighted scores, absolute score gaps and item-level disagreement for each pair and optional reference comparison."
      },
      {
        "file": "qa_discussion.csv",
        "description": "Prioritized criterion-level discussion agenda with actual marks, disputed applicability, criticality and weighted impact."
      },
      {
        "file": "exercise_cards.md",
        "description": "Shareable fictional two-decision exercises reconstructed from a fixed scenario library. Contains no intake evidence or answer key."
      },
      {
        "file": "exercise_cards.pdf",
        "description": "Print-ready learner sheets with two decisions, six choices and space to record the deciding fact and next owner. One page per distinct practice scenario."
      },
      {
        "file": "coordinator_notes.md",
        "description": "Private practice keys, 0–2 scoring examples, rationale and instructions for independent rescoring."
      }
    ],
    "modules": [
      {
        "name": "support-blind-calibration",
        "description": "Compare two to eight independent support reviewers, investigate scope and weighted disagreements and prepare redacted practice cards."
      },
      {
        "name": "support-clause-review",
        "description": "Review a custom-order exception, date a customer answer, separate goodwill from a service credit and block unsupported reply wording."
      },
      {
        "name": "support-clock-transfer",
        "description": "Measure a first human response, pause overlap, clock warning, eligible shift receiver, escalation order and relief budget."
      },
      {
        "name": "support-followup-triage",
        "description": "Review stale help content, consent and cooldown for private contact, duplicate appeals and prior response risks alongside the ticket desk."
      },
      {
        "name": "support-incident-evidence",
        "description": "Compare support symptoms over adjacent windows, detect duplicate-account inflation and prepare an internal incident escalation packet."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 15,
      "evals": 20,
      "scenarios": 20,
      "assertions": 1277
    },
    "specialNotices": [],
    "freeSample": {
      "name": "The amendment changes one class of orders",
      "checkedResult": "1 of 3 records held",
      "intake": 3,
      "accepted": 2,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/policy_trace.csv",
        "preview/reply_drafts.md"
      ],
      "filename": "B13-customer-support-escalation-qa-suite-FREE-SAMPLE.zip",
      "publicPath": "/samples/B13-customer-support-escalation-qa-suite-FREE-SAMPLE.zip",
      "bytes": 21530,
      "archiveMembers": 6,
      "sha256": "93667a05775a112781aa54782ace760ca18305ab694d83159ec99c67f497d5ee"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Policy-backed customer reply drafts",
      "Rule-precedence lookup for edge cases",
      "Shift workload & ticket surge planner",
      "Team quality-coaching practice cards"
    ],
    "cardSampleTeaser": "Test a support escalation where a recent policy addendum changes return rules for just one category of orders."
  },
  {
    "id": "B14",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Construction Handover, Property Operations & Trade Closeout Kit",
    "slug": "construction-closeout-property-ops-kit",
    "stageId": "client-work",
    "stageLabel": "Client delivery & agencies",
    "pricesUsd": {
      "internal": 79,
      "agency": 199
    },
    "members": [],
    "includedInSuites": [
      "C03"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Keep construction turnovers, equipment swaps, and property maintenance budgets organized. Verifies which manuals and warranties must be updated after a fixture model change, tracks contractor retainage on progress draws, and forecasts apartment turn schedules.",
    "description": "Reconcile trade handover requirements with approved addenda, warranties, O&M manuals and training logs, flag superseded submittals and retainage holds, rebuild progress draws and change recovery, and test apartment turn schedules, component reserves and owner-paid retrofits.",
    "buyer": "Trade contractors, document controllers, project managers, owner representatives and multifamily operations teams preparing an internal closeout review.",
    "reviewOwner": "The project manager tracks exceptions. Only the authorized professional can sign off engineering or authorize payment. Never certify work or release retainage.",
    "limits": [
      "One project, reporting date and two-decimal currency per run. The controller provides complete issue histories, typed cover fields, authority records and source citations. Original PDFs require human review.",
      "Each approved issue supplies a complete requirement list for one trade and asset. The optional local binder checks portable PDF or text filenames and SHA-256 digests. It cannot certify content, signatures or technical adequacy.",
      "The commercial worksheet covers cumulative line values, additive changes and one new release request per line. Separate deductions, complex retention rules, tax, disputes and payment authority require human review.",
      "Calendar-day turn forecasts use finish-to-start dependencies and one rush delivery per unit. They flag shared crew conflicts and never book or automatically level crews.",
      "Reserve results cover one replacement per component without investment returns. Energy and demand screens are separate estimates. They do not establish engineering performance, financing suitability or eligible households.",
      "No engineering sign-off, site acceptance, payment certification, retainage release, occupancy decision, client contact or live dispatch is performed."
    ],
    "deliverables": [
      {
        "file": "handover.html",
        "description": "Printable offline index linking each selected file to its issue, covered model, version, digest and source references, with an owner request table."
      },
      {
        "file": "turnover_index.csv",
        "description": "One row per requirement under a controlling trade and asset revision. Includes the addendum, model, owner, indexed file or reason for withholding it."
      },
      {
        "file": "register.csv",
        "description": "File-level inventory of indexed, archived and quarantined versions with cover fields, acceptance evidence and digests."
      },
      {
        "file": "issue_history.csv",
        "description": "Approved revision history and excluded or unresolved issues with authority references."
      },
      {
        "file": "prerequisites.csv",
        "description": "Punch, inspection, technical and other closeout states, recorded role and internal route."
      },
      {
        "file": "gaps.csv",
        "description": "Consolidated correction list with project, trade, owner, due date, request priority, reason, evidence and next action."
      },
      {
        "file": "progress_draw.xlsx",
        "description": "Formula-linked Review, Draw and Recovery worksheets with controlled amount comparisons, editable cost scenarios, fixed evidence status and held proposals."
      },
      {
        "file": "draw.csv",
        "description": "Schedule allocation bridge from approved changes to counted work, eligible stock, gross retention, historical release, net certification, proposed amount and required evidence."
      },
      {
        "file": "change_recovery.csv",
        "description": "Additive change costs, price needed at margin, quoted shortfall, approvals, prior billing, remaining recovery and excess billing."
      },
      {
        "file": "forecast.csv",
        "description": "Cost to complete, margin, unit-weighted earned value, budget variance and weekly staffing gap by schedule line."
      },
      {
        "file": "turn_path.csv",
        "description": "Task-level early and late dates in elapsed days, total and free float, critical drivers, alternate delivery timing and crew conflicts."
      },
      {
        "file": "turns.csv",
        "description": "Per-unit baseline and rush readiness dates, critical sequences, target delays, modeled rent exposure and benefit after fees."
      },
      {
        "file": "component_reserves.csv",
        "description": "Installed value, inflated target, earmarked cash, future deposits and shortfalls for each next replacement."
      },
      {
        "file": "reserve_events.csv",
        "description": "Funding rollforward at each due month with blocked shortfalls, ring-fenced surpluses and unassigned cash."
      },
      {
        "file": "retrofit.csv",
        "description": "Annual kWh and bill savings, signed maintenance adjustment, verified net cost, simple payback and life surplus per measure."
      },
      {
        "file": "peak_shift.csv",
        "description": "Monthly source, destination and floor effects on billed peak and net avoided demand charge."
      },
      {
        "file": "county_context.csv",
        "description": "Optional five-digit county comparison with mechanical trade share and lower and upper overlap counts for the supplied housing totals."
      },
      {
        "file": "owner_brief.md",
        "description": "Coverage, dated observations, owner correction requests, internal technical routing, property exceptions and next review steps."
      }
    ],
    "modules": [
      {
        "name": "component-reserve-review",
        "description": "Reconcile earmarked cash and recurring deposits to a shared pool, model quote escalation and identify immediate replacement shortfalls."
      },
      {
        "name": "property-energy-screen",
        "description": "Screen owner-paid electricity measures for overlapping savings, funding caps, nonpositive benefits and higher destination peaks."
      },
      {
        "name": "trade-draw-controls",
        "description": "Rebuild a schedule of values, hold premature retainage requests and compare change recovery, direct costs and earned progress."
      },
      {
        "name": "trade-issue-register",
        "description": "Index trade-specific warranties, O&M manuals, drawings and training records by approved revision, model and source digest."
      },
      {
        "name": "unit-turn-network",
        "description": "Recalculate a finish-to-start unit schedule, identify critical activities, compare rush delivery and flag shared crew conflicts."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 14,
      "evals": 15,
      "scenarios": 15,
      "assertions": 1086
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Earlier warranty after a model swap",
      "checkedResult": "2 of 6 records held",
      "intake": 6,
      "accepted": 4,
      "held": 2,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/gaps.csv",
        "preview/handover.html",
        "preview/holds.csv"
      ],
      "filename": "B14-construction-closeout-property-ops-kit-FREE-SAMPLE.zip",
      "publicPath": "/samples/B14-construction-closeout-property-ops-kit-FREE-SAMPLE.zip",
      "bytes": 18010,
      "archiveMembers": 6,
      "sha256": "f54e48afdc0c6e609d2be9c1e9cfc600468d763481c2ee4aad236a11b8cc20d8"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Building handover & warranty checklist",
      "Contractor progress-draw & retainage sheet",
      "Unit turnover & maintenance reserve plan",
      "Owner summary of open punch-list gaps"
    ],
    "cardSampleTeaser": "Test a closeout packet where an equipment substitution quietly shortens the warranty window."
  },
  {
    "id": "B15",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Framework, Interface & Multi-Repository Migration Kit",
    "slug": "release-api-migration-architect",
    "stageId": "engineering",
    "stageLabel": "Software & AI engineering",
    "pricesUsd": {
      "internal": 49,
      "agency": 119
    },
    "members": [],
    "includedInSuites": [
      "C04"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Upgrade shared libraries, APIs, and schemas across multiple repositories without breaking hidden consumers. Finds indirect callers that plain text search misses (like registries and generated SDKs), orders the rollout steps, and verifies behavior matches.",
    "description": "Plan a framework or API migration across pinned repositories, trace alias registries, generated SDKs and provider-only callers, compare same-arity writes and defaults, invalidate stale checkpoints and review adapter retirement.",
    "buyer": "SDK maintainers, application migration leads and platform teams coordinating an interface change across fixed consumer snapshots.",
    "reviewOwner": "Release owners clear migration order, rollback readiness and adapter removal. Never deploy from an evidence review.",
    "limits": [
      "Compare one flat request and response contract per review with separately supplied caller, dependency, telemetry and test evidence. Nested payloads, transport behavior, permissions and service-specific semantics require separate checks.",
      "The tool hashes supplied lock snapshots and checks explicit version sets. It does not resolve packages, crawl repositories, infer dynamic calls or run a buyer build.",
      "The executable two-integer study and Java projections are local teaching cases. Supply paired observations, independently collected suites and artifact evidence for production review.",
      "Retirement requires an independent maintainer decision. No automated merge, adapter removal, live traffic change, test execution on supplied repositories or deployment."
    ],
    "deliverables": [
      {
        "file": "impact.md",
        "description": "Release-specific compatibility brief with caller ownership, field changes, observable differences, evidence gaps and exact next actions."
      },
      {
        "file": "dependency_lock.csv",
        "description": "Current and indexed revision and lock digests, exact package targets, peer constraints and release-pair findings."
      },
      {
        "file": "caller_map.csv",
        "description": "Direct, alias, registry, generated and unindexed caller sites with complete symbol paths, provider-only witnesses, dispositions and source references."
      },
      {
        "file": "change_ledger.csv",
        "description": "Directional field changes, typed defaults, enumeration risk, explicit request moves and separately identified assumptions."
      },
      {
        "file": "compatibility.csv",
        "description": "Same consumer on its baseline, unchanged on the new contract and proposed on the new contract, including strict decoder and fallback observations."
      },
      {
        "file": "behavior_checks.csv",
        "description": "Positional, keyword and omitted-default observations comparing values, error classes, ordered external writes and multiplicity."
      },
      {
        "file": "test_log.csv",
        "description": "Historical and governing consumer test receipts, exact target stamps, adapter state, missing and failing controls."
      },
      {
        "file": "migration_order.csv",
        "description": "Prerequisite waves, affected revisions, eligible independent retest batch and retained evidence for each caller."
      },
      {
        "file": "checkpoints.json",
        "description": "Resumable plan with per-site immutable stamps, dependency closure, valid and invalidated results, missing prerequisites, global holds, next batch and a conditional retirement manifest."
      },
      {
        "file": "sunset.csv",
        "description": "Per-caller old-path activity, switch verification dates, quiet window and access findings by tier."
      },
      {
        "file": "release_checks.csv",
        "description": "Release note coverage, typed guide drift, language tokens, independent candidate review and reversal readiness."
      },
      {
        "file": "rollout.md",
        "description": "Staged exposure proposal, hold conditions, recovery owner, prior artifact, reverse caller order and review-only retirement criteria."
      },
      {
        "file": "example.patch",
        "description": "A unified diff between reviewed request fixtures. Held runs explicitly withhold the edit."
      }
    ],
    "modules": [
      {
        "name": "migration-behavior-check",
        "description": "Probe equal-arity calls for positional swaps, lost keyword bindings, changed defaults, duplicate external writes and hidden side effects."
      },
      {
        "name": "migration-caller-coverage",
        "description": "Reconcile dependency locks, peer groups, owner scans and historical provider witnesses across direct calls, registry aliases, generated clients and inaccessible consumers."
      },
      {
        "name": "migration-checkpoints",
        "description": "Order multi-repo migration tasks, produce test target digests, retain independent branches and invalidate outdated shared-library or downstream proofs."
      },
      {
        "name": "migration-contract-diff",
        "description": "Compare old and proposed API fields directionally, challenge required renames, typed defaults, unknown enum states and strict readers, and produce a reversible fixture diff."
      },
      {
        "name": "migration-java-lst",
        "description": "Review a Java method rename using declaring type, overload, padding, visitor identity, helper generation, convergence and stale-preview evidence across nine bounded studies."
      },
      {
        "name": "migration-retirement",
        "description": "Review old-path telemetry, rollout cohorts, release notes, language evidence, candidate approvals and a reversible recovery plan before proposing adapter retirement."
      }
    ],
    "counts": {
      "skills": 7,
      "tools": 14,
      "evals": 11,
      "scenarios": 11,
      "assertions": 638
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Zero direct hits conceal a registry and a stale generated SDK",
      "checkedResult": "4 of 9 records held",
      "intake": 9,
      "accepted": 5,
      "held": 4,
      "files": [
        "README.md",
        "case/input.json",
        "preview/caller_map.csv",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/migration_order.csv"
      ],
      "filename": "B15-release-api-migration-architect-FREE-SAMPLE.zip",
      "publicPath": "/samples/B15-release-api-migration-architect-FREE-SAMPLE.zip",
      "bytes": 58963,
      "archiveMembers": 6,
      "sha256": "b7c8284634ad0516f301108b83e99004531d70e96e518bb9a716399060a6c696"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Complete cross-repo caller inventory",
      "Safe step-by-step rollout order",
      "Before/after behavior compatibility log",
      "Deprecation & cleanup checklist"
    ],
    "cardSampleTeaser": "Test an API rename where grep finds zero direct callers, but a plugin registry and generated client would break in production."
  },
  {
    "id": "B16",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Verified Bug Repair, Refactoring Safety & Regression Gate",
    "slug": "verified-bug-repair-refactoring-gate",
    "stageId": "engineering",
    "stageLabel": "Software & AI engineering",
    "pricesUsd": {
      "internal": 49,
      "agency": 119
    },
    "members": [],
    "includedInSuites": [
      "C04"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Make sure a quick AI bug fix or refactor doesn't quietly break another feature. Pairs targeted bug-fix tests against full-suite behavior checks, detects unexpected side effects (like double-charging a credit), and prepares a clean rollback plan.",
    "description": "Verify a bug fix, triage a suspicious green CI run, compare refactor side effects and prepare a dry-run rollback from pinned test receipts and snapshots. Use for hidden suite regressions, flaky retries, concurrent edits or a behavior-preserving change.",
    "buyer": "Maintainers, engineering leads and agencies reviewing human or agent-generated patches before handoff.",
    "reviewOwner": "The repository owner authorizes changes. Preserve staged and unstaged human edits and keep rollback instructions dry-run only.",
    "limits": [
      "Bring a frozen test plan, actual before and candidate observations, a hypothesis with source lines, and separately captured index and worktree hashes. The gate compares your evidence. It cannot discover omitted tests or prove a root cause from a stack trace alone.",
      "Python 3.10 or later runs the offline tools. The 66 teaching examples are Python. Evidence can describe any language that supplies equivalent JSON records.",
      "No repository actions, CI jobs, patch application, rollbacks or merge approvals. Reversal advice is limited to witnessed replacements of existing tracked files. Additions, deletions, moves and conflicts stay with an owner.",
      "Exact values and ordered effects are compared without tolerances. Normalize unit-sensitive measurements before intake. Timing and runner estimates are informational."
    ],
    "deliverables": [
      {
        "file": "root_cause.md",
        "description": "Per-candidate contract, environment, reproducible command, reported divergence, competing explanation, probe observations and action list with row references."
      },
      {
        "file": "refactoring_plan.md",
        "description": "Operation, inverse, aliases, buyer checkpoints and a parallel teaching example with precise line ranges for the selected operation."
      },
      {
        "file": "observable_diff.csv",
        "description": "Behavioral comparison of baseline, repair checkpoint, expected result, final candidate and planted fault with value-versus-effect signal."
      },
      {
        "file": "manifest_audit.csv",
        "description": "One entry per candidate and distinct test with baseline, target membership, all raw attempts, citations and failure classification."
      },
      {
        "file": "regression_verdict.json",
        "description": "Packet verdict, applied=false and candidates with pins, suite coverage, observation witnesses, rollback groups, optional quantity checks, history and runner scenario."
      },
      {
        "file": "rollback_plan.md",
        "description": "Owner-review sequence and path dispositions for an exact-byte reversal dry run."
      },
      {
        "file": "rollback_paths.csv",
        "description": "Six source fingerprints per tracked or protected path, scope, disposition and predicted recovery hash without transferring code."
      },
      {
        "file": "rerun_brief.md",
        "description": "Run coverage, outstanding IDs, optional first-versus-final failure rates and monthly cost of a split test runner."
      }
    ],
    "modules": [
      {
        "name": "refactor-effects",
        "description": "Find a refactoring by catalog ID, alias or symptom, select an inverse pair and test whether a structural edit preserves return values and side effects."
      },
      {
        "name": "repair-manifest",
        "description": "Audit a claimed CI repair against the full required test plan, ordered attempt receipts, stale commits and an independent agent summary."
      },
      {
        "name": "repair-oracle",
        "description": "Localize a reported defect and construct a discriminating before-versus-candidate test with repeated observations, controls and source citations."
      },
      {
        "name": "repair-reruns",
        "description": "Quantify retry-masked build failures and compare feedback time with per-worker billing before scheduling a repair rerun."
      },
      {
        "name": "repair-rollback",
        "description": "Plan an ownership-preserving dry run of an assistant patch reversal, with separate index, worktree, worker and applied-write receipts."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 8,
      "evals": 6,
      "scenarios": 6,
      "assertions": 257
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Focused pass conceals invoice regression",
      "checkedResult": "1 of 1 records held",
      "intake": 1,
      "accepted": 0,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/manifest_audit.csv",
        "preview/regression_verdict.json"
      ],
      "filename": "B16-verified-bug-repair-refactoring-gate-FREE-SAMPLE.zip",
      "publicPath": "/samples/B16-verified-bug-repair-refactoring-gate-FREE-SAMPLE.zip",
      "bytes": 19691,
      "archiveMembers": 6,
      "sha256": "e6741256aee632e2267d608c6fb716a1a37b6352c4b051cece357eb02065c10b"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Root-cause & side-effect audit",
      "Full-suite regression check receipt",
      "Safe refactoring & rollback plan",
      "Untouched-teammate-edits verification"
    ],
    "cardSampleTeaser": "Test a patch that turns its targeted unit test green while quietly breaking invoice totals in another module."
  },
  {
    "id": "B17",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Code Review, Reviewer Calibration & Spec Compliance Auditor",
    "slug": "calibrated-pr-review-spec-auditor",
    "stageId": "engineering",
    "stageLabel": "Software & AI engineering",
    "pricesUsd": {
      "internal": 49,
      "agency": 119
    },
    "members": [],
    "includedInSuites": [
      "C04"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Bring structure to AI and human pull-request reviews. Tracks which diff chunks actually got reviewed (versus skipped on timeout), checks every spec requirement against the code change, and reconciles disagreements across multiple reviewers.",
    "description": "Calibrate pull request reviewers with precision and recall, trace renamed findings and force-pushed revisions, check Spec Kit and OpenSpec obligations against tasks, and prepare local access review and vendor data-flow evidence.",
    "buyer": "Engineering leads, maintainers, developer tooling teams and internal control owners with authorized review exports and adjudicated examples.",
    "reviewOwner": "A current commit and human reviewer approval are required before any review is posted. Preserve incomplete coverage explicitly.",
    "limits": [
      "Prepare a structured local snapshot. Supply reviewer receipts, a complete chunk list, independently judged labels, rename evidence and a fresh head check. The tools cannot collect repository data or prove the source is complete.",
      "The ratios describe the supplied population. Missing coverage, a disputed label or an empty denominator limits comparison. Any change to a confidence cutoff needs separate validation.",
      "Specification checks compare exact approved terms, task references and observed behavior. They do not parse frameworks, run application code or guarantee compliance.",
      "Use pseudonymous account records and supplier flow summaries only. Nothing connects to a provider, posts comments, merges, grants access, authorizes a supplier or issues a security opinion."
    ],
    "deliverables": [
      {
        "file": "review_brief.md",
        "description": "Revision, reviewer comparison, coverage gaps, renamed threads, human inspection list, confirmed misses, cost and specification questions."
      },
      {
        "file": "review_gate.json",
        "description": "Revision tuple, unreviewed chunks by arm, panel measures, unresolved obligations, control counts, review route and fixed no-action flags."
      },
      {
        "file": "review_receipts.csv",
        "description": "Requests, returned and rechecked heads, required mode, coverage counts, manifest digest, currency, reasons and evidence pointers."
      },
      {
        "file": "chunk_coverage.csv",
        "description": "One required or returned chunk per arm including failed, missing, duplicate, timed-out and out-of-scope evidence."
      },
      {
        "file": "provider_reports.csv",
        "description": "Observation disposition, old and current path, rule, instance, line, score, matched label and usable claim text."
      },
      {
        "file": "label_register.csv",
        "description": "Every independent judgment with identity, severity, head, conflict status and source."
      },
      {
        "file": "review_metrics.csv",
        "description": "Separate arm and union counts, severe misses, repeats, precision, recall, F1, calculation bases and interpretation."
      },
      {
        "file": "adjudication.csv",
        "description": "Each usable label by arm and union with contributing report IDs, result and paired references."
      },
      {
        "file": "thresholds.csv",
        "description": "Confidence cutoff comparison for each arm and union including distinct observations, unresolved claims and severe misses."
      },
      {
        "file": "threads.csv",
        "description": "Current issue grouping, historical move witness, contributors, retained history, false alarms and overflow after deduplication."
      },
      {
        "file": "panel_cost.csv",
        "description": "Reviewer and scorer calls, worker waves, planned tokens, estimated microdollars, usage, margins and budget exceptions."
      },
      {
        "file": "obligation_delta.csv",
        "description": "Stable criterion, change type, old and new values, rule, plan, linked tasks, scenario totals and observed code anchor."
      },
      {
        "file": "spec_controls.csv",
        "description": "Project, reference availability, intent, approval, scope, generation and orphan controls."
      },
      {
        "file": "task_trace.csv",
        "description": "Task-to-criterion links including dependencies, paths, state, revision and source locations."
      },
      {
        "file": "scenario_trace.csv",
        "description": "Required and supplied observations by criterion and scenario with missing, duplicate, stale or failed evidence."
      },
      {
        "file": "evidence_review.md",
        "description": "Restricted control-owner briefing with access decision counts, supplier queues, blockers and local follow-up."
      },
      {
        "file": "access_counts.csv",
        "description": "Independent population checks by system, account, path and roster against the frozen digest."
      },
      {
        "file": "access_accounts.csv",
        "description": "Pseudonymous owner and service status, active paths, elevated counts and account-level questions."
      },
      {
        "file": "access_grants.csv",
        "description": "One expanded path per record with role, expiry, reviewer, proposed action, decision currency, exceptions and paired sources."
      },
      {
        "file": "vendor_flows.csv",
        "description": "Purpose, data object, outward and return routes, exit path, reliance, handling tier and review queue per flow."
      },
      {
        "file": "vendor_counts.csv",
        "description": "Expected and observed totals for flows, claims, evidence, conditions and downstream parties."
      },
      {
        "file": "vendor_topics.csv",
        "description": "Claim and criterion, direct evidence counts, statements, expired items, conditions, contradictions and review flags."
      },
      {
        "file": "vendor_proofs.csv",
        "description": "Evidence kind, result, observed date, validity, qualification and source per record."
      },
      {
        "file": "vendor_conditions.csv",
        "description": "Condition dates, authority, independent closure check and supporting proof."
      },
      {
        "file": "vendor_partners.csv",
        "description": "Downstream changes and review dates with disposition, evidence and outstanding issues."
      }
    ],
    "modules": [
      {
        "name": "access-path-evidence",
        "description": "Reconcile pseudonymous access inventories, expanded grant paths, frozen reviewer decisions, elevated expiry and incomplete remediation records."
      },
      {
        "name": "pr-panel-budget",
        "description": "Bound reviewer and scorer tokens, retries, worker waves, cost in microdollars and actual component overruns before considering a review plan."
      },
      {
        "name": "pr-panel-calibration",
        "description": "Compare reviewer precision, recall and severe misses over an independently labeled patch, collapse duplicate observations and audit threshold changes."
      },
      {
        "name": "pr-receipt-currency",
        "description": "Check PR request and response heads, review chunks, late receipts, force pushes and rename witnesses before routing any current finding."
      },
      {
        "name": "spec-obligation-trace",
        "description": "Trace Spec Kit and OpenSpec requirements from approved criteria and governing constraints through tasks, scenarios and current code evidence."
      },
      {
        "name": "supplier-flow-evidence",
        "description": "Review supplier data transfers, direct evidence, time-limited conditions, closure records, partner changes and contradictory observations locally."
      }
    ],
    "counts": {
      "skills": 7,
      "tools": 10,
      "evals": 28,
      "scenarios": 28,
      "assertions": 2650
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Timed-out chunk protects the prior thread",
      "checkedResult": "1 of 3 records held",
      "intake": 3,
      "accepted": 2,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/review_brief.md",
        "preview/threads.csv"
      ],
      "filename": "B17-calibrated-pr-review-spec-auditor-FREE-SAMPLE.zip",
      "publicPath": "/samples/B17-calibrated-pr-review-spec-auditor-FREE-SAMPLE.zip",
      "bytes": 27793,
      "archiveMembers": 6,
      "sha256": "25e6e659a6c26cff704cf64645453109f5bb441c165d049cf54ad081683e0fa9"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Diff coverage & skipped-chunk report",
      "Spec-requirement compliance checklist",
      "Multi-reviewer agreement scorecard",
      "Focused pre-merge summary for leads"
    ],
    "cardSampleTeaser": "Test a pull-request audit where a timed-out diff chunk prevents an unresolved review thread from being marked fixed."
  },
  {
    "id": "B18",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Document Search, Data Extraction & AI Evaluation Lab",
    "slug": "local-rag-extraction-eval-lab",
    "stageId": "engineering",
    "stageLabel": "Software & AI engineering",
    "pricesUsd": {
      "internal": 69,
      "agency": 169
    },
    "members": [],
    "includedInSuites": [
      "C04"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Evaluate RAG document search, structured data extraction, and prompt changes with real numbers before shipping. Compares old vs. new prompts side by side, catches newly hallucinated facts, finds stale index chunks, and controls for judge position bias.",
    "description": "Compare paired document-search runs and abstentions, trace lost clauses through overlapping windows, audit stale and withdrawn index rows, score extraction occurrences, and evaluate blind human or model preferences across swapped positions and stimulus families.",
    "buyer": "Retrieval engineers, evaluation leads, document automation teams and agencies reviewing recorded local outputs.",
    "reviewOwner": "The evaluation owner controls freeze dates and release thresholds. Never answer from withdrawn evidence.",
    "limits": [
      "Runs offline on structured exports and observations. Supply the original corpus, reviewed answers, measurements and independently collected votes. No model, OCR engine or hosted search service is included.",
      "The lexical experiment counts source words and literal term overlap. It cannot characterize a model tokenizer or a live vector engine.",
      "The 20-document invoice exercise has four synthetic layouts. The disclosed reference is a rehearsal, and results cannot predict client accuracy.",
      "A family-resampled interval holds the reviewer panel fixed. It cannot establish deployment readiness or remove all ordering bias."
    ],
    "deliverables": [
      {
        "file": "gate.json",
        "description": "Overall verdict and blockers, snapshot, baseline and candidate metrics, paired losses and gains, slices, latency, occupied cost, index, window, placement, extraction and panel controls."
      },
      {
        "file": "regression_report.md",
        "description": "Release briefing with comparison table, source pins, losses, recovered questions, timing, index coverage, context experiments, extraction and preference results."
      },
      {
        "file": "paired_cases.csv",
        "description": "One row per question with outcome, exact citation checks, changes, measured latency differences and supported next steps in the decision ledger."
      },
      {
        "file": "chunk_diagnostics.csv",
        "description": "Candidate, packed and intact clause coverage by strategy with missing half-open word ranges and source evidence."
      },
      {
        "file": "window_trace.csv",
        "description": "Rank, lexical support, exact document intervals, admissions, skips and cumulative context budget."
      },
      {
        "file": "position_trials.csv",
        "description": "Front, middle and end evidence placements, context fingerprints, actual word midpoint and failures."
      },
      {
        "file": "index_audit.csv",
        "description": "Every exported passage plus each missing clean identity, with revision, pipeline and independent content hashes."
      },
      {
        "file": "extraction_scorecard.json",
        "description": "Field and line precision, recall and F1, exact documents, template and holdout groups, incident counts and source digests."
      },
      {
        "file": "extraction_issues.csv",
        "description": "Malformed, missing, extra, duplicate and changed field or item occurrences, with source pins."
      },
      {
        "file": "judge_report.json",
        "description": "Packet coverage, direct preferences, tie and rejection counts, human and model checks, equally weighted family margin, conditional interval and leave-one-family-out results."
      },
      {
        "file": "judge_pairs.csv",
        "description": "Decoded per-stimulus outcomes across both orders, swap changes, position preferences, margins and evidence."
      }
    ],
    "modules": [
      {
        "name": "blind-family-panel",
        "description": "Create blinded human or model comparison packets in reversed orders, decode every ballot, and resample complete stimulus families for preference sensitivity."
      },
      {
        "name": "clause-window-trace",
        "description": "Reproduce a lexical search locally, trace overlap and context budget losses, and check isolated front, middle and end evidence placements."
      },
      {
        "name": "extraction-occurrence-score",
        "description": "Count exact invoice fields and document-level line occurrences across layouts and holdouts while preserving malformed, duplicated and missing predictions."
      },
      {
        "name": "passage-revision-audit",
        "description": "Reconcile one complete exported index against a source cut, detect old and withdrawn passages, and optionally replay ordered document changes."
      },
      {
        "name": "retrieval-release-check",
        "description": "Compare two recorded retrieval runs by question ID, expose broken refusals and reconcile latency and occupied cost against frozen limits."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 13,
      "evals": 16,
      "scenarios": 16,
      "assertions": 824
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Two gains conceal a newly invented credit",
      "checkedResult": "1 of 5 records held",
      "intake": 5,
      "accepted": 4,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/paired_cases.csv",
        "preview/regression_report.md"
      ],
      "filename": "B18-local-rag-extraction-eval-lab-FREE-SAMPLE.zip",
      "publicPath": "/samples/B18-local-rag-extraction-eval-lab-FREE-SAMPLE.zip",
      "bytes": 25240,
      "archiveMembers": 6,
      "sha256": "fff365787858744b1f58e219e9c4efd3b00b8c6272523b3b5b06e883b1dce337"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Before/after prompt comparison report",
      "Hallucination & broken-refusal log",
      "Stale or missing search-chunk list",
      "Position-swapped judge evaluation"
    ],
    "cardSampleTeaser": "Test a prompt upgrade that improves two answers while quietly inventing an unsupported refund credit on a third."
  },
  {
    "id": "B19",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Database Cutover, Reliability & Incident Recovery Runbook Pack",
    "slug": "sre-database-cutover-incident-pack",
    "stageId": "engineering",
    "stageLabel": "Software & AI engineering",
    "pricesUsd": {
      "internal": 59,
      "agency": 149
    },
    "members": [],
    "includedInSuites": [
      "C04"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Run database migrations, replica cutovers, and incident handoffs without guesswork. Verifies backup restores actually work, checks replica lag so reads never jump backward in time, forecasts disk runway, and produces a clear shift-change brief.",
    "description": "Prepare a production change rehearsal when teams need timed restore proof, online backfill checkpoints, replica safety, pool and disk limits, DNS and identity overlap, replay accounting, error-budget review or an incident handoff.",
    "buyer": "Site reliability engineers, database and platform owners, production support teams and technical incident leads",
    "reviewOwner": "The incident commander owns production actions. Run the tabletop on supplied observations only. Never touch production, secrets or live records.",
    "limits": [
      "Local rehearsal and measurement only. Supply authorized, redacted observations and independent inventories. The pack never accesses hosts, changes infrastructure, sends a page or replays a transaction.",
      "Clock changes are evaluated from the submitted UTC offset history. The pack cannot establish missing transition history, customer impact, real certificate validity or external effect absence.",
      "A passed batch still requires an accountable human release decision. A focused slice cannot establish complete readiness."
    ],
    "deliverables": [
      {
        "file": "readiness.json",
        "description": "Candidate, service, UTC cutoff, evidence profile, release decision, applied=false, counts, blocked IDs, optional upstream B18 pins, measured windows and lag, supervised intervals and rollback source."
      },
      {
        "file": "scope.csv",
        "description": "Planned and supplied checks by kind and resource, with missing or duplicate records."
      },
      {
        "file": "findings.csv",
        "description": "Individual failure code, evidence locator, resource context and accountable owner for every finding."
      },
      {
        "file": "restore_proof.csv",
        "description": "Common recovery point, exposure, elapsed service recovery, uncertainty and objective headroom."
      },
      {
        "file": "restore_steps.csv",
        "description": "Timed component and milestone evidence with expected and observed populations."
      },
      {
        "file": "backfill_checkpoints.csv",
        "description": "Key mode and chunk bounds, foreground races, commit receipt, verified row count and last contiguous checkpoint."
      },
      {
        "file": "cutover.csv",
        "description": "Measured live drain, backlog at freeze, final sync, protected validation and rollback time, extra lead and UTC milestones."
      },
      {
        "file": "pool_load.csv",
        "description": "Rolling session inventory, protected capacity, sampled queue latency, checkout expirations and missed deadlines."
      },
      {
        "file": "read_safety.csv",
        "description": "Same-timeline session floor, observed version, probe freshness and per-interaction safety result."
      },
      {
        "file": "disk_hours.csv",
        "description": "Hourly retained and temporary peaks with signed reserve and physical space margins."
      },
      {
        "file": "disk_runway.csv",
        "description": "First forecast risk hour, required response time and independent inode margin."
      },
      {
        "file": "cache_pressure.csv",
        "description": "Joint phase overhead, candidate size, eviction pressure, origin requests and tail latency."
      },
      {
        "file": "service_windows.csv",
        "description": "Per-authority, client path and downstream consumer observations, limiting clocks and signed headroom."
      },
      {
        "file": "milestones.csv",
        "description": "Earliest DNS switch, latest TLS review, earliest identity retirement and dependency order."
      },
      {
        "file": "webhook_ledger.csv",
        "description": "Stable event identity, effect acknowledgements, confirmed balances and unresolved sequence positions."
      },
      {
        "file": "cron_ledger.csv",
        "description": "Civil duty, candidate UTC instants, selected fold, applied effects, replay disposition and available recovery slot."
      },
      {
        "file": "budget_windows.csv",
        "description": "Short and long burn windows, traffic counts, episode state and recovery streak."
      },
      {
        "file": "budget_summary.csv",
        "description": "Measured allowance, consumption, unknown buckets and current alert episode."
      },
      {
        "file": "uptime.csv",
        "description": "Merged observation coverage, maintenance exclusions, unobserved minutes and measured regional availability."
      },
      {
        "file": "rollout.csv",
        "description": "Matched cohort error delta, nearest-rank p95 comparison and prerequisite drift."
      },
      {
        "file": "tabletop_48.md",
        "description": "Eight UTC-timed discussion cards with role assignments, developments, questions, observer checks and an explicit minute-48 stop."
      },
      {
        "file": "shift_handoff.md",
        "description": "Named shift transfer, review deadline, evidence summary, unresolved actions, prior decision and rollback record."
      }
    ],
    "modules": [
      {
        "name": "burn-and-rollout-review",
        "description": "Distinguish quiet-window error spikes from telemetry loss, evaluate paired burn windows and reconcile regional availability and rollout drift."
      },
      {
        "name": "database-pressure-review",
        "description": "Trace monotonic reads after writes, simulate database checkout pressure and distinguish hourly disk bursts, inode exhaustion and cache load."
      },
      {
        "name": "dependency-window-review",
        "description": "Build an old-TTL DNS cutover, multi-client TLS renewal and downstream identity retirement schedule with release holds and explicit overlap."
      },
      {
        "name": "effect-replay-accounting",
        "description": "Reconcile idempotent webhook receipts, repeated DST clock readings, skipped civil times and missed cron jobs without triggering another effect."
      },
      {
        "name": "incident-shift-rehearsal",
        "description": "Facilitate a 48-minute incident tabletop, inspect independent readbacks and prepare an evidence-backed on-call handoff with optional upstream B18 regression holds."
      },
      {
        "name": "restore-backfill-review",
        "description": "Prove a timed VPS and database restore, audit online migration chunks and calculate final sync, reversal reserves and additional live lead time."
      }
    ],
    "counts": {
      "skills": 7,
      "tools": 14,
      "evals": 24,
      "scenarios": 24,
      "assertions": 1990
    },
    "specialNotices": [],
    "freeSample": {
      "name": "The next read goes backward",
      "checkedResult": "1 of 2 records held",
      "intake": 2,
      "accepted": 1,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/read_safety.csv",
        "preview/shift_handoff.md"
      ],
      "filename": "B19-sre-database-cutover-incident-pack-FREE-SAMPLE.zip",
      "publicPath": "/samples/B19-sre-database-cutover-incident-pack-FREE-SAMPLE.zip",
      "bytes": 12480,
      "archiveMembers": 6,
      "sha256": "5a2bb860827875d5fd0c28ecdef25f83d6b2e8c1ece486f82275db04dbc6adb0"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Timed database cutover checklist",
      "Backup restore & replica-lag proof",
      "Disk, cache & connection-pool forecast",
      "Incoming on-call shift handoff brief"
    ],
    "cardSampleTeaser": "Test a database cutover rehearsal where switching to a lagging read replica would serve older data than the user just wrote."
  },
  {
    "id": "B20",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Multi-Agent Orchestration, Session Memory & Algorithm Kit",
    "slug": "multi-agent-memory-orchestration-kit",
    "stageId": "engineering",
    "stageLabel": "Software & AI engineering",
    "pricesUsd": {
      "internal": 39,
      "agency": 99
    },
    "members": [],
    "includedInSuites": [
      "C04"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Coordinate parallel coding agents across multi-day engineering projects without losing state or overwriting each other's files. Tracks workspace drift on resume, assigns non-overlapping file waves, and includes an offline computer-science algorithm guide.",
    "description": "Reconcile a stale agent handoff with current disk and Git evidence, propose disjoint worker waves, replay stateful booking calls and compare architecture and shortest-path alternatives offline.",
    "buyer": "Engineering leads, agent workflow designers, platform teams and contract reviewers",
    "reviewOwner": "The coordinating operator owns worker dispatch and tool authority. Validate state before resuming an action.",
    "limits": [
      "Capture is read-only and covers declared local files, a supported Git HEAD and index, or corresponding owner exports. It cannot discover omitted dependencies or verify remote state.",
      "The planner proposes conservative ordered batches. Operators retain dispatch, approval, merge and recovery authority.",
      "The replay uses parsed booking actions and observed state. No speech, external tools, accounts or calendars are accessed. Weighted path checks use finite directed graphs with whole-number costs.",
      "The separately identified study subset carries its own attribution and share-alike terms."
    ],
    "deliverables": [
      {
        "file": "HANDOFF.md",
        "description": "Restart decision with prior versus observed repository and artifact identities, retired claims, checked scope, named owner and recovery steps."
      },
      {
        "file": "handoff.json",
        "description": "Joinable repo_id, session_id, prior_head, current_head, candidate_sha256, scope_sha256, restart_required, cited evidence, decision totals and next steps."
      },
      {
        "file": "drift.csv",
        "description": "Line-by-line memory comparison across prior and current file bytes with observed absence, changed summary wording and precise restart reasons."
      },
      {
        "file": "worker_plan.md",
        "description": "Ordered worker proposals, dependency barriers, file and mutable-state conflicts, cycle ownership and recheck instructions."
      },
      {
        "file": "wave_plan.json",
        "description": "Per-task proposed wave, dependencies, path and state sets, acceptance checks, completed evidence, blocked tasks and cycle members."
      },
      {
        "file": "worker_waves.csv",
        "description": "Requested and proposed assignment, worker, story, phase, state and decision for every task."
      },
      {
        "file": "conflicts.csv",
        "description": "Paired source locators for file and state overlaps, competing workers and explicit same-wave conflicts."
      },
      {
        "file": "coverage.csv",
        "description": "Requirement owners and required connections matched to task-level actions."
      },
      {
        "file": "replay_report.md",
        "description": "Observed versus expected calls and durable effects, distinct failing scenarios and repeated trial reconciliation."
      },
      {
        "file": "replay_summary.json",
        "description": "Attempt totals, held rows, distinct failure cases, per-build trace, state and effect differences and live_effects set to zero."
      },
      {
        "file": "replay_results.csv",
        "description": "One row per observed trial with exact ordered calls, projected effects, observed state, mismatch classification and source locator."
      },
      {
        "file": "replay_groups.csv",
        "description": "Unique case/build rollup with attempts, failure counts, repeat divergence and cited examples."
      },
      {
        "file": "decision_memo.md",
        "description": "Architecture recommendation and alternative with evidence, review probe, algorithm trade-off, path cost and counterexample witnesses."
      },
      {
        "file": "architecture_decisions.csv",
        "description": "Signal-to-model match, alternative, owner evidence, chosen engineering comparison, model and case references."
      },
      {
        "file": "method_tradeoffs.csv",
        "description": "Optional paired algorithm observations with exact fixture checks, median latency, peak memory, quality gate, baseline and local method pin."
      },
      {
        "file": "algorithm_checks.csv",
        "description": "Proposed method versus checked reference, chosen cost and route, counterfactual result and eligibility flags."
      },
      {
        "file": "heuristic_audit.csv",
        "description": "Per-node estimate, exact cost to target, overestimation, consistency and recovery evidence."
      }
    ],
    "modules": [
      {
        "name": "checkpoint-evidence-handoff",
        "description": "Recheck a previous agent summary against file fingerprints, Git HEAD, staged bytes, candidate identity and review expiry before resuming a session."
      },
      {
        "name": "disjoint-worker-wave-planner",
        "description": "Review dependency cycles, shared mutable files, state reads and writes, ownership and resource limits before proposing a new parallel worker plan."
      },
      {
        "name": "engineering-design-comparison",
        "description": "Compare architecture signals, paired engineering methods and benchmark evidence with a cited decision memo and explicit reconsideration conditions."
      },
      {
        "name": "stateful-booking-effect-replay",
        "description": "Replay ordered synthetic booking actions against desired and observed durable state to separate trace regressions, duplicate effects and repeat divergence."
      },
      {
        "name": "weighted-path-reference-check",
        "description": "Audit breadth-first search, A* admissibility and directed weighted routes against exact Dijkstra costs before recommending a path algorithm."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 12,
      "evals": 10,
      "scenarios": 10,
      "assertions": 669
    },
    "specialNotices": [
      {
        "kind": "open-license",
        "badge": "Includes open-licensed reference",
        "text": "Contains references/cs_foundations/ under Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0) terms (https://creativecommons.org/licenses/by-sa/4.0/); paid-pack restrictions do not apply to that directory."
      }
    ],
    "freeSample": {
      "name": "Same wave shares schema, manifest and cache",
      "checkedResult": "3 of 19 records held",
      "intake": 19,
      "accepted": 16,
      "held": 3,
      "files": [
        "README.md",
        "case/input.json",
        "preview/conflicts.csv",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/worker_plan.md"
      ],
      "filename": "B20-multi-agent-memory-orchestration-kit-FREE-SAMPLE.zip",
      "publicPath": "/samples/B20-multi-agent-memory-orchestration-kit-FREE-SAMPLE.zip",
      "bytes": 26525,
      "archiveMembers": 6,
      "sha256": "7e2af24edbf6a7e81822bf02c8e435cc5a77a203c683700f81bbf75828496d54"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Cross-session state & drift handoff",
      "Conflict-free parallel agent wave plan",
      "Architecture & algorithm trade-off memo",
      "Offline CS fundamentals reference"
    ],
    "cardSampleTeaser": "Test a parallel 3-agent wave plan where two workers try to modify the same shared database schema and cache."
  },
  {
    "id": "B21",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Reproducible Data Journalism, Benchmarking & Claim Auditor",
    "slug": "reproducible-data-regulatory-auditor",
    "stageId": "evidence-creative",
    "stageLabel": "Research, video & instruction",
    "pricesUsd": {
      "internal": 59,
      "agency": 149
    },
    "members": [],
    "includedInSuites": [
      "C05"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Fact-check data journalism stories, market benchmarks, and regulatory filings so every published number can be defended. Pairs every headline claim with reproducible SQL queries, catches mismatched survey denominators, and logs reporting-date exceptions.",
    "description": "Reproduce a data story in SQL and Python, verify ordered keys and local source digests, pool ACS denominators and margins of error, reconcile QCEW jobs, check manuscript claims against contradictory passages and audit FDA or grant timelines.",
    "buyer": "Data journalists, research editors, public-interest analysts and consulting teams reviewing local extracts, market tables and historical notices.",
    "reviewOwner": "An editor and qualified reviewer approve claims. No legal, clinical, regulatory or safety determination follows from a descriptive benchmark.",
    "limits": [
      "Uses typed local JSON, exact UTF-8 text excerpts and detached control totals. The editor must establish authority, extraction accuracy, rights and scope. A hash cannot authenticate an author.",
      "ACS-style comparisons use one five-year vintage, disjoint selected cells and approximate 90% margins. No person-level linking, causal inference or replicate-weight estimation.",
      "The reference CSVs are compact ordered examples. The software does not download full registries, train models or estimate national prevalence from these selections.",
      "Historical dates support human review. No clinical, legal, grant eligibility, award, safety, clearance, approval or timeliness determination is made. No publication or submission occurs."
    ],
    "deliverables": [
      {
        "file": "analytical_brief.md",
        "description": "Editor handoff with project cutoff, control outcomes, pooled measures and uncertainty, qualified wording, row pins, correction requests and compact benchmark findings."
      },
      {
        "file": "integrity.csv",
        "description": "Expected and observed counts, complete business key uniqueness, sorted key, ordered key, canonical content and context digests by source table."
      },
      {
        "file": "survey_audit.csv",
        "description": "Separate area and pooled estimates, numerator and denominator margins, excluded rent cases, deduplicated county jobs, formula selection, SQL cross-check and row lineage."
      },
      {
        "file": "survey.sql",
        "description": "Executed SQLite aggregation over typed measure and job tables, including a county agreement check and distinct geographic rollup."
      },
      {
        "file": "claim_matrix.csv",
        "description": "Claim-level comparison of manuscript, declared method, reported and recomputed value, reviewed scope, linked evidence, exceptions and alternate wording."
      },
      {
        "file": "evidence.csv",
        "description": "One row per passage with stance, source location and version, exact line interval, digest comparison, verified text, reviewer note and contradiction links."
      },
      {
        "file": "timeline.csv",
        "description": "Historical 510(k), PMA, segmented NDC package and grant version records, intervals, peer medians, amendments and dated discrepancies."
      },
      {
        "file": "timeline_report.md",
        "description": "Dated report grouped by device, package and public notice, with authority checks, event citations and separate public comparison examples."
      },
      {
        "file": "benchmarks.sql",
        "description": "Thirteen named SQLite queries for the reference excerpts, including industry deduplication, airport pairs and reporting workload."
      },
      {
        "file": "benchmark_results.csv",
        "description": "Independent SQL and Python vectors, comparison status, topic-specific interpretation and precise local references."
      },
      {
        "file": "benchmark_integrity.csv",
        "description": "Reference CSV primary keys, row counts, exact byte and key digests and comparisons against the independent controls."
      }
    ],
    "modules": [
      {
        "name": "historical-notice-calendar",
        "description": "Rebuild 510(k), original and supplementary PMA, segmented NDC and grant amendment intervals from dated local evidence."
      },
      {
        "name": "manuscript-passage-audit",
        "description": "Check claim wording, evidence versions and exact passages, preserve contrary findings and withhold unsupported quotations."
      },
      {
        "name": "market-benchmark-replay",
        "description": "Reproduce selected public-data SQL benchmarks against independent Python vectors and identify invalid market inferences."
      },
      {
        "name": "pooled-survey-check",
        "description": "Audit ACS-style population rates, count margins of error, QCEW county deduplication and rent-burden denominators."
      },
      {
        "name": "research-snapshot-controls",
        "description": "Verify raw CSV hashes, exact business keys, absolute row order and canonical content before running a research brief."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 11,
      "evals": 12,
      "scenarios": 12,
      "assertions": 593
    },
    "specialNotices": [],
    "freeSample": {
      "name": "Two area rates with incompatible universes",
      "checkedResult": "1 of 7 records held",
      "intake": 7,
      "accepted": 6,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/claim_matrix.csv",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/survey_audit.csv"
      ],
      "filename": "B21-reproducible-data-regulatory-auditor-FREE-SAMPLE.zip",
      "publicPath": "/samples/B21-reproducible-data-regulatory-auditor-FREE-SAMPLE.zip",
      "bytes": 14730,
      "archiveMembers": 6,
      "sha256": "2d343c13ceaebaf8fa86b470428a9b8fdefb8b69798acaaf15d294d56db07128"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Claim-by-claim source & SQL proof table",
      "Survey sample & denominator audit",
      "Reproducible benchmark queries",
      "Editor's pre-publication correction list"
    ],
    "cardSampleTeaser": "Test an article draft comparing two regional percentages calculated from incompatible population denominators."
  },
  {
    "id": "B22",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Short-Form Video Storytelling, Edit Revision & Media Quality Studio",
    "slug": "short-form-storytelling-media-qa-studio",
    "stageId": "evidence-creative",
    "stageLabel": "Research, video & instruction",
    "pricesUsd": {
      "internal": 49,
      "agency": 119
    },
    "members": [],
    "includedInSuites": [
      "C05"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Tighten short-form videos, reels, and technical explainers without cutting out pauses or words that change the speaker's meaning. Breaks scripts into timed shot grids, checks `.srt`/`.vtt` captions frame by frame, and flags clipped audio or duplicate frames.",
    "description": "Expand a short reel into a four-beat portrait script and storyboard, protect interview qualifiers, conform frame-accurate SRT and WebVTT captions, compare stimulus scripts and meter local picture and audio before editorial review.",
    "buyer": "Short-form producers, freelance editors, documentary assistants, social video teams and agencies preparing a local reel review for an approving editor.",
    "reviewOwner": "The editor confirms source rights, quoted meaning and final playback. No upload, publication, voice cloning or content clearance is authorized.",
    "limits": [
      "Supply cleared source lines, shot descriptions, exact frame boundaries, declared quote chains and a delivery specification. The tools assemble and verify the edit. They cannot transcribe speech, render a finished film, verify claims online or grant distribution rights.",
      "Meter constant-rate progressive video up to 180 seconds with 48 kHz mono or stereo audio. The Python-only path uses decoded Y4M and PCM WAV with an independently established offset. Local MOV or MP4 inspection requires the editor’s own trusted FFmpeg and FFprobe executables.",
      "The worked measurement uses a generated moving pattern and test tone to demonstrate the instrument. It does not measure an enacted story. No recorded media, voice files or third-party illustrations are supplied.",
      "The eight local before-and-after studies document editorial choices. They provide no audience-retention guarantee. Final meaning, speech sync, rights, accessibility and publishing approval require human review."
    ],
    "deliverables": [
      {
        "file": "script.md",
        "description": "Hook, four numbered source and revised voice beats, intended payoff, editorial purpose, source links or fiction designation and disclosure."
      },
      {
        "file": "pacing.csv",
        "description": "Old and edited counts, program frame ranges, deliberate pauses, action frames and words per minute by beat."
      },
      {
        "file": "storyboard.md",
        "description": "A full-bleed 2 by 2 portrait sheet specification with continuity anchor, exact crops, camera changes, moving subject, sound and label instructions."
      },
      {
        "file": "shot_grid.csv",
        "description": "Four exact rectangular crop regions, half-open program intervals, shot identifiers and shot instructions for a downstream editor."
      },
      {
        "file": "selects.csv",
        "description": "Immutable source ranges, speaker, transcript and program intervals for every selected segment."
      },
      {
        "file": "meaning_chains.csv",
        "description": "Protected interview statements and pauses with expected order, missing members, duration and repair flags."
      },
      {
        "file": "caption_qc.csv",
        "description": "Cue-level frame, millisecond, reading-speed, layout and duration checks."
      },
      {
        "file": "submitted_cues.csv",
        "description": "Independent submitted subtitle discrepancies by one-based cue number and a file-level check when needed."
      },
      {
        "file": "captions.srt",
        "description": "Numbered plain SubRip cues with comma milliseconds. Withheld when source meaning or caption checks fail."
      },
      {
        "file": "captions.vtt",
        "description": "UTF-8 WebVTT cues with matching text and decimal timestamps. Withheld when source meaning or caption checks fail."
      },
      {
        "file": "media_profile.json",
        "description": "Independent expected dimensions, frame rate, count, declared limits, audio offset and approved cue frame references, or an explicit withholding record."
      },
      {
        "file": "batch_screen.csv",
        "description": "Per-episode copy status, stimulus count, screening reasons and evidence references."
      },
      {
        "file": "batch_pairs.csv",
        "description": "Matched script and challenge evidence, normalized item overlap and exact repeat or near-duplicate reasons."
      },
      {
        "file": "qa_checks.csv",
        "description": "Observed media gates with expectations, issue status and precise measurement locations."
      },
      {
        "file": "certificate.json",
        "description": "Review scope, measured stream and caption evidence, hashes, expected profile, batch holds and required human checks. Publication remains unauthorized."
      }
    ],
    "modules": [
      {
        "name": "reel-batch-review",
        "description": "Spot near-duplicate stimulus scripts, compare stable podcast feed identities, verify chapter timing and propose independently reviewed editorial slots."
      },
      {
        "name": "reel-interview-conform",
        "description": "Build a frame-accurate interview select list, preserve qualifier pauses and context, and audit plain SubRip or WebVTT captions against the transcript."
      },
      {
        "name": "reel-meter-evidence",
        "description": "Measure local video and audio, compare frame count and sync, inspect black and frozen frames, verify caption timing and check LUFS and true peak before handoff."
      },
      {
        "name": "reel-portrait-storyboard",
        "description": "Specify four full-bleed 9 by 16 crops, align a 2 by 2 storyboard with a short-form script and hand a timed shot to a motion editor."
      },
      {
        "name": "reel-retention-rewrite",
        "description": "Rewrite a 15-second draft into a four-beat 35-second portrait reel, pick a storytelling pattern, time the reveal and preserve evidence or fiction disclosure."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 17,
      "evals": 27,
      "scenarios": 27,
      "assertions": 1513
    },
    "specialNotices": [
      {
        "kind": "teaching-boundary",
        "badge": "Separate facilitator / instructor files",
        "text": "Media boundary: Demonstrations use the supplied decoder-free practice data generator. Use your own approved master and timing profile for production analysis; do not redistribute source recordings."
      }
    ],
    "freeSample": {
      "name": "A missing hesitation",
      "checkedResult": "1 of 2 records held",
      "intake": 2,
      "accepted": 1,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/meaning_chains.csv",
        "preview/selects.csv"
      ],
      "filename": "B22-short-form-storytelling-media-qa-studio-FREE-SAMPLE.zip",
      "publicPath": "/samples/B22-short-form-storytelling-media-qa-studio-FREE-SAMPLE.zip",
      "bytes": 21973,
      "archiveMembers": 6,
      "sha256": "c26cc3ef3ca0641a9108d44395097546c09ed15877e8fa253bab0cdd1bf88d4a"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Timed shot grid & pacing breakdown",
      "Meaning-preserving cut verification",
      "Frame-accurate SRT & VTT caption check",
      "Audio clipping & frozen-frame report"
    ],
    "cardSampleTeaser": "Test a reel edit where trimming a 0.6-second pause accidentally flips the meaning of the speaker's sentence."
  },
  {
    "id": "B23",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Biomechanics, Pose Readability & Animation Direction Pack",
    "slug": "anime-biomechanics-motion-director",
    "stageId": "evidence-creative",
    "stageLabel": "Research, video & instruction",
    "pricesUsd": {
      "internal": 69,
      "agency": 169
    },
    "members": [],
    "includedInSuites": [
      "C05"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Plan readable character poses, weight shifts, and frame-by-frame exposure sheets for 2D/3D animation. Checks center-of-mass balance, foot-contact locks, and camera motion so directors give artists exact frame notes instead of vague redraw requests.",
    "description": "Build an engine-neutral movement brief and anime exposure sheet, audit locked contacts and dramatic holds, isolate camera pan and foreshortening, and direct a single corrective pass for a pose, scarf, hair or timing problem.",
    "buyer": "Animation directors, layout artists, story teams and technical artists coordinating original character work.",
    "reviewOwner": "A production lead confirms readability and timing. Treat drawing measurements as image observations. Never infer clinical conclusions.",
    "limits": [
      "Supply authorized drawings, control coordinates, timing and review evidence. This toolkit works on structured local records and produces direction for an artist.",
      "The numerical view check requires two synchronized, registered orthographic controls. Perspective shots need a separate layout reconstruction. No marker, pixel or pose detection is included.",
      "A production pass checks the supplied plan. Render quality, physical loading and viewer comprehension require independent evidence. This edition has no clinical or physical training use.",
      "The optional learner export contains one reviewed prompt and original still. The full production library and correction material belong with the director."
    ],
    "deliverables": [
      {
        "file": "movement_specs.json",
        "description": "Accepted production plans only. Each entry carries id, citation and an intact mca.movement 1.0.0 object with clock, phase, camera, contact, key, verification and fallback fields."
      },
      {
        "file": "exposure_sheet.csv",
        "description": "Every baseline and revised drawing run with inclusive slots, cadence, phase, pose, active contacts, view and return target. Removed drawings remain in the displacement ledger."
      },
      {
        "file": "deadlines.csv",
        "description": "Fixed sound, contact, release, camera and cut-end checks with cumulative time added, recovered and owed before the bound drawing."
      },
      {
        "file": "timing_book.xlsx",
        "description": "A linked two-sheet workbook with a deadline view, editable drawing counts, running slot debt and recalculating clock checks. Technical intake decisions stay fixed."
      },
      {
        "file": "secondary_drivers.csv",
        "description": "Hair, cloth and other layers mapped to root, onset, causal event, response lag, peak, recovery, clearance and source evidence."
      },
      {
        "file": "view_checks.csv",
        "description": "Screen and anchor displacement, registered span or support change, cross-view residual, tolerance and finding for each control pair."
      },
      {
        "file": "claims.csv",
        "description": "Artistic readings and independently supplied measurements with labeled basis, calibration pins and withheld unsupported values."
      },
      {
        "file": "revision_checks.csv",
        "description": "Declared channel differences, change interval, exposure evidence, verification stage and technical holds for each proposed correction."
      },
      {
        "file": "correction_report.md",
        "description": "An internal shot-by-shot review with competing explanations, one proposed or compared revision, protected cues, evidence links and retest instructions."
      },
      {
        "file": "practice_briefs.csv",
        "description": "Private instructor queue. Only an accepted take with recorded approval exposes the designated one-task prompt and plate filename."
      }
    ],
    "modules": [
      {
        "name": "inkstride-change-review",
        "description": "Request and verify one isolated animation correction with competing explanations, protected cues, shot-specific acceptance tests and a private one-task bridge."
      },
      {
        "name": "inkstride-exposure",
        "description": "Allocate dramatic holds and missing drawings against locked contact, release and sound frames with a linked timing workbook and return-pose checks."
      },
      {
        "name": "inkstride-layer-map",
        "description": "Map hair, scarf and fabric response to a timed causal source, registered attachment, measured lag and independent clearance review."
      },
      {
        "name": "inkstride-shot-handoff",
        "description": "Turn a storyboard and source tables into a cited engine-neutral movement specification with camera, contact, phase and verification checks."
      },
      {
        "name": "inkstride-view-controls",
        "description": "Distinguish projected shortening, relative support drift and camera translation with independently marked front and side controls."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 16,
      "evals": 21,
      "scenarios": 21,
      "assertions": 969
    },
    "specialNotices": [],
    "freeSample": {
      "name": "An apparently balanced cut misses contact and sound",
      "checkedResult": "1 of 1 records held",
      "intake": 1,
      "accepted": 0,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/correction_report.md",
        "preview/decisions.csv",
        "preview/holds.csv",
        "preview/timing_book.xlsx"
      ],
      "filename": "B23-anime-biomechanics-motion-director-FREE-SAMPLE.zip",
      "publicPath": "/samples/B23-anime-biomechanics-motion-director-FREE-SAMPLE.zip",
      "bytes": 66508,
      "archiveMembers": 6,
      "sha256": "a7acc056747e112b6f87b2c20e1c2a3b5012b3d4aa39c3206f781c340fbea481"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Frame-by-frame exposure & timing sheet",
      "Pose balance & contact-lock check",
      "Camera move vs. character readability log",
      "Specific frame-level revision notes"
    ],
    "cardSampleTeaser": "Test an action cut that looks balanced in a still frame but misses ground-contact timing and audio sync in motion."
  },
  {
    "id": "B24",
    "kind": "bundle",
    "version": "1.0.0",
    "title": "Adaptive Motion Tutor, Critique & Skill Assessment System",
    "slug": "adaptive-motion-tutor-critique-academy",
    "stageId": "evidence-creative",
    "stageLabel": "Research, video & instruction",
    "pricesUsd": {
      "internal": 79,
      "agency": 199
    },
    "members": [],
    "includedInSuites": [
      "C05"
    ],
    "individualTotalsUsd": null,
    "differenceVsIndividualUsd": null,
    "pitch": "Deliver one-on-one skill coaching and movement/visual critiques without leaking future test answers to the AI or student. Serves one focused exercise at a time, checks whether the student observed real details rather than guessing, and tracks progress.",
    "description": "Run an adaptive single-task motion lesson, inspect one response, route a misconception, audit modality-gated competency evidence and resume a verified Academy state across teachers.",
    "buyer": "Motion instructors, animation leads and evaluation coordinators who need reproducible practice, artifact-aware critique and a private assessment process.",
    "reviewOwner": "Keep the assessment bank outside teaching and learner access. A designated evaluator rules on independent transfer.",
    "limits": [
      "The teacher supplies the observations and rubric judgments. The local runner checks evidence declarations and routes a single transition. It cannot inspect a learner’s work on its own or authenticate a reviewer.",
      "The edition includes 32 lessons, 192 teaching exercises, 12 specialist routes, 22 corrective paths and 19 authorized original practice plates. A missing visual capability remains unavailable. Narrative reasoning and actual inspection have separate scopes.",
      "The assessment kit is reserved for a separate coordinator. The included four-probe visual procedure uses Academy practice plates only when the entire related family is unseen. It is separate from the original visual series, which requires four separately authorized and hash-verified external originals. No external rasters or footage are redistributed.",
      "Neither a recorded level nor a controlled pilot establishes teaching efficacy, certification, permanent learning or durable transfer. Keep the full package, all states and every private assessment outside learner retrieval."
    ],
    "deliverables": [
      {
        "file": "learner.json",
        "description": "Portable Academy 1.0.0 instructor-held state with all sixteen competencies, practice, assessment references, exposures, pending session and unresolved checks."
      },
      {
        "file": "turn.json",
        "description": "Operation, status, active lesson, pending item, variant, release flag, exact public file names, lengths, hashes and any hold reasons."
      },
      {
        "file": "current/task.md",
        "description": "One authorized practice prompt on an issue action. The separate exporter adds only its named original plates. Other operations leave a private withholding notice."
      },
      {
        "file": "critique.md",
        "description": "Private response disposition, grounded feedback, evidence reference and one next instructional decision."
      },
      {
        "file": "profile.csv",
        "description": "Sixteen separate capability levels with status, evidence scope, independent observations, linked records and next evidence gate."
      },
      {
        "file": "route.csv",
        "description": "General or specialist sequence, active lesson, blocked prerequisites, competency links and curriculum references."
      },
      {
        "file": "practice.csv",
        "description": "Preserved attempt and variant records with modality, assistance status, outcome, timestamp and exact artifact reference."
      },
      {
        "file": "intervention.csv",
        "description": "Misconception code, decision, corrective lesson, one removed competing demand when relevant and linked evidence."
      }
    ],
    "modules": [
      {
        "name": "inkstride-corrective-practice",
        "description": "Critique one observed motion response, check a misconception, route a reduced-demand case and verify that assistance does not count as transfer."
      },
      {
        "name": "inkstride-current-task",
        "description": "Start a motion lesson, find the pending exercise, verify the assigned original images and issue one isolated current-task folder."
      },
      {
        "name": "inkstride-portfolio-review",
        "description": "Review independent motion evidence against the sixteen Academy rubrics, enforce visual access and calculate anchor support without conflating practice and assessment."
      },
      {
        "name": "inkstride-production-brief",
        "description": "Verify a reviewed TAKE02 motion brief and matching V02 image, prepare one targeted diagnostic and restore the interrupted lesson after review."
      },
      {
        "name": "inkstride-state-handoff",
        "description": "Validate an Academy learner record, transfer its exact bytes and resume the existing exercise while preserving access limits, obligations and exposure history."
      }
    ],
    "counts": {
      "skills": 6,
      "tools": 15,
      "evals": 21,
      "scenarios": 21,
      "assertions": 857
    },
    "specialNotices": [
      {
        "kind": "teaching-boundary",
        "badge": "Separate facilitator / instructor files",
        "text": "Classroom isolation boundary: Isolate the instructor assessment folder in access-controlled storage before indexing, teaching or connecting a learner-facing host. Keep test banks out of shared project context and search indexes."
      }
    ],
    "freeSample": {
      "name": "A paraphrase is insufficient for movement observation",
      "checkedResult": "1 of 1 records held",
      "intake": 1,
      "accepted": 0,
      "held": 1,
      "files": [
        "README.md",
        "case/input.json",
        "preview/critique.md",
        "preview/decisions.csv",
        "preview/holds.csv"
      ],
      "filename": "B24-adaptive-motion-tutor-critique-academy-FREE-SAMPLE.zip",
      "publicPath": "/samples/B24-adaptive-motion-tutor-critique-academy-FREE-SAMPLE.zip",
      "bytes": 9958,
      "archiveMembers": 5,
      "sha256": "9b9def838c7a0cac04413ec6fc1605187ad9fb20fa5b781485d3f588c80f8c6b"
    },
    "cardHighlightsLabel": "What you get",
    "cardHighlights": [
      "Single-step student exercise packet",
      "Evidence-based critique rubric",
      "Skill progression & weak-spot tracker",
      "Isolated instructor-only test bank"
    ],
    "cardSampleTeaser": "Test a coaching check that catches when a learner repeats vague textbook buzzwords instead of describing what actually happened."
  }
];

export function formatBytesKiB(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}
