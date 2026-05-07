import { ActivityFeedItem } from "./activity-feed-item";

interface Activity {
  id: string;
  type: "stage_change" | "assignment" | "notification";
  title: string;
  description: string;
  timestamp: string;
  leadId?: string;
  leadName?: string;
}

interface ActivityFeedProps {
  activities: Activity[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-sm text-muted-foreground">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="relative space-y-0">
      <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
      {activities.map((activity) => (
        <ActivityFeedItem key={activity.id} activity={activity} />
      ))}
    </div>
  );
}
