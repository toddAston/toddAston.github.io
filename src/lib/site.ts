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
  title: "Todd Aston — Engineering Notes & Projects",
  author: "Todd Aston",
  roleLine: "Systems Around Coding Agents",
  siteUrl: "https://toddaston.github.io",
  email: "toadxaston@gmail.com",
  githubProfileUrl: "https://github.com/toddAston",
  briefGuardRepoUrl: "https://github.com/toddAston/brief-guard",
  gumroadBookUrl: "https://toadxaston.gumroad.com/l/engineering-long-horizon-ai-agents",
  linkedinUrl: "https://www.linkedin.com/in/william-todd-aston-448652116/",
  description:
    "Working log and project notes on the systems and subsystems around coding agents by Todd Aston.",
  bioIntro:
    "I’m Todd Aston. I build and experiment with the systems and subsystems around coding agents. I’m taking some time to rewrite this intro in my own words; in the meantime, my recent writing and project notes are below.",
} as const;

export const PRIMARY_NAV: readonly NavItem[] = [
  { label: "Writing", href: "/" },
  { label: "Work", href: "/work/" },
  { label: "Books & Code", href: "/books/" },
  { label: "Bundles", href: "/bundles/" },
  { label: "About", href: "/about/" },
] as const;
