"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { leadListSchema } from "@/lib/validations";

export interface ListActionResult {
  error?: string;
  message?: string;
}

export async function createListAction(
  _prev: ListActionResult,
  formData: FormData,
): Promise<ListActionResult> {
  const parsed = leadListSchema.safeParse({
    list_name: formData.get("list_name"),
    description: formData.get("description"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid list." };
  }
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("lead_lists").insert({
    user_id: user.id,
    list_name: parsed.data.list_name,
    description: parsed.data.description ?? null,
  });
  if (error) return { error: error.message };
  revalidatePath("/lists");
  return { message: "List created." };
}

export async function deleteListAction(listId: string): Promise<ListActionResult> {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("lead_lists")
    .delete()
    .eq("id", listId)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/lists");
  return { message: "List deleted." };
}

/** Add selected leads to a list (idempotent — dupes are ignored by the DB). */
export async function addLeadsToListAction(
  listId: string,
  leadIds: string[],
): Promise<ListActionResult> {
  const { supabase, user } = await requireUser();

  // Verify the list belongs to the user.
  const { data: list } = await supabase
    .from("lead_lists")
    .select("id")
    .eq("id", listId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!list) return { error: "List not found." };

  const rows = leadIds.map((lead_id) => ({ list_id: listId, lead_id }));
  const { error } = await supabase
    .from("lead_list_items")
    .upsert(rows, { onConflict: "list_id,lead_id", ignoreDuplicates: true });
  if (error) return { error: error.message };

  revalidatePath("/lists");
  return { message: `Added ${leadIds.length} leads to the list.` };
}
