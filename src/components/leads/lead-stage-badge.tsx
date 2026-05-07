import { cn } from "@/lib/utils";
import { getStageConfig } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";

interface LeadStageBadgeProps {
  stage: string;
  className?: string;
}

export function LeadStageBadge({ stage, className }: LeadStageBadgeProps) {
  const config = getStageConfig(stage);
  return (
    <Badge variant="outline" className={cn("font-medium", config.textColor, config.bgLight, className)}>
      <span className={cn("mr-1.5 h-2 w-2 rounded-full", config.color)} />
      {config.label}
    </Badge>
  );
}
