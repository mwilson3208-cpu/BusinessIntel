import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes safely (conditional + de-duplicated). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format an ISO date string as a short, human-readable date. */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Format an ISO date string with time. */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Sanitize free-text user input that may be rendered back to the page.
 * Strips angle brackets and ASCII control characters to prevent HTML injection
 * in notes/outreach fields. (We render as text, but this is defense-in-depth.)
 */
export function sanitizeText(input: string | null | undefined): string {
  if (!input) return "";
  return input
    .replace(/[<>]/g, "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .trim();
}

/** Normalize a website/URL string for comparison + storage. */
export function normalizeUrl(url: string | null | undefined): string {
  if (!url) return "";
  return url
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
}

/** Normalize an email for duplicate comparison. */
export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

/** Build a stable dedupe key for a lead based on website, email, or name+geo. */
export function leadDedupeKeys(lead: {
  business_name?: string | null;
  website?: string | null;
  email?: string | null;
  city?: string | null;
  state?: string | null;
}): string[] {
  const keys: string[] = [];
  const website = normalizeUrl(lead.website);
  const email = normalizeEmail(lead.email);
  if (website) keys.push(`web:${website}`);
  if (email) keys.push(`email:${email}`);
  const name = (lead.business_name ?? "").trim().toLowerCase();
  if (name) {
    const city = (lead.city ?? "").trim().toLowerCase();
    const state = (lead.state ?? "").trim().toLowerCase();
    keys.push(`name:${name}|${city}|${state}`);
  }
  return keys;
}

/** Truncate a string for table display. */
export function truncate(value: string | null | undefined, max = 40): string {
  if (!value) return "";
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}
