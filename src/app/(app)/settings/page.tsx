import { PageHeader } from "@/components/page-header";
import { SettingsForm } from "@/components/settings-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProfile } from "@/lib/auth";

export const metadata = { title: "Settings — EPN Lead Finder" };

export default async function SettingsPage() {
  const profile = await getProfile();
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title="Settings"
        description="Personalize defaults for searches, exports, and outreach."
      />
      <Card>
        <CardHeader>
          <CardTitle>Profile &amp; preferences</CardTitle>
        </CardHeader>
        <CardContent>
          <SettingsForm profile={profile} />
        </CardContent>
      </Card>
    </div>
  );
}
