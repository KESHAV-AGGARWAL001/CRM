"use client";

import { useState, useCallback } from "react";
import {
  DragDropContext,
  type DropResult,
} from "@hello-pangea/dnd";
import { toast } from "sonner";
import { PIPELINE_STAGES } from "@/lib/constants";
import { KanbanColumn } from "./kanban-column";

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

interface KanbanBoardProps {
  initialLeads: KanbanLead[];
}

export function KanbanBoard({ initialLeads }: KanbanBoardProps) {
  const [leads, setLeads] = useState(initialLeads);

  const getLeadsByStage = useCallback(
    (stage: string) => leads.filter((lead) => lead.stage === stage),
    [leads]
  );

  async function handleDragEnd(result: DropResult) {
    const { draggableId, destination, source } = result;

    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const newStage = destination.droppableId;
    const oldStage = source.droppableId;

    if (newStage === oldStage) return;

    // Optimistic update
    setLeads((prev) =>
      prev.map((lead) =>
        lead.id === draggableId ? { ...lead, stage: newStage } : lead
      )
    );

    const res = await fetch(`/api/leads/${draggableId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: newStage }),
    });

    if (!res.ok) {
      // Revert on failure
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === draggableId ? { ...lead, stage: oldStage } : lead
        )
      );
      toast.error("Failed to update lead stage");
    } else {
      const stageLabel = PIPELINE_STAGES.find(
        (s) => s.value === newStage
      )?.label;
      toast.success(`Lead moved to ${stageLabel}`);
    }
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => (
          <KanbanColumn
            key={stage.value}
            stage={stage}
            leads={getLeadsByStage(stage.value)}
          />
        ))}
      </div>
    </DragDropContext>
  );
}
