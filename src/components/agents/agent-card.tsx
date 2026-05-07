import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/lib/utils";
import { Phone, Mail, MapPin, Briefcase } from "lucide-react";
import type { AgentWithProfile } from "@/lib/types/agent";

interface AgentCardProps {
  agent: AgentWithProfile;
}

export function AgentCard({ agent }: AgentCardProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={agent.profiles.avatar_url ?? undefined} />
            <AvatarFallback className="text-lg">
              {getInitials(agent.profiles.full_name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-lg font-semibold">
              {agent.profiles.full_name}
            </h3>
            <Badge
              variant={agent.is_available ? "default" : "secondary"}
              className="mt-1"
            >
              {agent.is_available ? "Available" : "Unavailable"}
            </Badge>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Mail className="h-4 w-4 text-muted-foreground" />
            {agent.profiles.email}
          </div>
          {agent.profiles.phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              {agent.profiles.phone}
            </div>
          )}
          <div className="flex items-center gap-2 text-sm">
            <Briefcase className="h-4 w-4 text-muted-foreground" />
            {agent.current_lead_count} / {agent.max_active_leads} leads
          </div>
          {agent.areas_covered.length > 0 && (
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div className="flex flex-wrap gap-1">
                {agent.areas_covered.map((area) => (
                  <Badge key={area} variant="outline" className="text-xs">
                    {area}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {agent.specializations.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {agent.specializations.map((spec) => (
                <Badge key={spec} variant="secondary" className="text-xs">
                  {spec}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
