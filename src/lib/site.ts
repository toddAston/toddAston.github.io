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

export interface AnalyticsConfig {
  readonly openaiAdsPixelId: string;
  readonly clarityProjectId: string;
  readonly posthogProjectKey: string;
  readonly posthogHost: string;
}

export const DEFAULT_ANALYTICS_IDS = {
  openaiAdsPixelId: "Qkxjp5egvrNzdumQAau7gE",
  clarityProjectId: "zx96tshgqy",
  posthogProjectKey: "phc_xAZempLV5V4eHfdd5bbBggnCwhS4VUzhPUtcMFWobiVm",
  posthogHost: "https://us.i.posthog.com",
} as const satisfies AnalyticsConfig;

export function resolveAnalyticsConfig(
  env?: Readonly<Record<string, string | undefined>>,
): AnalyticsConfig {
  const metaEnv = (
    import.meta as ImportMeta & { env?: Readonly<Record<string, string | undefined>> }
  ).env;
  const procEnv =
    typeof process !== "undefined"
      ? (process.env as Readonly<Record<string, string | undefined>>)
      : undefined;
  const read = (key: string): string | undefined => {
    const val = env ? env[key] : (metaEnv?.[key] ?? procEnv?.[key]);
    return typeof val === "string" ? val.trim() : undefined;
  };

  const pick = (envVal: string | undefined, fallback: string): string =>
    envVal !== undefined && envVal.length > 0 ? envVal : fallback;

  return {
    openaiAdsPixelId: pick(
      read("PUBLIC_OPENAI_ADS_PIXEL_ID"),
      DEFAULT_ANALYTICS_IDS.openaiAdsPixelId,
    ),
    clarityProjectId: pick(
      read("PUBLIC_CLARITY_PROJECT_ID"),
      DEFAULT_ANALYTICS_IDS.clarityProjectId,
    ),
    posthogProjectKey: pick(
      read("PUBLIC_POSTHOG_KEY"),
      DEFAULT_ANALYTICS_IDS.posthogProjectKey,
    ),
    posthogHost: pick(
      read("PUBLIC_POSTHOG_HOST"),
      DEFAULT_ANALYTICS_IDS.posthogHost,
    ).replace(/\/+$/, ""),
  };
}

export const ANALYTICS_CONFIG: AnalyticsConfig = resolveAnalyticsConfig();
