"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { settingsSchema } from "@/lib/validations";

export interface SettingsResult {
  error?: string;
  message?: string;
}

export async function updateSettingsAction(
  _prev: SettingsResult,
  formData: FormData,
): Promise<SettingsResult> {
  const parsed = settingsSchema.safeParse({
    full_name: formData.get("full_name"),
    company_name: formData.get("company_name"),
    role: formData.get("role"),
    default_target_audience: formData.get("default_target_audience"),
    default_state: formData.get("default_state"),
    outreach_signature: formData.get("outreach_signature"),
    export_include_notes: formData.get("export_include_notes") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid settings." };
  }
  const { supabase, user } = await requireUser();
  const v = parsed.data;

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      full_name: v.full_name ?? null,
      company_name: v.company_name ?? null,
      role: v.role ?? null,
      default_target_audience: v.default_target_audience ?? null,
      default_state: v.default_state ?? null,
      outreach_signature: v.outreach_signature ?? null,
      export_include_notes: v.export_include_notes,
    },
    { onConflict: "id" },
  );
  if (error) return { error: error.message };

  revalidatePath("/settings");
  return { message: "Settings saved." };
}
