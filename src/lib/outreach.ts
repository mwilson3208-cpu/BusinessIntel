// ----------------------------------------------------------------------------
// Outreach note generator.
//
// Generates a short, personalized outreach DRAFT from available lead data.
// IMPORTANT: This never sends anything. The user must copy/export manually and
// is responsible for compliance (CAN-SPAM, opt-outs, accuracy).
// ----------------------------------------------------------------------------

import type { Lead } from "./types";
import { sanitizeText } from "./utils";

export interface OutreachOptions {
  /** Appended as a sign-off if provided (e.g. user's name / company). */
  signature?: string | null;
  /** "warm" | "direct" | "brief" tone. */
  tone?: OutreachTone;
}

export type OutreachTone = "warm" | "direct" | "brief";

function firstName(owner: string | null | undefined): string {
  const name = sanitizeText(owner).trim();
  if (!name) return "there";
  return name.split(/\s+/)[0];
}

function industryPhrase(industry: string | null | undefined): string {
  const v = sanitizeText(industry).trim();
  return v ? v.toLowerCase() : "your field";
}

/**
 * Build a personalized outreach draft. Falls back gracefully when data is
 * missing so the note always reads naturally.
 */
export function generateOutreachNote(
  lead: Pick<Lead, "owner_name" | "business_name" | "industry" | "city" | "state">,
  options: OutreachOptions = {},
): string {
  const name = firstName(lead.owner_name);
  const business = sanitizeText(lead.business_name).trim() || "your business";
  const industry = industryPhrase(lead.industry);
  const tone = options.tone ?? "warm";

  let body: string;
  switch (tone) {
    case "direct":
      body =
        `Hi ${name}, I came across ${business} and was impressed by your work in ${industry}. ` +
        `I help business owners grow their visibility, network, and authority, and I think there could be a strong fit. ` +
        `Would you be open to a short conversation?`;
      break;
    case "brief":
      body =
        `Hi ${name}, I came across ${business} and admire your work in ${industry}. ` +
        `I'd love to learn more about what you're building.`;
      break;
    case "warm":
    default:
      body =
        `Hi ${name}, I came across ${business} and noticed your work in ${industry}. ` +
        `I connect with business owners who are growing their visibility, network, and authority. ` +
        `I would enjoy learning more about what you are building.`;
      break;
  }

  const signature = sanitizeText(options.signature).trim();
  return signature ? `${body}\n\n${signature}` : body;
}
