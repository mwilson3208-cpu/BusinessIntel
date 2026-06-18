"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { LEAD_STATUSES } from "@/lib/types";

const SORTS = [
  { value: "date_desc", label: "Newest" },
  { value: "date_asc", label: "Oldest" },
  { value: "score_desc", label: "Score (high → low)" },
  { value: "score_asc", label: "Score (low → high)" },
  { value: "name", label: "Business name" },
  { value: "city", label: "City" },
  { value: "state", label: "State" },
  { value: "industry", label: "Industry" },
  { value: "status", label: "Status" },
];

export function LeadsFilters() {
  const router = useRouter();
  const params = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/leads?${next.toString()}`);
  }

  const hasFilters =
    params.get("q") ||
    params.get("status") ||
    params.get("state") ||
    params.get("industry") ||
    params.get("minScore") ||
    params.get("searchId");

  return (
    <div className="flex flex-wrap items-center gap-2">
      <form
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          const value = new FormData(e.currentTarget).get("q") as string;
          update("q", value ?? "");
        }}
      >
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          name="q"
          defaultValue={params.get("q") ?? ""}
          placeholder="Search name, owner, email…"
          className="h-9 w-56 pl-8"
        />
      </form>

      <Select
        className="h-9 w-auto"
        value={params.get("status") ?? ""}
        onChange={(e) => update("status", e.target.value)}
        aria-label="Filter status"
      >
        <option value="">All statuses</option>
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </Select>

      <Input
        defaultValue={params.get("state") ?? ""}
        placeholder="State"
        className="h-9 w-20"
        onBlur={(e) => update("state", e.target.value)}
        aria-label="Filter state"
      />

      <Input
        defaultValue={params.get("industry") ?? ""}
        placeholder="Industry"
        className="h-9 w-32"
        onBlur={(e) => update("industry", e.target.value)}
        aria-label="Filter industry"
      />

      <Select
        className="h-9 w-auto"
        value={params.get("minScore") ?? "0"}
        onChange={(e) => update("minScore", e.target.value)}
        aria-label="Minimum score"
      >
        <option value="0">Any score</option>
        <option value="80">80+ High</option>
        <option value="60">60+ Good</option>
        <option value="40">40+ Review</option>
      </Select>

      <Select
        className="h-9 w-auto"
        value={params.get("sort") ?? "date_desc"}
        onChange={(e) => update("sort", e.target.value)}
        aria-label="Sort"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            Sort: {s.label}
          </option>
        ))}
      </Select>

      {hasFilters ? (
        <Button
          variant="ghost"
          size="sm"
          className="gap-1"
          onClick={() => router.push("/leads")}
        >
          <X className="h-3.5 w-3.5" /> Clear
        </Button>
      ) : null}
    </div>
  );
}
