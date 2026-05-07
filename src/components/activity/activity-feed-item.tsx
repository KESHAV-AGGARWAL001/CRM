import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ArrowRight, UserPlus, Bell } from "lucide-react";

interface Activity {
  id: string;
  type: "stage_change" | "assignment" | "notification";
  title: string;
  description: string;
  timestamp: string;
  leadId?: string;
  leadName?: string;
}

const typeConfig = {
  stage_change: { icon: ArrowRight, color: "bg-blue-500" },
  assignment: { icon: UserPlus, color: "bg-green-500" },
  notification: { icon: Bell, color: "bg-yellow-500" },
};

export function ActivityFeedItem({ activity }: { activity: Activity }) {
  const { icon: Icon, color } = typeConfig[activity.type];

  const content = (
    <div className="relative flex items-start gap-4 py-3 pl-10 pr-4">
      <div
        className={`absolute left-2.5 top-4 flex h-3 w-3 items-center justify-center rounded-full ${color} ring-4 ring-background`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
          <p className="text-sm font-medium truncate">{activity.title}</p>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{activity.description}</p>
        <p className="mt-1 text-xs text-muted-foreground/60">
          {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
        </p>
      </div>
    </div>
  );

  if (activity.leadId) {
    return (
      <Link
        href={`/leads/${activity.leadId}`}
        className="block rounded-lg transition-colors hover:bg-muted/50"
      >
        {content}
      </Link>
    );
  }

  return content;
}
