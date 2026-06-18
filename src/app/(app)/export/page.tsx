import { Download } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getLists } from "@/lib/data";
import { getProfile } from "@/lib/auth";
import { LEAD_STATUSES } from "@/lib/types";

export const metadata = { title: "Export Center — EPN Lead Finder" };

export default async function ExportPage() {
  const [lists, profile] = await Promise.all([getLists(), getProfile()]);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title="Export center"
        description="Download your leads as a CSV. Opted-out leads are excluded by default."
      />

      <Card>
        <CardHeader>
          <CardTitle>Export to CSV</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Native GET form streams the CSV from the API route. */}
          <form action="/api/export" method="get" className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="listId">List (optional)</Label>
                <Select id="listId" name="listId" defaultValue="">
                  <option value="">All leads</option>
                  {lists.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.list_name} ({l.item_count})
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="status">Status (optional)</Label>
                <Select id="status" name="status" defaultValue="">
                  <option value="">Any status</option>
                  {LEAD_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="state">State (optional)</Label>
                <Input id="state" name="state" placeholder="TX" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="minScore">Minimum score</Label>
                <Select id="minScore" name="minScore" defaultValue="0">
                  <option value="0">Any score</option>
                  <option value="40">40+ (Review)</option>
                  <option value="60">60+ (Good)</option>
                  <option value="80">80+ (High)</option>
                </Select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="includeNotes"
                value="1"
                defaultChecked={profile.export_include_notes}
                className="h-4 w-4 accent-primary"
              />
              Include notes &amp; outreach drafts
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="includeOptOut"
                value="1"
                className="h-4 w-4 accent-primary"
              />
              Include opted-out leads (not recommended)
            </label>

            <Button type="submit" className="gap-2">
              <Download className="h-4 w-4" /> Download CSV
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="rounded-md border border-amber-300/50 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
        You are responsible for how exported data is used. Honor opt-outs, keep
        source attribution, and follow CAN-SPAM and applicable privacy laws.
      </p>
    </div>
  );
}
