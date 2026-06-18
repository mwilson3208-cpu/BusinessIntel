import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireUser();
  const label =
    (user.user_metadata?.full_name as string) || user.email || "Account";
  return <AppShell userLabel={label}>{children}</AppShell>;
}
