import type {
  LeadProvider,
  ProviderResult,
  ProviderSearchParams,
} from "./types";

// ----------------------------------------------------------------------------
// Google Places provider — PLACEHOLDER.
//
// TODO(real-api): Implement using the Places API "Text Search" + "Place
// Details" endpoints. Steps:
//   1. Read process.env.GOOGLE_PLACES_API_KEY (server only).
//   2. Call Text Search with a query built from industryKeywords + city/state.
//   3. For each place, call Place Details for website/phone.
//   4. Map results to NormalizedLead (see mapPlaceToLead below).
//   5. Respect Google's Terms of Service + attribution requirements; store
//      source_name = "Google Places" and source_url = the place URL.
//
// Note: Google Places does not provide owner names or emails. Those fields stay
// null and the scoring reflects the lower data completeness — which is correct.
// ----------------------------------------------------------------------------

export class GooglePlacesProvider implements LeadProvider {
  readonly type = "google_places" as const;
  readonly label = "Google Places";

  isConfigured(): boolean {
    return Boolean(process.env.GOOGLE_PLACES_API_KEY);
  }

  async search(_params: ProviderSearchParams): Promise<ProviderResult> {
    if (!this.isConfigured()) {
      throw new Error(
        "Google Places is not configured. Set GOOGLE_PLACES_API_KEY to enable it, or use the Sample data source.",
      );
    }
    // TODO(real-api): replace with real fetch + mapPlaceToLead().
    throw new Error(
      "Google Places provider is a placeholder. See src/lib/providers/google-places.ts for the integration TODO.",
    );
  }
}
