"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import type { AgentWithProfile } from "@/lib/types/agent";

interface LeadAssignmentSelectProps {
  leadId: string;
  currentAgentId: string | null;
}

export function LeadAssignmentSelect({
  leadId,
  currentAgentId,
}: LeadAssignmentSelectProps) {
  const router = useRouter();
  const [agents, setAgents] = useState<AgentWithProfile[]>([]);
  const [selectedAgent, setSelectedAgent] = useState(currentAgentId ?? "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/agents")
      .then((res) => res.json())
      .then((data) => setAgents(data.agents ?? []))
      .catch(() => {});
  }, []);

  async function handleAssign() {
    if (!selectedAgent || selectedAgent === currentAgentId) return;

    setLoading(true);
    const res = await fetch("/api/leads/assign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lead_id: leadId, agent_id: selectedAgent }),
    });

    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error ?? "Failed to reassign");
    } else {
      toast.success("Lead reassigned successfully");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-3">
      <Select value={selectedAgent} onValueChange={setSelectedAgent}>
        <SelectTrigger>
          <SelectValue placeholder="Select agent" />
        </SelectTrigger>
        <SelectContent>
          {agents.map((agent) => (
            <SelectItem key={agent.id} value={agent.id}>
              {agent.profiles.full_name} ({agent.current_lead_count}/
              {agent.max_active_leads} leads)
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        onClick={handleAssign}
        disabled={loading || !selectedAgent || selectedAgent === currentAgentId}
        className="w-full"
        size="sm"
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {currentAgentId ? "Reassign" : "Assign"} Agent
      </Button>
    </div>
  );
}
