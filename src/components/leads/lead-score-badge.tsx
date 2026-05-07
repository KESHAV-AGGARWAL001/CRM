import { calculateLeadScore, getScoreLabel } from "@/lib/helpers/lead-scoring";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface LeadScoreBadgeProps {
  lead: {
    email?: string | null;
    phone?: string | null;
    budget_min?: number | null;
    budget_max?: number | null;
    preferred_location?: string | null;
    property_interest?: string | null;
    stage?: string | null;
    source?: string | null;
    created_at?: string | null;
  };
}

export function LeadScoreBadge({ lead }: LeadScoreBadgeProps) {
  const score = calculateLeadScore(lead);
  const { label, variant } = getScoreLabel(score);

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        variant === "hot" && "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400",
        variant === "warm" && "border-yellow-500 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
        variant === "cold" && "border-gray-400 bg-gray-100 text-gray-600 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
      )}
    >
      {label} ({score})
    </Badge>
  );
}
