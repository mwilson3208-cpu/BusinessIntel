"use client";

import { useFormState, useFormStatus } from "react-dom";
import { AlertCircle, Info, Search } from "lucide-react";
import { createSearchAction, type ActionResult } from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { SOURCE_OPTIONS } from "@/lib/constants";
import { TARGET_TYPES } from "@/lib/types";

const initial: ActionResult = {};

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="gap-2">
      <Search className="h-4 w-4" />
      {pending ? "Searching…" : "Run search"}
    </Button>
  );
}

export function NewSearchForm({
  defaultState,
  defaultAudience,
}: {
  defaultState?: string | null;
  defaultAudience?: string | null;
}) {
  const [state, action] = useFormState(createSearchAction, initial);

  return (
    <form action={action} className="space-y-6">
      {state.error ? (
        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="search_name">Search name</Label>
          <Input
            id="search_name"
            name="search_name"
            placeholder="e.g. Austin coaches — Q3"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="target_type">Target type</Label>
          <Select
            id="target_type"
            name="target_type"
            defaultValue={defaultAudience ?? ""}
          >
            <option value="">Any</option>
            {TARGET_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="industry_keywords">Industry keywords</Label>
          <Input
            id="industry_keywords"
            name="industry_keywords"
            placeholder="coaching, consulting"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="location_city">City</Label>
          <Input id="location_city" name="location_city" placeholder="Austin" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="location_state">State</Label>
            <Input
              id="location_state"
              name="location_state"
              placeholder="TX"
              defaultValue={defaultState ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location_zip">ZIP</Label>
            <Input id="location_zip" name="location_zip" placeholder="78701" />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="source_type">Source</Label>
          <Select id="source_type" name="source_type" defaultValue="mock">
            {SOURCE_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
                {s.status === "placeholder" ? " (needs API key)" : ""}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="min_score">Min. score</Label>
            <Input
              id="min_score"
              name="min_score"
              type="number"
              min={0}
              max={100}
              defaultValue={0}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="result_limit"># Results</Label>
            <Input
              id="result_limit"
              name="result_limit"
              type="number"
              min={1}
              max={100}
              defaultValue={25}
            />
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          The <strong>Sample data</strong> source generates demo leads locally
          so you can try the workflow with no API keys. Live sources (Google
          Places, Yelp, paid APIs) require keys and are wired as placeholders —
          see the README to enable them. Only use permitted public data sources.
        </span>
      </div>

      <Submit />
    </form>
  );
}
