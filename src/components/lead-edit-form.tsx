"use client";

import { useFormState, useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  updateLeadAction,
  type ActionResult,
} from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LEAD_STATUSES, type Lead } from "@/lib/types";

const initial: ActionResult = {};

const textFields: Array<{ name: keyof Lead; label: string; type?: string }> = [
  { name: "business_name", label: "Business name *" },
  { name: "owner_name", label: "Owner / founder" },
  { name: "title", label: "Title" },
  { name: "website", label: "Website" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone" },
  { name: "city", label: "City" },
  { name: "state", label: "State" },
  { name: "zip", label: "ZIP" },
  { name: "industry", label: "Industry" },
  { name: "source_name", label: "Source name" },
  { name: "source_url", label: "Source URL" },
  { name: "linkedin_url", label: "LinkedIn URL" },
  { name: "facebook_url", label: "Facebook URL" },
  { name: "instagram_url", label: "Instagram URL" },
];

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save changes"}
    </Button>
  );
}

export function LeadEditForm({ lead }: { lead: Lead }) {
  const action = updateLeadAction.bind(null, lead.id);
  const [state, formAction] = useFormState(action, initial);

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      ) : null}
      {state.message ? (
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" /> {state.message}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {textFields.map((f) => (
          <div key={f.name as string} className="space-y-1.5">
            <Label htmlFor={f.name as string}>{f.label}</Label>
            <Input
              id={f.name as string}
              name={f.name as string}
              type={f.type ?? "text"}
              defaultValue={(lead[f.name] as string) ?? ""}
              required={f.name === "business_name"}
            />
          </div>
        ))}

        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Select id="status" name="status" defaultValue={lead.status}>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input
            id="tags"
            name="tags"
            defaultValue={(lead.tags ?? []).join(", ")}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          rows={4}
          defaultValue={lead.notes ?? ""}
        />
      </div>

      {/* Preserve any existing outreach note when saving the form. */}
      <input
        type="hidden"
        name="outreach_note"
        defaultValue={lead.outreach_note ?? ""}
      />

      <Submit />
    </form>
  );
}
