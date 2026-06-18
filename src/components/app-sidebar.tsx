"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  Users,
  ListChecks,
  Upload,
  Download,
  Settings,
  ShieldCheck,
  Target,
} from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/search/new", label: "New Search", icon: Search },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/lists", label: "Saved Lists", icon: ListChecks },
  { href: "/import", label: "Import CSV", icon: Upload },
  { href: "/export", label: "Export Center", icon: Download },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/compliance", label: "Compliance", icon: ShieldCheck },
];

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex h-full flex-col gap-1 p-3">
      <Link
        href="/dashboard"
        className="mb-3 flex items-center gap-2 px-2 py-1 font-semibold"
        onClick={onNavigate}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Target className="h-4 w-4" />
        </span>
        <span className="text-sm">{APP_NAME}</span>
      </Link>
      {nav.map((item) => {
        const active =
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
