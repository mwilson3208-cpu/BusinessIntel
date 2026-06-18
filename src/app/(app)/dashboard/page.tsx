import Link from "next/link";
import {
  Users,
  Bookmark,
  CalendarPlus,
  Star,
  Search,
  Upload,
  Download,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { ScoreBadge } from "@/components/score-badge";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDashboardStats } from "@/lib/data";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/types";
import { STATUS_BADGE_STYLES } from "@/lib/constants";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard — EPN Lead Finder" };

const quickActions = [
  { href: "/search/new", label: "New Search", icon: Search },
  { href: "/import", label: "Import CSV", icon: Upload },
  { href: "/leads", label: "View Leads", icon: Users },
  { href: "/export", label: "Export", icon: Download },
];

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Your lead pipeline at a glance."
        actions={
          <Link
            href="/search/new"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            <Search className="h-4 w-4" /> New Search
          </Link>
        }
      />

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quickActions.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="flex items-center gap-3 rounded-lg border bg-card p-4 text-sm font-medium shadow-sm transition-colors hover:bg-accent"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
              <a.icon className="h-4 w-4" />
            </span>
            {a.label}
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total leads" value={stats.total} icon={Users} />
        <StatCard label="Saved & active" value={stats.saved} icon={Bookmark} />
        <StatCard
          label="New this week"
          value={stats.newThisWeek}
          icon={CalendarPlus}
        />
        <StatCard
          label="High-quality (80+)"
          value={stats.highQuality}
          icon={Star}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent leads */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Recent leads</CardTitle>
            <Link
              href="/leads"
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {stats.recentLeads.length === 0 ? (
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No leads yet"
                description="Run a search or import a CSV to get started."
                actionLabel="New Search"
                actionHref="/search/new"
              />
            ) : (
              <ul className="divide-y">
                {stats.recentLeads.map((lead) => (
                  <li key={lead.id}>
                    <Link
                      href={`/leads/${lead.id}`}
                      className="flex items-center justify-between gap-3 py-3 hover:bg-accent/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {lead.business_name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {lead.owner_name ? `${lead.owner_name} · ` : ""}
                          {[lead.city, lead.state].filter(Boolean).join(", ") ||
                            "—"}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <StatusBadge status={lead.status as LeadStatus} />
                        <ScoreBadge score={lead.lead_score} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Status breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Lead status breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {stats.total === 0 ? (
              <p className="text-sm text-muted-foreground">
                No data yet.
              </p>
            ) : (
              LEAD_STATUSES.map((status) => {
                const count = stats.statusBreakdown[status] ?? 0;
                if (count === 0) return null;
                const pct = Math.round((count / stats.total) * 100);
                return (
                  <div key={status}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span>{status}</span>
                      <span className="text-muted-foreground">{count}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          STATUS_BADGE_STYLES[status as LeadStatus]
                            .split(" ")
                            .find((c) => c.startsWith("bg-")) ?? "bg-primary",
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent searches */}
        <Card>
          <CardHeader>
            <CardTitle>Recent searches</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentSearches.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No searches yet.{" "}
                <Link href="/search/new" className="text-primary hover:underline">
                  Create one
                </Link>
                .
              </p>
            ) : (
              <ul className="divide-y">
                {stats.recentSearches.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/leads?searchId=${s.id}`}
                      className="flex items-center justify-between py-3 text-sm hover:bg-accent/50"
                    >
                      <span className="font-medium">{s.search_name}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(s.created_at)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Recently imported */}
        <Card>
          <CardHeader>
            <CardTitle>Recently imported leads</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentlyImported.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nothing imported yet.{" "}
                <Link href="/import" className="text-primary hover:underline">
                  Import a CSV
                </Link>
                .
              </p>
            ) : (
              <ul className="divide-y">
                {stats.recentlyImported.map((lead) => (
                  <li key={lead.id}>
                    <Link
                      href={`/leads/${lead.id}`}
                      className="flex items-center justify-between py-3 text-sm hover:bg-accent/50"
                    >
                      <span className="truncate font-medium">
                        {lead.business_name}
                      </span>
                      <ScoreBadge score={lead.lead_score} showNumber={false} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <p className="rounded-md border border-amber-300/50 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
        Reminder: Use only permitted public data sources, respect opt-outs, and
        verify information before any outreach. See the{" "}
        <Link href="/compliance" className="font-medium underline">
          Compliance
        </Link>{" "}
        page.
      </p>
    </div>
  );
}
