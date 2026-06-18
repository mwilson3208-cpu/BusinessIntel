"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getProvider } from "@/lib/providers";
import { computeLeadScore } from "@/lib/scoring";
import { generateOutreachNote, type OutreachTone } from "@/lib/outreach";
import { leadDedupeKeys, sanitizeText } from "@/lib/utils";
import type { Database } from "@/lib/supabase/database.types";
import type { LeadStatus, NormalizedLead, SourceType } from "@/lib/types";
import {
  bulkActionSchema,
  leadSchema,
  leadSearchSchema,
  leadUpdateSchema,
} from "@/lib/validations";

type LeadInsert = Database["public"]["Tables"]["leads"]["Insert"];

export interface ActionResult {
  error?: string;
  message?: string;
}

async function logActivity(
  supabase: Awaited<ReturnType<typeof requireUser>>["supabase"],
  userId: string,
  leadId: string | null,
  action: string,
  note?: string,
) {
  await supabase.from("activity_log").insert({
    user_id: userId,
    lead_id: leadId,
    action_type: action,
    action_note: note ?? null,
  });
}

// ---------------------------------------------------------------------------
// Run a search through a provider, score results, and persist new leads.
// ---------------------------------------------------------------------------
export async function createSearchAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = leadSearchSchema.safeParse({
    search_name: formData.get("search_name"),
    target_type: formData.get("target_type") || undefined,
    industry_keywords: formData.get("industry_keywords"),
    location_city: formData.get("location_city"),
    location_state: formData.get("location_state"),
    location_zip: formData.get("location_zip"),
    source_type: formData.get("source_type") || "mock",
    min_score: formData.get("min_score") ?? 0,
    result_limit: formData.get("result_limit") ?? 25,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid search." };
  }

  const input = parsed.data;
  const { supabase, user } = await requireUser();

  // Persist the search definition.
  const { data: searchRow, error: searchErr } = await supabase
    .from("lead_searches")
    .insert({
      user_id: user.id,
      search_name: input.search_name,
      target_type: input.target_type ?? null,
      industry_keywords: input.industry_keywords ?? null,
      location_city: input.location_city ?? null,
      location_state: input.location_state ?? null,
      location_zip: input.location_zip ?? null,
      source_type: input.source_type,
      min_score: input.min_score,
    })
    .select()
    .single();

  if (searchErr || !searchRow) {
    return { error: searchErr?.message ?? "Could not save the search." };
  }

  // Run the provider.
  let providerResult;
  try {
    const provider = getProvider(input.source_type as SourceType);
    providerResult = await provider.search({
      targetType: input.target_type ?? null,
      industryKeywords: input.industry_keywords ?? null,
      city: input.location_city ?? null,
      state: input.location_state ?? null,
      zip: input.location_zip ?? null,
      limit: input.result_limit,
    });
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "The selected source could not return results.",
    };
  }

  // Dedupe against existing leads.
  const { data: existing } = await supabase
    .from("leads")
    .select("business_name, website, email, city, state")
    .eq("user_id", user.id);
  const existingKeys = new Set<string>();
  for (const row of existing ?? []) {
    for (const k of leadDedupeKeys(row)) existingKeys.add(k);
  }

  const seen = new Set<string>();
  const toInsert: LeadInsert[] = [];

  for (const lead of providerResult.leads) {
    const score = computeLeadScore(lead, {
      targetKeywords: input.industry_keywords,
      targetCity: input.location_city,
      targetState: input.location_state,
    });
    if (score < input.min_score) continue;

    const keys = leadDedupeKeys(lead);
    if (keys.some((k) => existingKeys.has(k) || seen.has(k))) continue;
    keys.forEach((k) => seen.add(k));

    toInsert.push(buildLeadInsert(lead, user.id, searchRow.id, score, "New"));
  }

  let inserted = 0;
  if (toInsert.length > 0) {
    const { data, error } = await supabase
      .from("leads")
      .insert(toInsert)
      .select("id");
    if (error) return { error: error.message };
    inserted = data?.length ?? 0;
    await logActivity(
      supabase,
      user.id,
      null,
      "imported",
      `Search "${input.search_name}" added ${inserted} leads from ${input.source_type}.`,
    );
  }

  revalidatePath("/leads");
  revalidatePath("/dashboard");
  redirect(`/leads?searchId=${searchRow.id}`);
}

