import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getInitials } from "@/lib/utils";
import { EmptyState } from "@/components/shared/empty-state";
import { Users } from "lucide-react";
import type { AgentWithProfile } from "@/lib/types/agent";

interface AgentListProps {
  agents: AgentWithProfile[];
}

export function AgentList({ agents }: AgentListProps) {
  if (agents.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No agents yet"
        description="Add your first agent to start assigning leads."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {agents.map((agent) => (
        <Link key={agent.id} href={`/agents/${agent.id}`}>
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage
                    src={agent.profiles.avatar_url ?? undefined}
                  />
                  <AvatarFallback>
                    {getInitials(agent.profiles.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {agent.profiles.full_name}
                  </p>
                  <p className="text-sm text-muted-foreground truncate">
                    {agent.profiles.email}
                  </p>
                </div>
                <Badge
                  variant={agent.is_available ? "default" : "secondary"}
                >
                  {agent.is_available ? "Active" : "Inactive"}
                </Badge>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                <span>
                  {agent.current_lead_count}/{agent.max_active_leads} leads
                </span>
                {agent.areas_covered.length > 0 && (
                  <span className="truncate ml-2">
                    {agent.areas_covered.slice(0, 2).join(", ")}
                    {agent.areas_covered.length > 2 &&
                      ` +${agent.areas_covered.length - 2}`}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
