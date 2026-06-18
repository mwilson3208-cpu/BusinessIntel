import { Badge } from "@/components/ui/badge";
import { scoreBand } from "@/lib/scoring";
import { cn } from "@/lib/utils";

export function ScoreBadge({
  score,
  showNumber = true,
  className,
}: {
  score: number;
  showNumber?: boolean;
  className?: string;
}) {
  const { band, className: bandClass } = scoreBand(score);
  return (
    <Badge className={cn(bandClass, className)}>
      {showNumber ? `${score} · ${band}` : band}
    </Badge>
  );
}
