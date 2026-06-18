import type {
  LeadProvider,
  ProviderResult,
  ProviderSearchParams,
} from "./types";

// ----------------------------------------------------------------------------
// Future paid B2B data provider — PLACEHOLDER.
//
// TODO(real-api): Wire to a paid, compliant B2B data vendor (e.g. People Data
// Labs, Apollo, Clearbit, ZoomInfo). Only use vendors whose terms permit your
// use case, and honor opt-outs + suppression lists. Read
// process.env.PAID_DATA_PROVIDER_API_KEY (server only) and map vendor records
// to NormalizedLead.
// ----------------------------------------------------------------------------

export class PaidApiProvider implements LeadProvider {
  readonly type = "paid_api" as const;
  readonly label = "Paid B2B data API";

  isConfigured(): boolean {
    return Boolean(process.env.PAID_DATA_PROVIDER_API_KEY);
  }

  async search(_params: ProviderSearchParams): Promise<ProviderResult> {
    if (!this.isConfigured()) {
      throw new Error(
        "Paid data provider is not configured. Set PAID_DATA_PROVIDER_API_KEY to enable it, or use the Sample data source.",
      );
    }
    throw new Error(
      "Paid data provider is a placeholder. See src/lib/providers/paid-api.ts for the integration TODO.",
    );
  }
}
