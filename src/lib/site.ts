export const PILLARS = [
  "Multi-Agent & Specs",
  "Benchmarks & Cost Cliffs",
  "Postgres, POSIX & State",
  "Cloud, Billing & AppSec",
  "Velocity & Observability",
  "Harness Architecture",
] as const;

export type Pillar = (typeof PILLARS)[number];

export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export const SITE_META = {
  title: "Todd Aston — Engineering Notes & Systems",
  author: "Todd Aston",
  roleLine: "Systems & Autonomous Agent Infrastructure",
  siteUrl: "https://toddaston.github.io",
  email: "toadxaston@gmail.com",
  githubProfileUrl: "https://github.com/toddAston",
  briefGuardRepoUrl: "https://github.com/toddAston/brief-guard",
  gumroadBookUrl: "https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents",
  linkedinUrl: "https://www.linkedin.com/in/william-todd-aston-448652116/",
  description:
    "Engineering notes, production postmortems, and architecture case studies on long-horizon coding agents, zero-trust sandboxing, and crash-safe PostgreSQL & POSIX systems by Todd Aston.",
  bioIntro:
    "I design and test long-running autonomous software harnesses, zero-trust container sandboxes, and crash-safe PostgreSQL & POSIX state machines. This site is my working engineering log—mostly empirical benchmarks, negative results, and what actually breaks after hour four.",
} as const;

export const PRIMARY_NAV: readonly NavItem[] = [
  { label: "Writing", href: "/" },
  { label: "Work", href: "/work/" },
  { label: "Books & Code", href: "/books/" },
  { label: "About", href: "/about/" },
] as const;
