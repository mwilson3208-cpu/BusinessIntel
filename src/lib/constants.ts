import type { LeadStatus, SourceType } from "./types";

export const APP_NAME = "EPN Lead Finder";

export const STATUS_BADGE_STYLES: Record<LeadStatus, string> = {
  New: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200",
  Saved:
    "bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300",
  Contacted:
    "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
  Replied:
    "bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300",
  Interested:
    "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300",
  "Not Interested":
    "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300",
  Customer:
    "bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-300",
  Archived:
    "bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400",
  "Opted Out":
    "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300",
};

export interface SourceMeta {
  value: SourceType;
  label: string;
  description: string;
  /** Whether this source is wired to live data or still a placeholder. */
  status: "active" | "placeholder";
}

export const SOURCE_OPTIONS: SourceMeta[] = [
  {
    value: "mock",
    label: "Sample data (demo)",
    description:
      "Built-in mock provider. Generates realistic sample leads with no external API. Great for trying the workflow.",
    status: "active",
  },
  {
    value: "csv_import",
    label: "CSV import",
    description:
      "Upload your own permitted public data via the Import page.",
    status: "active",
  },
  {
    value: "manual",
    label: "Manual entry",
    description: "Add leads one at a time from the Leads page.",
    status: "active",
  },
  {
    value: "google_places",
    label: "Google Places",
    description:
      "Live business directory data. Requires GOOGLE_PLACES_API_KEY. Currently a placeholder.",
    status: "placeholder",
  },
  {
    value: "yelp",
    label: "Yelp Fusion",
    description:
      "Local business data. Requires YELP_FUSION_API_KEY. Currently a placeholder.",
    status: "placeholder",
  },
  {
    value: "paid_api",
    label: "Paid B2B data API",
    description:
      "Future paid enrichment provider. Requires PAID_DATA_PROVIDER_API_KEY. Currently a placeholder.",
    status: "placeholder",
  },
];

export const CSV_COLUMNS = [
  "business_name",
  "owner_name",
  "title",
  "website",
  "email",
  "phone",
  "city",
  "state",
  "zip",
  "industry",
  "source_name",
  "source_url",
  "linkedin_url",
  "facebook_url",
  "instagram_url",
] as const;

export type CsvColumn = (typeof CSV_COLUMNS)[number];
