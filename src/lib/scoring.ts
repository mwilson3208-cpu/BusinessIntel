// ----------------------------------------------------------------------------
// Transparent lead scoring (0–100).
//
// The score is intentionally explainable: every point is attributable to a
// concrete, visible signal. This is shown to users on the lead detail page so
// they understand exactly why a lead scored the way it did.
// ----------------------------------------------------------------------------

import type { Lead, NormalizedLead } from "./types";

export interface ScoreContext {
  /** Keyword(s) the search targeted, e.g. "coach, consultant". */
  targetKeywords?: string | null;
  /** Target city the search was scoped to. */
  targetCity?: string | null;
  /** Target state the search was scoped to. */
  targetState?: string | null;
}

export interface ScoreFactor {
  key: string;
  label: string;
  points: number;
  /** Whether this factor was earned for the given lead. */
  earned: boolean;
}

export const SCORE_RULES = {
  hasWebsite: 15,
  hasOwnerName: 20,
  hasEmail: 20,
  hasPhone: 10,
  hasSocial: 10,
  matchesKeyword: 15,
  inTargetArea: 10,
} as const;

const has = (v: string | null | undefined): boolean =>
  typeof v === "string" && v.trim().length > 0;

type ScorableLead = Partial<Lead> & Partial<NormalizedLead>;

/** Compute the full, explainable breakdown of factors for a lead. */
export function scoreFactors(
  lead: ScorableLead,
  ctx: ScoreContext = {},
): ScoreFactor[] {
  const social =
    has(lead.linkedin_url) || has(lead.facebook_url) || has(lead.instagram_url);

  const keywordMatch = matchesKeyword(lead, ctx.targetKeywords);
  const areaMatch = inTargetArea(lead, ctx.targetCity, ctx.targetState);

  return [
    {
      key: "hasWebsite",
      label: "Has a website",
      points: SCORE_RULES.hasWebsite,
      earned: has(lead.website),
    },
    {
      key: "hasOwnerName",
      label: "Has an owner / founder name",
      points: SCORE_RULES.hasOwnerName,
      earned: has(lead.owner_name),
    },
    {
      key: "hasEmail",
      label: "Has an email address",
      points: SCORE_RULES.hasEmail,
      earned: has(lead.email),
    },
    {
      key: "hasPhone",
      label: "Has a phone number",
      points: SCORE_RULES.hasPhone,
      earned: has(lead.phone),
    },
    {
      key: "hasSocial",
      label: "Has a social profile",
      points: SCORE_RULES.hasSocial,
      earned: social,
    },
    {
      key: "matchesKeyword",
      label: "Matches target keyword",
      points: SCORE_RULES.matchesKeyword,
      earned: keywordMatch,
    },
    {
      key: "inTargetArea",
      label: "Located in target area",
      points: SCORE_RULES.inTargetArea,
      earned: areaMatch,
    },
  ];
}

/** Compute the 0–100 score for a lead. */
export function computeLeadScore(
  lead: ScorableLead,
  ctx: ScoreContext = {},
): number {
  const total = scoreFactors(lead, ctx).reduce(
    (sum, f) => sum + (f.earned ? f.points : 0),
    0,
  );
  return Math.max(0, Math.min(100, total));
}

function matchesKeyword(
  lead: ScorableLead,
  keywords?: string | null,
): boolean {
  if (!has(keywords)) return false;
  const haystack = [
    lead.business_name,
    lead.industry,
    lead.title,
    lead.owner_name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (!haystack) return false;
  return keywords!
    .split(/[,;]/)
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean)
    .some((k) => haystack.includes(k));
}

function inTargetArea(
  lead: ScorableLead,
  city?: string | null,
  state?: string | null,
): boolean {
  // A national search (no city/state target) counts every lead as in-area.
  if (!has(city) && !has(state)) return true;
  const cityMatch = has(city)
    ? (lead.city ?? "").trim().toLowerCase() === city!.trim().toLowerCase()
    : true;
  const stateMatch = has(state)
    ? (lead.state ?? "").trim().toLowerCase() === state!.trim().toLowerCase()
    : true;
  return cityMatch && stateMatch;
}

export type ScoreBand = "High Match" | "Good Match" | "Review" | "Low Match";

export interface ScoreBadgeMeta {
  band: ScoreBand;
  /** Tailwind classes for the badge. */
  className: string;
}

/** Map a numeric score to a labeled band + badge styling. */
export function scoreBand(score: number): ScoreBadgeMeta {
  if (score >= 80)
    return {
      band: "High Match",
      className:
        "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300",
    };
  if (score >= 60)
    return {
      band: "Good Match",
      className:
        "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
    };
  if (score >= 40)
    return {
      band: "Review",
      className:
        "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300",
    };
  return {
    band: "Low Match",
    className:
      "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-300",
  };
}
