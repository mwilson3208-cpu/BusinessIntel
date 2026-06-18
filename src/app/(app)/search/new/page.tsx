import { PageHeader } from "@/components/page-header";
import { NewSearchForm } from "@/components/new-search-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SOURCE_OPTIONS } from "@/lib/constants";
import { getProfile } from "@/lib/auth";

export const metadata = { title: "New Search — EPN Lead Finder" };

export default async function NewSearchPage() {
  const profile = await getProfile();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="New lead search"
        description="Define your target and source. Results are scored and saved to your Leads."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Search criteria</CardTitle>
          </CardHeader>
          <CardContent>
            <NewSearchForm
              defaultState={profile.default_state}
              defaultAudience={profile.default_target_audience}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sources</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {SOURCE_OPTIONS.map((s) => (
              <div key={s.value} className="rounded-md border p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{s.label}</span>
                  <span
                    className={
                      s.status === "active"
                        ? "rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : "rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                    }
                  >
                    {s.status === "active" ? "Ready" : "Needs key"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {s.description}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
