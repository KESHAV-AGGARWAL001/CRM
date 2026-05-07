import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { ActivityFeed } from "@/components/activity/activity-feed";

export default async function ActivityPage() {
  const supabase = await createClient();

  const { data: stageHistory } = await supabase
    .from("lead_stage_history")
    .select("id, lead_id, from_stage, to_stage, changed_at, leads(name), profiles(full_name)")
    .order("changed_at", { ascending: false })
    .limit(50);

  const { data: assignments } = await supabase
    .from("lead_assignments")
    .select("id, lead_id, assigned_at, leads(name), agents(profiles(full_name))")
    .order("assigned_at", { ascending: false })
    .limit(50);

  const activities: {
    id: string;
    type: "stage_change" | "assignment" | "notification";
    title: string;
    description: string;
    timestamp: string;
    leadId?: string;
    leadName?: string;
  }[] = [];

  (stageHistory ?? []).forEach((h) => {
    const leadName = (h.leads as { name: string })?.name ?? "Unknown";
    const changedBy = (h.profiles as { full_name: string })?.full_name;
    activities.push({
      id: `stage-${h.id}`,
      type: "stage_change",
      title: `${leadName}`,
      description: h.from_stage
        ? `Stage changed from ${h.from_stage} to ${h.to_stage}${changedBy ? ` by ${changedBy}` : ""}`
        : `Created as ${h.to_stage}`,
      timestamp: h.changed_at,
      leadId: h.lead_id,
      leadName,
    });
  });

  (assignments ?? []).forEach((a) => {
    const leadName = (a.leads as { name: string })?.name ?? "Unknown";
    const agentName =
      (a.agents as { profiles: { full_name: string } })?.profiles?.full_name ?? "Unknown";
    activities.push({
      id: `assign-${a.id}`,
      type: "assignment",
      title: `${leadName}`,
      description: `Assigned to ${agentName}`,
      timestamp: a.assigned_at,
      leadId: a.lead_id,
      leadName,
    });
  });

  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity"
        description="Recent activity across your organization"
      />
      <ActivityFeed activities={activities.slice(0, 50)} />
    </div>
  );
}
