import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  Linkedin,
  Facebook,
  Instagram,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ScoreBadge } from "@/components/score-badge";
import { StatusBadge } from "@/components/status-badge";
import { LeadEditForm } from "@/components/lead-edit-form";
import { OutreachGenerator } from "@/components/outreach-generator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getActivityForLead, getLead, getSearch } from "@/lib/data";
import { scoreFactors } from "@/lib/scoring";
import type { Lead, LeadStatus } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Lead — EPN Lead Finder" };

export default async function LeadDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const lead = await getLead(params.id);
  if (!lead) notFound();

  const activity = await getActivityForLead(lead.id);

  // Use the originating search's context so the breakdown reflects how the
  // stored score was actually computed (empty context for manual/CSV leads).
  const search = lead.search_id ? await getSearch(lead.search_id) : null;
  const factors = scoreFactors(lead, {
    targetKeywords: search?.industry_keywords ?? null,
    targetCity: search?.location_city ?? null,
    targetState: search?.location_state ?? null,
  });

  const contact = [
    { icon: Globe, label: lead.website, href: lead.website },
    { icon: Mail, label: lead.email, href: lead.email ? `mailto:${lead.email}` : null },
    { icon: Phone, label: lead.phone, href: lead.phone ? `tel:${lead.phone}` : null },
    {
      icon: MapPin,
      label: [lead.city, lead.state, lead.zip].filter(Boolean).join(", "),
      href: null,
    },
  ].filter((c) => c.label);

  const socials = [
    { icon: Linkedin, href: lead.linkedin_url },
    { icon: Facebook, href: lead.facebook_url },
    { icon: Instagram, href: lead.instagram_url },
  ].filter((s) => s.href);

  return (
    <div className="space-y-5">
      <Link
        href="/leads"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to leads
      </Link>

      <PageHeader
        title={lead.business_name}
        description={
          [lead.owner_name, lead.title].filter(Boolean).join(" · ") || undefined
        }
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={lead.status as LeadStatus} />
            <ScoreBadge score={lead.lead_score} />
          </div>
        }
      />

      {lead.opt_out ? (
        <div className="flex items-center gap-2 rounded-md border border-rose-300/60 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
          <ShieldAlert className="h-4 w-4" />
          This lead has opted out. Do not contact them.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Edit lead</CardTitle>
              <CardDescription>
                Changes recompute the lead score automatically.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LeadEditForm lead={lead} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Outreach note generator</CardTitle>
              <CardDescription>
                Generate a personalized draft from this lead&apos;s data. You
                copy/export and send it yourself — nothing is sent automatically.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <OutreachGenerator
                leadId={lead.id}
                initialNote={lead.outreach_note}
                optedOut={lead.opt_out}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status history</CardTitle>
            </CardHeader>
            <CardContent>
              {activity.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No activity recorded yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {activity.map((a) => (
                    <li key={a.id} className="flex gap-3 text-sm">
                      <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                      <div>
                        <p>
                          <span className="font-medium capitalize">
                            {a.action_type.replace(/_/g, " ")}
                          </span>
                          {a.action_note ? ` — ${a.action_note}` : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(a.created_at)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-4 w-4" /> Contact details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {contact.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <c.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {c.href ? (
                    <a
                      href={c.href}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate text-primary hover:underline"
                    >
                      {c.label}
                    </a>
                  ) : (
                    <span className="truncate">{c.label}</span>
                  )}
                </div>
              ))}
              {socials.length > 0 ? (
                <div className="flex gap-2 pt-1">
                  {socials.map((s, i) => (
                    <a
                      key={i}
                      href={s.href!}
                      target="_blank"
                      rel="noreferrer"
                      className="flex h-8 w-8 items-center justify-center rounded-md border hover:bg-accent"
                    >
                      <s.icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              ) : null}
              {(lead.tags ?? []).length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {lead.tags.map((t) => (
                    <Badge
                      key={t}
                      className="border-slate-200 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {t}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Score explanation</CardTitle>
              <CardDescription>
                Why this lead scored {lead.lead_score}/100.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {factors.map((f) => (
                <div
                  key={f.key}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="flex items-center gap-2">
                    {f.earned ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-muted-foreground/50" />
                    )}
                    {f.label}
                  </span>
                  <span
                    className={
                      f.earned
                        ? "font-medium text-emerald-600"
                        : "text-muted-foreground"
                    }
                  >
                    {f.earned ? `+${f.points}` : "0"}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Source attribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">Source: </span>
                {lead.source_name ?? "Unknown"}
              </p>
              {lead.source_url ? (
                <a
                  href={lead.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  View source <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
              <p className="text-xs text-muted-foreground">
                Added {formatDateTime(lead.created_at)}.
              </p>
              <p className="mt-2 rounded-md border border-amber-300/50 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                Compliance reminder: verify this information from the original
                source before any outreach, keep the attribution, and respect
                opt-out requests.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
