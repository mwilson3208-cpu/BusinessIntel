"use client";

import { useFormState, useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  updateSettingsAction,
  type SettingsResult,
} from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Profile } from "@/lib/types";
import { TARGET_TYPES } from "@/lib/types";

const initial: SettingsResult = {};

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save settings"}
    </Button>
  );
}

export function SettingsForm({ profile }: { profile: Profile }) {
  const [state, action] = useFormState(updateSettingsAction, initial);

  return (
    <form action={action} className="space-y-5">
      {state.error ? (
        <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" /> {state.error}
        </div>
      ) : null}
      {state.message ? (
        <div className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4" /> {state.message}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="full_name">Full name</Label>
          <Input
            id="full_name"
            name="full_name"
            defaultValue={profile.full_name ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="company_name">Company name</Label>
          <Input
            id="company_name"
            name="company_name"
            defaultValue={profile.company_name ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="role">Your role</Label>
          <Input
            id="role"
            name="role"
            placeholder="Founder, Consultant, Coach…"
            defaultValue={profile.role ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="default_target_audience">Default target audience</Label>
          <Select
            id="default_target_audience"
            name="default_target_audience"
            defaultValue={profile.default_target_audience ?? ""}
          >
            <option value="">None</option>
            {TARGET_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="default_state">Default state</Label>
          <Input
            id="default_state"
            name="default_state"
            placeholder="TX"
            defaultValue={profile.default_state ?? ""}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="outreach_signature">Outreach signature</Label>
        <Textarea
          id="outreach_signature"
          name="outreach_signature"
          rows={3}
          placeholder={"— Your Name\nYour Company"}
          defaultValue={profile.outreach_signature ?? ""}
        />
        <p className="text-xs text-muted-foreground">
          Appended to generated outreach drafts.
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="export_include_notes"
          defaultChecked={profile.export_include_notes}
          className="h-4 w-4 accent-primary"
        />
        Include notes &amp; outreach drafts in exports by default
      </label>

      <Submit />
    </form>
  );
}
