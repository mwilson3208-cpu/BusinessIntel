// ----------------------------------------------------------------------------
// Shared domain types for EPN Lead Finder.
// These mirror the PostgreSQL schema in supabase/schema.sql.
// ----------------------------------------------------------------------------

export const LEAD_STATUSES = [
  "New",
  "Saved",
  "Contacted",
  "Replied",
  "Interested",
  "Not Interested",
  "Customer",
  "Archived",
  "Opted Out",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const TARGET_TYPES = [
  "Business Owner",
  "Entrepreneur",
  "Coach",
  "Consultant",
  "Author",
  "Agency Owner",
  "Real Estate Professional",
  "Local Business",
  "Event Organizer",
  "Other",
] as const;

export type TargetType = (typeof TARGET_TYPES)[number];

export const SOURCE_TYPES = [
  "mock",
  "google_places",
  "yelp",
  "csv_import",
  "manual",
  "paid_api",
] as const;

export type SourceType = (typeof SOURCE_TYPES)[number];

// --- Profile -----------------------------------------------------------------
export interface Profile {
  id: string;
  full_name: string | null;
  company_name: string | null;
  role: string | null;
  default_target_audience: string | null;
  default_state: string | null;
  outreach_signature: string | null;
  export_include_notes: boolean;
  created_at: string;
}

// --- Lead search -------------------------------------------------------------
export interface LeadSearch {
  id: string;
  user_id: string;
  search_name: string;
  target_type: string | null;
  industry_keywords: string | null;
  location_city: string | null;
  location_state: string | null;
  location_zip: string | null;
  source_type: SourceType;
  min_score: number;
  created_at: string;
}

// --- Lead --------------------------------------------------------------------
export interface Lead {
  id: string;
  user_id: string;
  search_id: string | null;
  business_name: string;
  owner_name: string | null;
  title: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  industry: string | null;
  source_name: string | null;
  source_url: string | null;
  linkedin_url: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  lead_score: number;
  status: LeadStatus;
  tags: string[];
  notes: string | null;
  outreach_note: string | null;
  opt_out: boolean;
  created_at: string;
  updated_at: string;
}

// A normalized lead before it is persisted (no DB-managed fields).
export type NormalizedLead = Omit<
  Lead,
  | "id"
  | "user_id"
  | "search_id"
  | "lead_score"
  | "status"
  | "tags"
  | "notes"
  | "outreach_note"
  | "opt_out"
  | "created_at"
  | "updated_at"
> & {
  tags?: string[];
};

// --- Lists -------------------------------------------------------------------
export interface LeadList {
  id: string;
  user_id: string;
  list_name: string;
  description: string | null;
  created_at: string;
}

export interface LeadListItem {
  id: string;
  list_id: string;
  lead_id: string;
  created_at: string;
}

// --- Activity log ------------------------------------------------------------
export const ACTIVITY_ACTIONS = [
  "created",
  "imported",
  "status_changed",
  "tagged",
  "scored",
  "note_added",
  "outreach_generated",
  "opted_out",
  "exported",
  "archived",
  "added_to_list",
] as const;

export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export interface ActivityLogEntry {
  id: string;
  user_id: string;
  lead_id: string | null;
  action_type: ActivityAction | string;
  action_note: string | null;
  created_at: string;
}
