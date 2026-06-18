import { requireUser } from "@/lib/auth";
import type {
  ActivityLogEntry,
  Lead,
  LeadList,
  LeadSearch,
  LeadStatus,
} from "@/lib/types";

export interface LeadFilters {
  q?: string;
  status?: string;
  state?: string;
  industry?: string;
  minScore?: number;
  sort?: string;
  searchId?: string;
}

const SORTABLE: Record<string, { column: string; ascending: boolean }> = {
  score_desc: { column: "lead_score", ascending: false },
  score_asc: { column: "lead_score", ascending: true },
  date_desc: { column: "created_at", ascending: false },
  date_asc: { column: "created_at", ascending: true },
  city: { column: "city", ascending: true },
  state: { column: "state", ascending: true },
  industry: { column: "industry", ascending: true },
  status: { column: "status", ascending: true },
  name: { column: "business_name", ascending: true },
};

/** Fetch leads for the current user with filtering + sorting. */
export async function getLeads(filters: LeadFilters = {}): Promise<Lead[]> {
  const { supabase, user } = await requireUser();
  let query = supabase.from("leads").select("*").eq("user_id", user.id);

  if (filters.q) {
    const term = `%${filters.q}%`;
    query = query.or(
      `business_name.ilike.${term},owner_name.ilike.${term},email.ilike.${term},industry.ilike.${term},city.ilike.${term}`,
    );
  }
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.state) query = query.ilike("state", filters.state);
  if (filters.industry) query = query.ilike("industry", `%${filters.industry}%`);
  if (typeof filters.minScore === "number" && filters.minScore > 0) {
    query = query.gte("lead_score", filters.minScore);
  }
  if (filters.searchId) query = query.eq("search_id", filters.searchId);

  const sort = SORTABLE[filters.sort ?? "date_desc"] ?? SORTABLE.date_desc;
  query = query.order(sort.column, { ascending: sort.ascending });

  const { data, error } = await query.limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as Lead[];
}

export async function getLead(id: string): Promise<Lead | null> {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("leads")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  return (data as Lead) ?? null;
}

export async function getActivityForLead(
  leadId: string,
): Promise<ActivityLogEntry[]> {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("activity_log")
    .select("*")
    .eq("user_id", user.id)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data ?? []) as ActivityLogEntry[];
}

export async function getSearch(id: string): Promise<LeadSearch | null> {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("lead_searches")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  return (data as LeadSearch) ?? null;
}

export async function getSearches(): Promise<LeadSearch[]> {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("lead_searches")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  return (data ?? []) as LeadSearch[];
}

export async function getLists(): Promise<
  Array<LeadList & { item_count: number }>
> {
  const { supabase, user } = await requireUser();
  const { data: lists } = await supabase
    .from("lead_lists")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const result: Array<LeadList & { item_count: number }> = [];
  for (const list of (lists ?? []) as LeadList[]) {
    const { count } = await supabase
      .from("lead_list_items")
      .select("*", { count: "exact", head: true })
      .eq("list_id", list.id);
    result.push({ ...list, item_count: count ?? 0 });
  }
  return result;
}

export interface DashboardStats {
  total: number;
  saved: number;
  newThisWeek: number;
  highQuality: number;
  statusBreakdown: Record<string, number>;
  recentLeads: Lead[];
  recentSearches: LeadSearch[];
  recentlyImported: Lead[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { supabase, user } = await requireUser();

  const { data: leadsData } = await supabase
    .from("leads")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const leads = (leadsData ?? []) as Lead[];

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const statusBreakdown: Record<string, number> = {};
  for (const lead of leads) {
    statusBreakdown[lead.status] = (statusBreakdown[lead.status] ?? 0) + 1;
  }

  const recentSearches = await getSearches();

  return {
    total: leads.length,
    saved: leads.filter((l) =>
      (["Saved", "Interested", "Contacted", "Replied"] as LeadStatus[]).includes(
        l.status as LeadStatus,
      ),
    ).length,
    newThisWeek: leads.filter((l) => new Date(l.created_at) >= weekAgo).length,
    highQuality: leads.filter((l) => l.lead_score >= 80).length,
    statusBreakdown,
    recentLeads: leads.slice(0, 5),
    recentlyImported: leads
      .filter((l) => l.source_name?.toLowerCase().includes("csv"))
      .slice(0, 5),
    recentSearches: recentSearches.slice(0, 5),
  };
}

/** Build the set of dedupe keys for the user's existing leads. */
export async function getExistingDedupeKeys(): Promise<Set<string>> {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("leads")
    .select("business_name, website, email, city, state")
    .eq("user_id", user.id);

  const { leadDedupeKeys } = await import("@/lib/utils");
  const keys = new Set<string>();
  for (const row of data ?? []) {
    for (const k of leadDedupeKeys(row)) keys.add(k);
  }
  return keys;
}
