import type { NormalizedLead, SourceType } from "../types";

/**
 * Parameters a search provider receives. Mirrors the New Search form.
 */
export interface ProviderSearchParams {
  targetType?: string | null;
  industryKeywords?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  limit: number;
}

export interface ProviderResult {
  leads: NormalizedLead[];
  /** Provider-level notes surfaced to the UI (e.g. "using mock data"). */
  notice?: string;
}

/**
 * A data provider returns normalized lead objects from some source. Every
 * provider — mock, Google Places, Yelp, CSV, paid API — implements this so the
 * rest of the app never depends on a specific vendor.
 */
export interface LeadProvider {
  readonly type: SourceType;
  readonly label: string;
  /** True when the provider is fully wired to live data. */
  isConfigured(): boolean;
  search(params: ProviderSearchParams): Promise<ProviderResult>;
}
