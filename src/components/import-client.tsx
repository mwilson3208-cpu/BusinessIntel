"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileWarning,
  Upload,
  Copy,
} from "lucide-react";
import { importLeadsAction } from "@/app/actions/import";
import { parseLeadsCsv, type CsvParseResult } from "@/lib/csv";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CSV_COLUMNS } from "@/lib/constants";

const TEMPLATE = `${CSV_COLUMNS.join(",")}
Bennett Coaching Studio,Avery Bennett,Founder,https://bennettcoaching.example.com,avery@bennettcoaching.example.com,(512) 555-0142,Austin,TX,78701,Executive Coaching,Public Directory,https://example.com/listing,https://www.linkedin.com/in/averybennett,,`;

export function ImportClient({ existingKeys }: { existingKeys: string[] }) {
  const router = useRouter();
  const [csvText, setCsvText] = useState("");
  const [result, setResult] = useState<CsvParseResult | null>(null);
  const [pending, startTransition] = useTransition();
  const [serverMsg, setServerMsg] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const fileRef = useRef<HTMLInputElement>(null);

  function preview(text: string) {
    setServerMsg(null);
    setCsvText(text);
    if (!text.trim()) {
      setResult(null);
      return;
    }
    setResult(parseLeadsCsv(text, new Set(existingKeys)));
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => preview(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  function confirmImport() {
    setServerMsg(null);
    startTransition(async () => {
      const res = await importLeadsAction(csvText);
      if (res.error) {
        setServerMsg({ ok: false, text: res.error });
      } else {
        setServerMsg({ ok: true, text: res.message ?? "Imported." });
        if ((res.imported ?? 0) > 0) {
          setTimeout(() => router.push("/leads"), 900);
        }
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Upload box */}
      <div className="rounded-xl border border-dashed bg-muted/30 p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium">Upload a CSV file</p>
            <p className="text-sm text-muted-foreground">
              Required column: <code>business_name</code>. Optional:{" "}
              {CSV_COLUMNS.filter((c) => c !== "business_name").join(", ")}.
            </p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            onChange={onFile}
            className="hidden"
          />
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => fileRef.current?.click()} className="gap-2">
              <Upload className="h-4 w-4" /> Choose file
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                navigator.clipboard?.writeText(TEMPLATE).catch(() => {});
              }}
            >
              <Copy className="h-4 w-4" /> Copy template
            </Button>
          </div>
        </div>
      </div>

      {/* Or paste */}
      <div>
        <label className="mb-1.5 block text-sm font-medium">
          …or paste CSV content
        </label>
        <textarea
          value={csvText}
          onChange={(e) => preview(e.target.value)}
          rows={5}
          placeholder={TEMPLATE}
          className="w-full rounded-md border border-input bg-background p-3 font-mono text-xs shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {serverMsg ? (
        <div
          className={
            serverMsg.ok
              ? "flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300"
              : "flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
          }
        >
          {serverMsg.ok ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {serverMsg.text}
        </div>
      ) : null}

      {/* Preview */}
      {result ? (
        <div className="space-y-4">
          {result.missingColumns.length > 0 ? (
            <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              Missing required column(s): {result.missingColumns.join(", ")}
            </div>
          ) : null}

          {result.unknownColumns.length > 0 ? (
            <div className="flex items-center gap-2 rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
              <FileWarning className="h-4 w-4" />
              Ignoring unrecognized column(s): {result.unknownColumns.join(", ")}
            </div>
          ) : null}

          <div className="grid grid-cols-3 gap-3">
            <Stat label="Ready to import" value={result.validCount} tone="ok" />
            <Stat
              label="Duplicates skipped"
              value={result.duplicateCount}
              tone="warn"
            />
            <Stat label="Rows with errors" value={result.errorCount} tone="err" />
          </div>

          <div className="max-h-96 overflow-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Business</TableHead>
                  <TableHead className="hidden sm:table-cell">Email</TableHead>
                  <TableHead className="hidden md:table-cell">Location</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.rows.slice(0, 200).map((row) => {
                  const dup = row.duplicateInFile || row.duplicateExisting;
                  const hasErr = row.errors.length > 0;
                  return (
                    <TableRow key={row.rowNumber}>
                      <TableCell className="text-muted-foreground">
                        {row.rowNumber}
                      </TableCell>
                      <TableCell className="font-medium">
                        {row.lead?.business_name ?? "—"}
                        {hasErr ? (
                          <p className="text-xs text-destructive">
                            {row.errors.join("; ")}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-muted-foreground">
                        {row.lead?.email ?? "—"}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">
                        {[row.lead?.city, row.lead?.state]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </TableCell>
                      <TableCell>
                        {hasErr ? (
                          <span className="text-xs font-medium text-destructive">
                            Error
                          </span>
                        ) : dup ? (
                          <span className="text-xs font-medium text-amber-600">
                            Duplicate
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-emerald-600">
                            Ready
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {result.rows.length > 200 ? (
            <p className="text-xs text-muted-foreground">
              Showing first 200 of {result.rows.length} rows. All valid rows will
              be imported.
            </p>
          ) : null}

          <div className="flex items-center gap-3">
            <Button
              onClick={confirmImport}
              disabled={pending || result.validCount === 0}
              className="gap-2"
            >
              <CheckCircle2 className="h-4 w-4" />
              {pending
                ? "Importing…"
                : `Import ${result.validCount} lead${result.validCount === 1 ? "" : "s"}`}
            </Button>
            <Button
              variant="ghost"
              onClick={() => preview("")}
              disabled={pending}
            >
              Clear
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "ok" | "warn" | "err";
}) {
  const color =
    tone === "ok"
      ? "text-emerald-600"
      : tone === "warn"
        ? "text-amber-600"
        : "text-destructive";
  return (
    <div className="rounded-lg border bg-card p-3 text-center shadow-sm">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
