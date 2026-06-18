import type {
  LeadProvider,
  ProviderResult,
  ProviderSearchParams,
} from "./types";

// ----------------------------------------------------------------------------
// Yelp Fusion provider — PLACEHOLDER.
//
// TODO(real-api): Implement using the Yelp Fusion Business Search endpoint:
//   GET https://api.yelp.com/v3/businesses/search
//   Header: Authorization: Bearer ${YELP_FUSION_API_KEY}
//   Query: term=<keywords>&location=<city, state>&limit=<limit>
// Map each business to NormalizedLead. Yelp provides name/phone/website-ish and
// categories (industry) but not owner names or emails — leave those null.
// Respect Yelp's display + attribution requirements; store source_name="Yelp"
// and source_url = business.url.
// ----------------------------------------------------------------------------

export class YelpProvider implements LeadProvider {
  readonly type = "yelp" as const;
  readonly label = "Yelp Fusion";

  isConfigured(): boolean {
    return Boolean(process.env.YELP_FUSION_API_KEY);
  }

  async search(_params: ProviderSearchParams): Promise<ProviderResult> {
    if (!this.isConfigured()) {
      throw new Error(
        "Yelp Fusion is not configured. Set YELP_FUSION_API_KEY to enable it, or use the Sample data source.",
      );
    }
    // TODO(real-api): replace with real fetch + mapping.
    throw new Error(
      "Yelp provider is a placeholder. See src/lib/providers/yelp.ts for the integration TODO.",
    );
  }
}
