import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ManualLeadForm } from "@/components/manual-lead-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Add lead — EPN Lead Finder" };

export default function NewLeadPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/leads"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to leads
      </Link>
      <PageHeader
        title="Add a lead manually"
        description="Enter a lead from a permitted public source. It will be scored automatically."
      />
      <Card>
        <CardContent className="pt-6">
          <ManualLeadForm />
        </CardContent>
      </Card>
    </div>
  );
}
