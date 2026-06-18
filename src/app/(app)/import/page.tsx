import { PageHeader } from "@/components/page-header";
import { ImportClient } from "@/components/import-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getExistingDedupeKeys } from "@/lib/data";

export const metadata = { title: "Import CSV — EPN Lead Finder" };

export default async function ImportPage() {
  const keys = await getExistingDedupeKeys();

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader
        title="Import leads from CSV"
        description="Bring in permitted public data. We validate fields, preview the result, and skip duplicates by website, email, or business name + city/state."
      />

      <div className="rounded-md border border-amber-300/50 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
        Only import data you are permitted to use. Do not upload scraped data
        that violates a site&apos;s terms, or private data collected without a
        lawful basis. Keep source attribution in the <code>source_name</code> /{" "}
        <code>source_url</code> columns.
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload &amp; preview</CardTitle>
        </CardHeader>
        <CardContent>
          <ImportClient existingKeys={Array.from(keys)} />
        </CardContent>
      </Card>
    </div>
  );
}
