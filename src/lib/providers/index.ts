import type { SourceType } from "../types";
import { GooglePlacesProvider } from "./google-places";
import { MockProvider } from "./mock";
import { PaidApiProvider } from "./paid-api";
import type { LeadProvider } from "./types";
import { YelpProvider } from "./yelp";

// ----------------------------------------------------------------------------
// Provider registry. The app resolves a provider by source type and never
// depends on a concrete vendor. CSV import + manual entry are handled in their
// own flows (they don't "search"), so they aren't registered here.
// ----------------------------------------------------------------------------

const registry: Partial<Record<SourceType, LeadProvider>> = {
  mock: new MockProvider(),
  google_places: new GooglePlacesProvider(),
  yelp: new YelpProvider(),
  paid_api: new PaidApiProvider(),
};

/**
 * Resolve a searchable provider for the given source type. Falls back to the
 * mock provider for sources that don't perform live searches (csv/manual) so
 * the New Search flow always returns something usable in development.
 */
export function getProvider(source: SourceType): LeadProvider {
  return registry[source] ?? registry.mock!;
}

export type { LeadProvider, ProviderResult, ProviderSearchParams } from "./types";
