import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { LeadsFilters } from "@/components/leads-filters";
import { LeadsTable } from "@/components/leads-table";
import { getLeads, getLists, type LeadFilters } from "@/lib/data";

export const metadata = { title: "Leads — EPN Lead Finder" };

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const get = (k: string) => {
    const v = searchParams[k];
    return typeof v === "string" ? v : undefined;
  };

  const filters: LeadFilters = {
    q: get("q"),
    status: get("status"),
    state: get("state"),
    industry: get("industry"),
    minScore: get("minScore") ? Number(get("minScore")) : undefined,
    sort: get("sort"),
    searchId: get("searchId"),
  };

  const [leads, lists] = await Promise.all([getLeads(filters), getLists()]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Leads"
        description={`${leads.length} lead${leads.length === 1 ? "" : "s"} match your filters.`}
        actions={
          <div className="flex gap-2">
            <Link
              href="/leads/new"
              className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent"
            >
              <Plus className="h-4 w-4" /> Add lead
            </Link>
            <Link
              href="/search/new"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              <Search className="h-4 w-4" /> New Search
            </Link>
          </div>
        }
      />

      <LeadsFilters />
      <LeadsTable leads={leads} lists={lists} />
    </div>
  );
}
