import type { NormalizedLead } from "../types";
import type {
  LeadProvider,
  ProviderResult,
  ProviderSearchParams,
} from "./types";

// ----------------------------------------------------------------------------
// Mock data provider.
//
// Generates realistic, deterministic-ish sample leads so the entire app works
// with ZERO external API keys. Every record is clearly marked as sample data so
// users never mistake it for real, verified contact information.
// ----------------------------------------------------------------------------

const FIRST_NAMES = [
  "Avery", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Quinn",
  "Devon", "Harper", "Sydney", "Reese", "Cameron", "Skyler", "Rowan",
  "Elliot", "Marlowe", "Sasha", "Logan", "Parker", "Drew",
];

const LAST_NAMES = [
  "Bennett", "Carter", "Donovan", "Ellis", "Foster", "Greer", "Hayes",
  "Iverson", "Jensen", "Kramer", "Lawson", "Maddox", "Nolan", "Owens",
  "Pierce", "Quinn", "Reyes", "Sutton", "Tran", "Underwood",
];

const BUSINESS_SUFFIX = [
  "Studio", "Group", "Collective", "Partners", "Co.", "Agency",
  "Consulting", "Labs", "Advisors", "Works",
];

const INDUSTRY_BY_TARGET: Record<string, string[]> = {
  Coach: ["Life Coaching", "Executive Coaching", "Business Coaching", "Health Coaching"],
  Consultant: ["Marketing Consulting", "Management Consulting", "IT Consulting", "Brand Strategy"],
  Author: ["Publishing", "Writing & Editorial", "Self-Publishing", "Speaking"],
  "Agency Owner": ["Digital Marketing", "Creative Agency", "PR Agency", "Web Design"],
  "Real Estate Professional": ["Residential Real Estate", "Commercial Real Estate", "Property Management"],
  "Local Business": ["Café", "Boutique Fitness", "Wellness Spa", "Specialty Retail"],
  Entrepreneur: ["SaaS", "E-commerce", "Direct-to-Consumer", "Professional Services"],
  "Business Owner": ["Professional Services", "Hospitality", "Retail", "Home Services"],
  "Event Organizer": ["Events & Conferences", "Workshops", "Community Events"],
};

const DEFAULT_INDUSTRIES = [
  "Professional Services", "Marketing", "Coaching", "Consulting", "Retail",
];

const CITIES: Array<{ city: string; state: string; zip: string }> = [
  { city: "Austin", state: "TX", zip: "78701" },
  { city: "Denver", state: "CO", zip: "80202" },
  { city: "Nashville", state: "TN", zip: "37201" },
  { city: "Portland", state: "OR", zip: "97205" },
  { city: "Tampa", state: "FL", zip: "33602" },
  { city: "Charlotte", state: "NC", zip: "28202" },
  { city: "Columbus", state: "OH", zip: "43215" },
  { city: "Scottsdale", state: "AZ", zip: "85251" },
];

// Tiny seeded PRNG so a given search is stable within a run.
function makeRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export class MockProvider implements LeadProvider {
  readonly type = "mock" as const;
  readonly label = "Sample data (demo)";

  isConfigured(): boolean {
    return true;
  }

  async search(params: ProviderSearchParams): Promise<ProviderResult> {
    const seedSource = `${params.industryKeywords ?? ""}${params.city ?? ""}${params.state ?? ""}${params.targetType ?? ""}`;
    let seed = 7;
    for (const ch of seedSource) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
    const rng = makeRng(seed || 7);

    const industries =
      (params.targetType && INDUSTRY_BY_TARGET[params.targetType]) ||
      DEFAULT_INDUSTRIES;

    const keyword = (params.industryKeywords ?? "").split(/[,;]/)[0]?.trim();

    const leads: NormalizedLead[] = [];
    const count = Math.min(Math.max(params.limit, 1), 100);

    for (let i = 0; i < count; i++) {
      const first = pick(rng, FIRST_NAMES);
      const last = pick(rng, LAST_NAMES);
      const owner = `${first} ${last}`;

      const baseName = keyword
        ? `${capitalize(keyword)} ${pick(rng, BUSINESS_SUFFIX)}`
        : `${last} ${pick(rng, BUSINESS_SUFFIX)}`;

      // Use the search location when provided, else a random sample city.
      const loc =
        params.city || params.state
          ? {
              city: params.city || pick(rng, CITIES).city,
              state: params.state || pick(rng, CITIES).state,
              zip: params.zip || "",
            }
          : pick(rng, CITIES);

      const industry = keyword ? capitalize(keyword) : pick(rng, industries);
      const domain = `${slug(baseName)}.example.com`;

      // Randomly omit some fields so scores vary realistically.
      const hasEmail = rng() > 0.25;
      const hasPhone = rng() > 0.2;
      const hasWebsite = rng() > 0.15;
      const hasLinkedin = rng() > 0.4;

      leads.push({
        business_name: baseName,
        owner_name: owner,
        title: pick(rng, ["Owner", "Founder", "Principal", "CEO", "Managing Partner"]),
        website: hasWebsite ? `https://${domain}` : null,
        email: hasEmail ? `${slug(first)}@${domain}` : null,
        phone: hasPhone ? randomPhone(rng) : null,
        city: loc.city,
        state: loc.state,
        zip: loc.zip || "",
        industry,
        source_name: "Sample Data (Demo)",
        source_url: hasWebsite ? `https://${domain}` : null,
        linkedin_url: hasLinkedin
          ? `https://www.linkedin.com/in/${slug(owner)}`
          : null,
        facebook_url: null,
        instagram_url: rng() > 0.7 ? `https://instagram.com/${slug(baseName)}` : null,
      });
    }

    return {
      leads,
      notice:
        "Showing SAMPLE demo data generated locally — not real contacts. Verify any lead before outreach and use only permitted public sources for production.",
    };
  }
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function randomPhone(rng: () => number): string {
  const area = 200 + Math.floor(rng() * 799);
  const mid = 200 + Math.floor(rng() * 799);
  const last = 1000 + Math.floor(rng() * 8999);
  return `(${area}) ${mid}-${last}`;
}
