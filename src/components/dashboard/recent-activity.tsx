import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import type { RecentActivity as RecentActivityType } from "@/lib/types/dashboard";
import { ArrowRight, Plus, RefreshCw } from "lucide-react";

interface RecentActivityProps {
  activities: RecentActivityType[];
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <p className="text-sm text-muted-foreground">No recent activity.</p>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3">
                <div className="mt-1 rounded-full bg-muted p-1.5">
                  {activity.type === "new_lead" ? (
                    <Plus className="h-3 w-3" />
                  ) : (
                    <RefreshCw className="h-3 w-3" />
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm">
                    <Link
                      href={`/leads/${activity.leadId}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {activity.leadName}
                    </Link>
                    {" — "}
                    {activity.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(activity.timestamp)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
