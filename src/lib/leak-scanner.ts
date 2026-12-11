export interface LeakFinding {
  readonly file: string;
  readonly ruleId: string;
  readonly excerpt: string;
}

interface LeakRule {
  readonly id: string;
  readonly pattern: RegExp;
}

const LEAK_RULES: readonly LeakRule[] = [
  { id: "aws-access-key", pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { id: "stripe-secret-key", pattern: /\b(?:sk_live|rk_live|whsec)_[0-9a-zA-Z]{16,}\b/ },
  { id: "github-pat", pattern: /\b(?:ghp|gho|github_pat)_[0-9a-zA-Z_]{20,}\b/ },
  { id: "private-key-pem", pattern: /-----BEGIN (?:RSA |EC |OPENSSH |PRIVATE )?PRIVATE KEY-----/ },
  { id: "local-windows-path", pattern: /\b[CG]:\\[Uu]sers\\|[CG]:\\toadspond-backup/i },
  {
    id: "tailscale-cgnat-ip",
    pattern: /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/,
  },
  {
    id: "rfc1918-lan-ip",
    pattern: /\b(?:192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})\b/,
  },
];

/**
 * Scans rendered text/HTML/XML for accidental local path, private IP, or secret leaks.
 * Explicitly allows the public link-local AWS IMDSv2 address 169.254.169.254 used in AppSec notes.
 */
export function scanTextForLeaks(content: string, fileLabel: string): LeakFinding[] {
  const findings: LeakFinding[] = [];
  for (const rule of LEAK_RULES) {
    const match = rule.pattern.exec(content);
    if (match !== null) {
      findings.push({
        file: fileLabel,
        ruleId: rule.id,
        excerpt: match[0].slice(0, 48),
      });
    }
  }
  return findings;
}
