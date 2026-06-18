"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { parseLeadsCsv } from "@/lib/csv";
import { computeLeadScore } from "@/lib/scoring";
import { leadDedupeKeys } from "@/lib/utils";
import type { Database } from "@/lib/supabase/database.types";

type LeadInsert = Database["public"]["Tables"]["leads"]["Insert"];

export interface ImportResult {
  error?: string;
  message?: string;
  imported?: number;
  skipped?: number;
}

/**
 * Persist validated, non-duplicate rows from a CSV. The client sends the raw
 * CSV text; we re-parse + re-validate + re-dedupe on the SERVER (never trust
 * the client) before inserting.
 */
export async function importLeadsAction(
  csvText: string,
): Promise<ImportResult> {
  if (!csvText || csvText.trim().length === 0) {
    return { error: "No CSV content received." };
  }
  if (csvText.length > 5_000_000) {
    return { error: "File too large. Please import under ~5MB at a time." };
  }

  const { supabase, user } = await requireUser();

  // Build existing dedupe keys.
  const { data: existing } = await supabase
    .from("leads")
    .select("business_name, website, email, city, state")
    .eq("user_id", user.id);
  const existingKeys = new Set<string>();
  for (const row of existing ?? []) {
    for (const k of leadDedupeKeys(row)) existingKeys.add(k);
  }

  const result = parseLeadsCsv(csvText, existingKeys);

  if (result.missingColumns.length > 0) {
    return {
      error: `Missing required column(s): ${result.missingColumns.join(", ")}`,
    };
  }

  const toInsert: LeadInsert[] = [];
  for (const row of result.rows) {
    if (!row.lead || row.errors.length > 0) continue;
    if (row.duplicateInFile || row.duplicateExisting) continue;
    const score = computeLeadScore(row.lead);
    toInsert.push({
      user_id: user.id,
      search_id: null,
      business_name: row.lead.business_name,
      owner_name: row.lead.owner_name,
      title: row.lead.title,
      website: row.lead.website,
      email: row.lead.email,
      phone: row.lead.phone,
      city: row.lead.city,
      state: row.lead.state,
      zip: row.lead.zip,
      industry: row.lead.industry,
      source_name: row.lead.source_name ?? "CSV Import",
      source_url: row.lead.source_url,
      linkedin_url: row.lead.linkedin_url,
      facebook_url: row.lead.facebook_url,
      instagram_url: row.lead.instagram_url,
      lead_score: score,
      status: "New",
      tags: [],
    });
  }

  if (toInsert.length === 0) {
    return {
      message: "No new leads to import (all rows were duplicates or invalid).",
      imported: 0,
      skipped: result.rows.length,
    };
  }

  const { data, error } = await supabase
    .from("leads")
    .insert(toInsert)
    .select("id");
  if (error) return { error: error.message };

  const imported = data?.length ?? 0;
  await supabase.from("activity_log").insert({
    user_id: user.id,
    lead_id: null,
    action_type: "imported",
    action_note: `Imported ${imported} leads from CSV.`,
  });

  revalidatePath("/leads");
  revalidatePath("/dashboard");
  return {
    message: `Imported ${imported} leads.`,
    imported,
    skipped: result.rows.length - imported,
  };
}