function buildLeadInsert(
  lead: NormalizedLead,
  userId: string,
  searchId: string | null,
  score: number,
  status: LeadStatus,
): LeadInsert {
  return {
    user_id: userId,
    search_id: searchId,
    business_name: lead.business_name,
    owner_name: lead.owner_name ?? null,
    title: lead.title ?? null,
    website: lead.website ?? null,
    email: lead.email ?? null,
    phone: lead.phone ?? null,
    city: lead.city ?? null,
    state: lead.state ?? null,
    zip: lead.zip ?? null,
    industry: lead.industry ?? null,
    source_name: lead.source_name ?? null,
    source_url: lead.source_url ?? null,
    linkedin_url: lead.linkedin_url ?? null,
    facebook_url: lead.facebook_url ?? null,
    instagram_url: lead.instagram_url ?? null,
    lead_score: score,
    status,
    tags: lead.tags ?? [],
  };
}

// ---------------------------------------------------------------------------
// Manual single-lead creation.
// ---------------------------------------------------------------------------
export async function createManualLeadAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = leadSchema.safeParse(formDataToLead(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid lead." };
  }
  const { supabase, user } = await requireUser();
  const lead = parsed.data;

  const score = computeLeadScore(lead);
  const insert = buildLeadInsert(
    {
      ...lead,
      owner_name: lead.owner_name ?? null,
      title: lead.title ?? null,
      website: lead.website ?? null,
      email: lead.email ?? null,
      phone: lead.phone ?? null,
      city: lead.city ?? null,
      state: lead.state ?? null,
      zip: lead.zip ?? null,
      industry: lead.industry ?? null,
      source_name: lead.source_name ?? "Manual Entry",
      source_url: lead.source_url ?? null,
      linkedin_url: lead.linkedin_url ?? null,
      facebook_url: lead.facebook_url ?? null,
      instagram_url: lead.instagram_url ?? null,
      tags: lead.tags ?? [],
    },
    user.id,
    null,
    score,
    "New",
  );
  insert.notes = lead.notes ?? null;

  const { data, error } = await supabase
    .from("leads")
    .insert(insert)
    .select("id")
    .single();
  if (error) return { error: error.message };

  await logActivity(supabase, user.id, data!.id, "created", "Manual lead added.");
  revalidatePath("/leads");
  redirect(`/leads/${data!.id}`);
}

function formDataToLead(formData: FormData) {
  const tagsRaw = (formData.get("tags") as string) ?? "";
  return {
    business_name: formData.get("business_name"),
    owner_name: formData.get("owner_name"),
    title: formData.get("title"),
    website: formData.get("website"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    city: formData.get("city"),
    state: formData.get("state"),
    zip: formData.get("zip"),
    industry: formData.get("industry"),
    source_name: formData.get("source_name"),
    source_url: formData.get("source_url"),
    linkedin_url: formData.get("linkedin_url"),
    facebook_url: formData.get("facebook_url"),
    instagram_url: formData.get("instagram_url"),
    notes: formData.get("notes"),
    tags: tagsRaw
      ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean)
      : [],
  };
}

