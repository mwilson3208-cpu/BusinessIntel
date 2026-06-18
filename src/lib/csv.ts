import Papa from "papaparse";
import { CSV_COLUMNS } from "./constants";
import type { NormalizedLead } from "./types";
import { csvRowSchema } from "./validations";
import { leadDedupeKeys } from "./utils";

// ----------------------------------------------------------------------------
// CSV import: parse -> validate -> normalize -> dedupe -> preview.
// ----------------------------------------------------------------------------

export interface ParsedRow {
  /** 1-based row number in the source file (excluding header). */
  rowNumber: number;
  lead: NormalizedLead | null;
  errors: string[];
  /** Set when this row duplicates another row in the same file. */
  duplicateInFile: boolean;
  /** Set when this row duplicates a lead already saved in the account. */
  duplicateExisting: boolean;
}

export interface CsvParseResult {
  rows: ParsedRow[];
  /** Header columns recognized in the file. */
  recognizedColumns: string[];
  /** Columns in the file we don't know about (ignored, surfaced to user). */
  unknownColumns: string[];
  /** Required header columns missing from the file. */
  missingColumns: string[];
  validCount: number;
  errorCount: number;
  duplicateCount: number;
}

const REQUIRED_COLUMNS = ["business_name"];

function toNull(v: string | undefined): string | null {
  const t = (v ?? "").trim();
  return t.length ? t : null;
}

/**
 * Parse CSV text into validated, normalized, de-duplicated rows ready for an
 * import preview. `existingKeys` is the set of dedupe keys for leads already in
 * the account (built from {@link leadDedupeKeys}).
 */
export function parseLeadsCsv(
  csvText: string,
  existingKeys: Set<string> = new Set(),
): CsvParseResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_"),
  });

  const fileColumns = parsed.meta.fields ?? [];
  const recognizedColumns = fileColumns.filter((c) =>
    (CSV_COLUMNS as readonly string[]).includes(c),
  );
  const unknownColumns = fileColumns.filter(
    (c) => !(CSV_COLUMNS as readonly string[]).includes(c),
  );
  const missingColumns = REQUIRED_COLUMNS.filter(
    (c) => !fileColumns.includes(c),
  );

  const rows: ParsedRow[] = [];
  const seenInFile = new Set<string>();

  parsed.data.forEach((raw, idx) => {
    const rowNumber = idx + 1;
    const errors: string[] = [];

    const candidate = {
      business_name: toNull(raw.business_name) ?? "",
      owner_name: toNull(raw.owner_name),
      title: toNull(raw.title),
      website: toNull(raw.website),
      email: toNull(raw.email),
      phone: toNull(raw.phone),
      city: toNull(raw.city),
      state: toNull(raw.state),
      zip: toNull(raw.zip),
      industry: toNull(raw.industry),
      source_name: toNull(raw.source_name),
      source_url: toNull(raw.source_url),
      linkedin_url: toNull(raw.linkedin_url),
      facebook_url: toNull(raw.facebook_url),
      instagram_url: toNull(raw.instagram_url),
    };

    const result = csvRowSchema.safeParse(candidate);
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path.join(".") || "row";
        errors.push(`${field}: ${issue.message}`);
      }
    }

    // Light email sanity check (the schema treats email as optional string).
    if (candidate.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate.email)) {
      errors.push("email: looks invalid");
    }

    let duplicateInFile = false;
    let duplicateExisting = false;

    const lead: NormalizedLead | null =
      errors.length === 0
        ? {
            business_name: candidate.business_name,
            owner_name: candidate.owner_name,
            title: candidate.title,
            website: candidate.website,
            email: candidate.email,
            phone: candidate.phone,
            city: candidate.city,
            state: candidate.state,
            zip: candidate.zip,
            industry: candidate.industry,
            source_name: candidate.source_name ?? "CSV Import",
            source_url: candidate.source_url,
            linkedin_url: candidate.linkedin_url,
            facebook_url: candidate.facebook_url,
            instagram_url: candidate.instagram_url,
          }
        : null;

    if (lead) {
      const keys = leadDedupeKeys(lead);
      duplicateExisting = keys.some((k) => existingKeys.has(k));
      duplicateInFile = keys.some((k) => seenInFile.has(k));
      if (!duplicateInFile && !duplicateExisting) {
        keys.forEach((k) => seenInFile.add(k));
      }
    }

    rows.push({
      rowNumber,
      lead,
      errors,
      duplicateInFile,
      duplicateExisting,
    });
  });

  const validCount = rows.filter(
    (r) => r.lead && !r.duplicateInFile && !r.duplicateExisting,
  ).length;
  const errorCount = rows.filter((r) => r.errors.length > 0).length;
  const duplicateCount = rows.filter(
    (r) => r.duplicateInFile || r.duplicateExisting,
  ).length;

  return {
    rows,
    recognizedColumns,
    unknownColumns,
    missingColumns,
    validCount,
    errorCount,
    duplicateCount,
  };
}

/** Serialize leads to a CSV string for export. */
export function leadsToCsv(
  leads: Array<Record<string, unknown>>,
  columns: string[],
): string {
  return Papa.unparse({
    fields: columns,
    data: leads.map((l) => columns.map((c) => l[c] ?? "")),
  });
}
