"use client";

import { useFormState, useFormStatus } from "react-dom";
import { AlertCircle } from "lucide-react";
import {
  createManualLeadAction,
  type ActionResult,
} from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initial: ActionResult = {};

const fields: Array<{ name: string; label: string; type?: string; ph?: string }> = [
  { name: "business_name", label: "Business name *" },
  { name: "owner_name", label: "Owner / founder" },
  { name: "title", label: "Title" },
  { name: "website", label: "Website", ph: "https://…" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone" },
  { name: "city", label: "City" },
  { name: "state", label: "State" },
  { name: "zip", label: "ZIP" },
  { name: "industry", label: "Industry" },
  { name: "source_name", label: "Source name", ph: "Where this came from" },
  { name: "source_url", label: "Source URL", ph: "https://…" },
  { name: "linkedin_url", label: "LinkedIn URL", ph: "https://…" },
  { name: "facebook_url", label: "Facebook URL", ph: "https://…" },
  { name: "instagram_url", label: "Instagram URL", ph: "https://…" },
];

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save lead"}
    </Button>
  );
}

export function ManualLeadForm() {
  const [state, action] = useFormState(createManualLeadAction, initial);
  return (
    <form action={action} className="space-y-5">
      {state.error ? (
        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name} className="space-y-1.5">
            <Label htmlFor={f.name}>{f.label}</Label>
            <Input
              id={f.name}
              name={f.name}
              type={f.type ?? "text"}
              placeholder={f.ph}
              required={f.name === "business_name"}
            />
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input id="tags" name="tags" placeholder="priority, referral" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" rows={3} />
      </div>

      <Submit />
    </form>
  );
}
