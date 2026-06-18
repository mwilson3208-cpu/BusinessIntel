import { Badge } from "@/components/ui/badge";
import { STATUS_BADGE_STYLES } from "@/lib/constants";
import type { LeadStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  className,
}: {
  status: LeadStatus;
  className?: string;
}) {
  return (
    <Badge className={cn(STATUS_BADGE_STYLES[status], className)}>
      {status}
    </Badge>
  );
}