// ---------------------------------------------------------------------------
// Update an existing lead (detail page). Recomputes the score.
// ---------------------------------------------------------------------------
export async function updateLeadAction(
  leadId: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = leadUpdateSchema.safeParse({
    ...formDataToLead(formData),
    status: formData.get("status") || undefined,
    outreach_note: formData.get("outreach_note"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid lead." };
  }
  const { supabase, user } = await requireUser();
  const v = parsed.data;

  const score = computeLeadScore(v);
  const optOut = v.status === "Opted Out";

  const { error } = await supabase
    .from("leads")
    .update({
      business_name: v.business_name,
      owner_name: v.owner_name ?? null,
      title: v.title ?? null,
      website: v.website ?? null,
      email: v.email ?? null,
      phone: v.phone ?? null,
      city: v.city ?? null,
      state: v.state ?? null,
      zip: v.zip ?? null,
      industry: v.industry ?? null,
      source_name: v.source_name ?? null,
      source_url: v.source_url ?? null,
      linkedin_url: v.linkedin_url ?? null,
      facebook_url: v.facebook_url ?? null,
      instagram_url: v.instagram_url ?? null,
      notes: v.notes ? sanitizeText(v.notes) : null,
      outreach_note: v.outreach_note ? sanitizeText(v.outreach_note) : null,
      tags: v.tags ?? [],
      status: v.status ?? undefined,
      lead_score: score,
      opt_out: optOut ? true : undefined,
    })
    .eq("id", leadId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  await logActivity(supabase, user.id, leadId, "note_added", "Lead updated.");
  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/leads");
  return { message: "Saved." };
}

// ---------------------------------------------------------------------------
// Quick status change (table + detail).
// ---------------------------------------------------------------------------
export async function updateStatusAction(
  leadId: string,
  status: LeadStatus,
): Promise<ActionResult> {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("leads")
    .update({
      status,
      opt_out: status === "Opted Out" ? true : undefined,
    })
    .eq("id", leadId)
    .eq("user_id", user.id);
  if (error) return { error: error.message };

  await logActivity(
    supabase,
    user.id,
    leadId,
    status === "Opted Out" ? "opted_out" : "status_changed",
    `Status set to ${status}.`,
  );
  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/dashboard");
  return { message: "Status updated." };
}

// ---------------------------------------------------------------------------
// Bulk actions from the leads table.
// ---------------------------------------------------------------------------
export async function bulkLeadAction(
  input: unknown,
): Promise<ActionResult> {
  const parsed = bulkActionSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid bulk action." };
  }
  const { supabase, user } = await requireUser();
  const { lead_ids, action, status, tag } = parsed.data;

  if (action === "status" && status) {
    const { error } = await supabase
      .from("leads")
      .update({ status, opt_out: status === "Opted Out" ? true : undefined })
      .in("id", lead_ids)
      .eq("user_id", user.id);
    if (error) return { error: error.message };
  } else if (action === "archive") {
    const { error } = await supabase
      .from("leads")
      .update({ status: "Archived" })
      .in("id", lead_ids)
      .eq("user_id", user.id);
    if (error) return { error: error.message };
  } else if (action === "delete") {
    const { error } = await supabase
      .from("leads")
      .delete()
      .in("id", lead_ids)
      .eq("user_id", user.id);
    if (error) return { error: error.message };
  } else if (action === "tag" && tag) {
    // Append tag to each selected lead (read-modify-write to merge arrays).
    const { data: rows } = await supabase
      .from("leads")
      .select("id, tags")
      .in("id", lead_ids)
      .eq("user_id", user.id);
    for (const row of rows ?? []) {
      const tags = new Set([...(row.tags ?? []), tag]);
      await supabase
        .from("leads")
        .update({ tags: Array.from(tags) })
        .eq("id", row.id)
        .eq("user_id", user.id);
    }
  } else {
    return { error: "Nothing to do for this action." };
  }

  await logActivity(
    supabase,
    user.id,
    null,
    action === "tag" ? "tagged" : "status_changed",
    `Bulk ${action} on ${lead_ids.length} leads.`,
  );
  revalidatePath("/leads");
  revalidatePath("/dashboard");
  return { message: `Updated ${lead_ids.length} leads.` };
}

// ---------------------------------------------------------------------------
// Generate + persist an outreach draft.
// ---------------------------------------------------------------------------
export async function generateOutreachAction(
  leadId: string,
  tone: OutreachTone,
): Promise<ActionResult & { note?: string }> {
  const { supabase, user } = await requireUser();
  const { data: lead } = await supabase
    .from("leads")
    .select("*")
    .eq("id", leadId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!lead) return { error: "Lead not found." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("outreach_signature")
    .eq("id", user.id)
    .maybeSingle();

  const note = generateOutreachNote(lead, {
    tone,
    signature: profile?.outreach_signature ?? null,
  });

  const { error } = await supabase
    .from("leads")
    .update({ outreach_note: note })
    .eq("id", leadId)
    .eq("user_id", user.id);
  if (error) return { error: error.message };

  await logActivity(
    supabase,
    user.id,
    leadId,
    "outreach_generated",
    "Generated outreach draft.",
  );
  revalidatePath(`/leads/${leadId}`);
  return { message: "Outreach draft generated.", note };
}
