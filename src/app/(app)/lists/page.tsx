import { PageHeader } from "@/components/page-header";
import { ListsClient } from "@/components/lists-client";
import { getLists } from "@/lib/data";

export const metadata = { title: "Saved Lists — EPN Lead Finder" };

export default async function ListsPage() {
  const lists = await getLists();
  return (
    <div className="space-y-5">
      <PageHeader
        title="Saved lists"
        description="Group leads into focused lists for outreach campaigns and exports."
      />
      <ListsClient lists={lists} />
    </div>
  );
}
