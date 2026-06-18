"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  Archive,
  Check,
  Download,
  Loader2,
  Tag,
} from "lucide-react";
import { bulkLeadAction, updateStatusAction } from "@/app/actions/leads";
import { addLeadsToListAction } from "@/app/actions/lists";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScoreBadge } from "@/components/score-badge";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { LEAD_STATUSES, type Lead, type LeadList, type LeadStatus } from "@/lib/types";
import { truncate } from "@/lib/utils";

export function LeadsTable({
  leads,
  lists,
}: {
  leads: Lead[];
  lists: Array<LeadList & { item_count: number }>;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  const allSelected = leads.length > 0 && selected.size === leads.length;

  const ids = useMemo(() => leads.map((l) => l.id), [leads]);

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(ids));
  }
  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function runBulk(input: Parameters<typeof bulkLeadAction>[0]) {
    startTransition(async () => {
      const res = await bulkLeadAction(input);
      setFeedback(res.error ?? res.message ?? null);
      if (!res.error) setSelected(new Set());
    });
  }

  function changeStatus(id: string, status: LeadStatus) {
    startTransition(async () => {
      const res = await updateStatusAction(id, status);
      setFeedback(res.error ?? res.message ?? null);
    });
  }

  function addToList(listId: string) {
    if (!listId) return;
    startTransition(async () => {
      const res = await addLeadsToListAction(listId, Array.from(selected));
      setFeedback(res.error ?? res.message ?? null);
      if (!res.error) setSelected(new Set());
    });
  }

  if (leads.length === 0) {
    return (
      <EmptyState
        title="No leads match"
        description="Try clearing filters, running a new search, or importing a CSV."
        actionLabel="New Search"
        actionHref="/search/new"
      />
    );
  }

  return (
    <div className="space-y-3">
      {/* Bulk toolbar */}
      {selected.size > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3 shadow-sm">
          <span className="text-sm font-medium">
            {selected.size} selected
          </span>

          <Select
            className="h-8 w-auto text-xs"
            defaultValue=""
            aria-label="Bulk set status"
            onChange={(e) => {
              if (e.target.value) {
                runBulk({
                  lead_ids: Array.from(selected),
                  action: "status",
                  status: e.target.value as LeadStatus,
                });
                e.target.value = "";
              }
            }}
          >
            <option value="">Set status…</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>

          <BulkTagButton
            onTag={(tag) =>
              runBulk({
                lead_ids: Array.from(selected),
                action: "tag",
                tag,
              })
            }
          />

          {lists.length > 0 ? (
            <Select
              className="h-8 w-auto text-xs"
              defaultValue=""
              aria-label="Add to list"
              onChange={(e) => {
                addToList(e.target.value);
                e.target.value = "";
              }}
            >
              <option value="">
                Add to list…
              </option>
              {lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.list_name}
                </option>
              ))}
            </Select>
          ) : null}

          <Button
            variant="outline"
            size="sm"
            className="gap-1"
            onClick={() =>
              runBulk({ lead_ids: Array.from(selected), action: "archive" })
            }
          >
            <Archive className="h-3.5 w-3.5" /> Archive
          </Button>

          <a
            href={`/api/export`}
            className="inline-flex h-8 items-center gap-1 rounded-md border bg-background px-3 text-xs font-medium hover:bg-accent"
          >
            <Download className="h-3.5 w-3.5" /> Export all
          </a>

          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : null}
        </div>
      ) : null}

      {feedback ? (
        <p className="text-sm text-muted-foreground">{feedback}</p>
      ) : null}

      <div className="rounded-lg border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead>Business</TableHead>
              <TableHead className="hidden md:table-cell">Owner</TableHead>
              <TableHead className="hidden lg:table-cell">Location</TableHead>
              <TableHead className="hidden lg:table-cell">Industry</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead) => (
              <TableRow
                key={lead.id}
                data-state={selected.has(lead.id) ? "selected" : undefined}
              >
                <TableCell>
                  <Checkbox
                    checked={selected.has(lead.id)}
                    onChange={() => toggleOne(lead.id)}
                    aria-label={`Select ${lead.business_name}`}
                  />
                </TableCell>
                <TableCell>
                  <Link
                    href={`/leads/${lead.id}`}
                    className="font-medium hover:underline"
                  >
                    {truncate(lead.business_name, 36)}
                  </Link>
                  {lead.opt_out ? (
                    <span className="ml-2 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-medium text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                      opted out
                    </span>
                  ) : null}
                </TableCell>
                <TableCell className="hidden md:table-cell text-muted-foreground">
                  {lead.owner_name ?? "—"}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-muted-foreground">
                  {[lead.city, lead.state].filter(Boolean).join(", ") || "—"}
                </TableCell>
                <TableCell className="hidden lg:table-cell text-muted-foreground">
                  {lead.industry ?? "—"}
                </TableCell>
                <TableCell>
                  <ScoreBadge score={lead.lead_score} />
                </TableCell>
                <TableCell>
                  <Select
                    className="h-8 w-[140px] text-xs"
                    value={lead.status}
                    onChange={(e) =>
                      changeStatus(lead.id, e.target.value as LeadStatus)
                    }
                    aria-label={`Status for ${lead.business_name}`}
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function BulkTagButton({ onTag }: { onTag: (tag: string) => void }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  if (!open) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="gap-1"
        onClick={() => setOpen(true)}
      >
        <Tag className="h-3.5 w-3.5" /> Add tag
      </Button>
    );
  }
  return (
    <span className="inline-flex items-center gap-1">
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="tag"
        className="h-8 w-24 rounded-md border border-input bg-background px-2 text-xs"
        onKeyDown={(e) => {
          if (e.key === "Enter" && value.trim()) {
            onTag(value.trim());
            setValue("");
            setOpen(false);
          }
        }}
      />
      <Button
        size="icon"
        className="h-8 w-8"
        onClick={() => {
          if (value.trim()) onTag(value.trim());
          setValue("");
          setOpen(false);
        }}
      >
        <Check className="h-3.5 w-3.5" />
      </Button>
    </span>
  );
}
