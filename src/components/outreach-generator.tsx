"use client";

import { useState, useTransition } from "react";
import { Copy, Check, Sparkles } from "lucide-react";
import { generateOutreachAction } from "@/app/actions/leads";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { OutreachTone } from "@/lib/outreach";

export function OutreachGenerator({
  leadId,
  initialNote,
  optedOut,
}: {
  leadId: string;
  initialNote: string | null;
  optedOut: boolean;
}) {
  const [note, setNote] = useState(initialNote ?? "");
  const [tone, setTone] = useState<OutreachTone>("warm");
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function generate() {
    setError(null);
    startTransition(async () => {
      const res = await generateOutreachAction(leadId, tone);
      if (res.error) setError(res.error);
      else if (res.note) setNote(res.note);
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(note);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Could not copy. Select the text and copy manually.");
    }
  }

  return (
    <div className="space-y-3">
      {optedOut ? (
        <p className="rounded-md border border-rose-300/60 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          This lead has opted out. Do not contact them. Outreach generation is
          for record-keeping only.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Select
          className="h-9 w-auto"
          value={tone}
          onChange={(e) => setTone(e.target.value as OutreachTone)}
          aria-label="Outreach tone"
        >
          <option value="warm">Warm</option>
          <option value="direct">Direct</option>
          <option value="brief">Brief</option>
        </Select>
        <Button onClick={generate} disabled={pending} className="gap-2">
          <Sparkles className="h-4 w-4" />
          {pending ? "Generating…" : note ? "Regenerate" : "Generate draft"}
        </Button>
        {note ? (
          <Button variant="outline" onClick={copy} className="gap-2">
            {copied ? (
              <Check className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
        ) : null}
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <Textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={6}
        placeholder="Generate a draft, or write your own. Nothing is sent automatically — copy or export it yourself."
      />

      <p className="text-xs text-muted-foreground">
        This is a draft only. {`{Name}`} / business details are filled from this
        lead. Review for accuracy, personalize, and follow CAN-SPAM + applicable
        laws before any outreach. Nothing is sent for you.
      </p>
    </div>
  );
}
