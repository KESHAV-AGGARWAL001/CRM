"use client";

import { Draggable } from "@hello-pangea/dnd";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, getInitials } from "@/lib/utils";
import { getPropertyTypeLabel, getSourceLabel } from "@/lib/constants";
import { Phone, MapPin } from "lucide-react";

interface KanbanLead {
  id: string;
  name: string;
  phone: string;
  property_type: string;
  budget_min: number | null;
  budget_max: number | null;
  source: string;
  preferred_location: string | null;
  agents: {
    id: string;
    profiles: { full_name: string; avatar_url: string | null } | null;
  } | null;
}

interface KanbanCardProps {
  lead: KanbanLead;
  index: number;
}

export function KanbanCard({ lead, index }: KanbanCardProps) {
  return (
    <Draggable draggableId={lead.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
        >
          <Link href={`/leads/${lead.id}`}>
            <Card
              className={`cursor-pointer transition-shadow hover:shadow-md ${
                snapshot.isDragging ? "shadow-lg rotate-2" : ""
              }`}
            >
              <CardContent className="p-3 space-y-2">
                <div className="flex items-start justify-between">
                  <p className="font-medium text-sm leading-tight">
                    {lead.name}
                  </p>
                  {lead.agents?.profiles && (
                    <Avatar className="h-6 w-6 shrink-0">
                      <AvatarImage
                        src={lead.agents.profiles.avatar_url ?? undefined}
                      />
                      <AvatarFallback className="text-[10px]">
                        {getInitials(lead.agents.profiles.full_name)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>

                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Phone className="h-3 w-3" />
                  {lead.phone}
                </div>

                {lead.preferred_location && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    {lead.preferred_location}
                  </div>
                )}

                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                    {getPropertyTypeLabel(lead.property_type)}
                  </Badge>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                    {getSourceLabel(lead.source)}
                  </Badge>
                </div>

                {(lead.budget_min || lead.budget_max) && (
                  <p className="text-xs font-medium text-muted-foreground">
                    {lead.budget_min && lead.budget_max
                      ? `${formatCurrency(lead.budget_min)} - ${formatCurrency(lead.budget_max)}`
                      : lead.budget_min
                        ? `From ${formatCurrency(lead.budget_min)}`
                        : `Up to ${formatCurrency(lead.budget_max!)}`}
                  </p>
                )}
              </CardContent>
            </Card>
          </Link>
        </div>
      )}
    </Draggable>
  );
}
