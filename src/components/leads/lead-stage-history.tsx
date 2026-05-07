import { LeadStageBadge } from "./lead-stage-badge";
import { formatDateTime } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

interface StageHistoryItem {
  id: string;
  from_stage: string | null;
  to_stage: string;
  changed_at: string;
  profiles: { full_name: string } | null;
}

interface LeadStageHistoryProps {
  history: StageHistoryItem[];
}

export function LeadStageHistory({ history }: LeadStageHistoryProps) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No stage history yet.</p>
    );
  }

  return (
    <div className="space-y-4">
      {history.map((item) => (
        <div key={item.id} className="flex items-start gap-3">
          <div className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />
          <div className="flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {item.from_stage ? (
                <>
                  <LeadStageBadge stage={item.from_stage} />
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <LeadStageBadge stage={item.to_stage} />
                </>
              ) : (
                <>
                  <span className="text-sm text-muted-foreground">
                    Created as
                  </span>
                  <LeadStageBadge stage={item.to_stage} />
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {formatDateTime(item.changed_at)}
              {item.profiles && ` by ${item.profiles.full_name}`}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
