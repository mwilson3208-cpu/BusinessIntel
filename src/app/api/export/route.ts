import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { leadsToCsv } from "@/lib/csv";
import { CSV_COLUMNS } from "@/lib/constants";
import type { Lead } from "@/lib/types";

const EXPORT_COLUMNS = [
  ...CSV_COLUMNS,
  "lead_score",
  "status",
  "tags",
  "opt_out",
  "created_at",
] as const;

/**
 * Streams the current user's leads as a CSV download. Supports the same filters
 * as the leads table plus an optional `listId`. RLS guarantees only the user's
 * own leads are returned.
 */
export async function GET(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const state = searchParams.get("state");
  const minScore = Number(searchParams.get("minScore") ?? "0");
  const listId = searchParams.get("listId");
  const includeNotes = searchParams.get("includeNotes") === "1";
  // Opt-outs are excluded unless the user explicitly opts to include them.
  const excludeOptOut = searchParams.get("includeOptOut") !== "1";

  let leadIds: string[] | null = null;
  if (listId) {
    // Verify the list belongs to this user before exporting its items.
    const { data: list } = await supabase
      .from("lead_lists")
      .select("id")
      .eq("id", listId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!list) {
      return NextResponse.json({ error: "List not found" }, { status: 404 });
    }
    const { data: items } = await supabase
      .from("lead_list_items")
      .select("lead_id")
      .eq("list_id", listId);
    leadIds = (items ?? []).map((i) => i.lead_id);
    if (leadIds.length === 0) {
      return csvResponse("", "epn-leads-empty.csv");
    }
  }

  let query = supabase.from("leads").select("*").eq("user_id", user.id);
  if (status) query = query.eq("status", status);
  if (state) query = query.ilike("state", state);
  if (minScore > 0) query = query.gte("lead_score", minScore);
  if (excludeOptOut) query = query.eq("opt_out", false);
  if (leadIds) query = query.in("id", leadIds);
  query = query.order("lead_score", { ascending: false });

  const { data, error } = await query.limit(5000);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const columns = includeNotes
    ? [...EXPORT_COLUMNS, "notes", "outreach_note"]
    : [...EXPORT_COLUMNS];

  const rows = (data as Lead[]).map((l) => ({
    ...l,
    tags: (l.tags ?? []).join("; "),
  }));

  const csv = leadsToCsv(rows as Array<Record<string, unknown>>, columns);
  const date = new Date().toISOString().slice(0, 10);
  return csvResponse(csv, `epn-leads-${date}.csv`);
}

function csvResponse(csv: string, filename: string) {
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
