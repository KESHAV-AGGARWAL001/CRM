"use client";

import { Droppable } from "@hello-pangea/dnd";
import { cn } from "@/lib/utils";
import { KanbanCard } from "./kanban-card";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Stage {
  value: string;
  label: string;
  color: string;
  bgLight: string;
}

interface KanbanLead {
  id: string;
  name: string;
  phone: string;
  stage: string;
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

interface KanbanColumnProps {
  stage: Stage;
  leads: KanbanLead[];
}

export function KanbanColumn({ stage, leads }: KanbanColumnProps) {
  return (
    <div className="flex w-72 shrink-0 flex-col rounded-lg border bg-muted/50">
      <div className="flex items-center gap-2 border-b p-3">
        <span className={cn("h-3 w-3 rounded-full", stage.color)} />
        <h3 className="text-sm font-semibold">{stage.label}</h3>
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
          {leads.length}
        </span>
      </div>
      <Droppable droppableId={stage.value}>
        {(provided, snapshot) => (
          <ScrollArea className="h-[calc(100vh-280px)]">
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={cn(
                "flex flex-col gap-2 p-2 min-h-[100px] transition-colors",
                snapshot.isDraggingOver && "bg-accent/50"
              )}
            >
              {leads.map((lead, index) => (
                <KanbanCard key={lead.id} lead={lead} index={index} />
              ))}
              {provided.placeholder}
            </div>
          </ScrollArea>
        )}
      </Droppable>
    </div>
  );
}
