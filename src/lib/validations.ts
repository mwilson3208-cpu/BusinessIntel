import { z } from "zod";
import { LEAD_STATUSES, SOURCE_TYPES, TARGET_TYPES } from "./types";

// ----------------------------------------------------------------------------
// Zod validation schemas — used by server actions for server-side validation
// and by React Hook Form on the client.
// ----------------------------------------------------------------------------

const optionalString = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

const optionalEmail = z
  .string()
  .trim()
  .email("Enter a valid email")
  .max(254)
  .optional()
  .or(z.literal("").transform(() => undefined));

const optionalUrl = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .max(500)
  .optional()
  .or(z.literal("").transform(() => undefined));

// --- Auth --------------------------------------------------------------------
export const signupSchema = z.object({
  full_name: z.string().trim().min(1, "Your name is required").max(120),
  company_name: optionalString(120),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});
export type SignupInput = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required").max(72),
});
export type LoginInput = z.infer<typeof loginSchema>;

// --- Lead search -------------------------------------------------------------
export const leadSearchSchema = z.object({
  search_name: z.string().trim().min(1, "Name your search").max(120),
  target_type: z.enum(TARGET_TYPES).optional(),
  industry_keywords: optionalString(300),
  location_city: optionalString(120),
  location_state: optionalString(60),
  location_zip: optionalString(12),
  source_type: z.enum(SOURCE_TYPES).default("mock"),
  min_score: z.coerce.number().int().min(0).max(100).default(0),
  result_limit: z.coerce.number().int().min(1).max(100).default(25),
});
export type LeadSearchInput = z.infer<typeof leadSearchSchema>;

// --- Lead --------------------------------------------------------------------
export const leadSchema = z.object({
  business_name: z.string().trim().min(1, "Business name is required").max(200),
  owner_name: optionalString(160),
  title: optionalString(160),
  website: optionalUrl,
  email: optionalEmail,
  phone: optionalString(40),
  city: optionalString(120),
  state: optionalString(60),
  zip: optionalString(12),
  industry: optionalString(160),
  source_name: optionalString(160),
  source_url: optionalUrl,
  linkedin_url: optionalUrl,
  facebook_url: optionalUrl,
  instagram_url: optionalUrl,
  notes: optionalString(4000),
  tags: z.array(z.string().trim().max(40)).max(25).optional(),
});
export type LeadInput = z.infer<typeof leadSchema>;

export const leadUpdateSchema = leadSchema.partial().extend({
  status: z.enum(LEAD_STATUSES).optional(),
  outreach_note: optionalString(4000),
});
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;

// --- Bulk actions ------------------------------------------------------------
export const bulkActionSchema = z.object({
  lead_ids: z.array(z.string().uuid()).min(1, "Select at least one lead"),
  action: z.enum(["status", "tag", "archive", "delete"]),
  status: z.enum(LEAD_STATUSES).optional(),
  tag: z.string().trim().max(40).optional(),
});
export type BulkActionInput = z.infer<typeof bulkActionSchema>;

// --- Lists -------------------------------------------------------------------
export const leadListSchema = z.object({
  list_name: z.string().trim().min(1, "List name is required").max(120),
  description: optionalString(500),
});
export type LeadListInput = z.infer<typeof leadListSchema>;

// --- Settings ----------------------------------------------------------------
export const settingsSchema = z.object({
  full_name: optionalString(120),
  company_name: optionalString(120),
  role: optionalString(120),
  default_target_audience: optionalString(160),
  default_state: optionalString(60),
  outreach_signature: optionalString(300),
  export_include_notes: z.coerce.boolean().default(true),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

// --- CSV row -----------------------------------------------------------------
export const csvRowSchema = z.object({
  business_name: z.string().trim().min(1).max(200),
  owner_name: optionalString(160),
  title: optionalString(160),
  website: optionalString(500),
  email: optionalString(254),
  phone: optionalString(40),
  city: optionalString(120),
  state: optionalString(60),
  zip: optionalString(12),
  industry: optionalString(160),
  source_name: optionalString(160),
  source_url: optionalString(500),
  linkedin_url: optionalString(500),
  facebook_url: optionalString(500),
  instagram_url: optionalString(500),
});
export type CsvRowInput = z.infer<typeof csvRowSchema>;
