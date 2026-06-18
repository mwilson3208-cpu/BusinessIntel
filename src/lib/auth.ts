import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

/** Get the current authenticated user or redirect to /login. */
export async function requireUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

/** Load the current user's profile, creating a default if missing. */
export async function getProfile(): Promise<Profile> {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (data) return data as Profile;

  // Fallback: the auth trigger should create this, but be resilient.
  const fallback = {
    id: user.id,
    full_name: (user.user_metadata?.full_name as string) ?? null,
    company_name: (user.user_metadata?.company_name as string) ?? null,
  };
  await supabase.from("profiles").upsert(fallback, { onConflict: "id" });
  return {
    id: user.id,
    full_name: fallback.full_name,
    company_name: fallback.company_name,
    role: null,
    default_target_audience: null,
    default_state: null,
    outreach_signature: null,
    export_include_notes: true,
    created_at: new Date().toISOString(),
  };
}
