import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { PipelineFunnelChart } from "@/components/dashboard/pipeline-funnel-chart";
import { LeadSourceChart } from "@/components/dashboard/lead-source-chart";
import { AgentPerformanceChart } from "@/components/dashboard/agent-performance-chart";
import { TimelineTrendChart } from "@/components/dashboard/timeline-trend-chart";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { RealtimeRefresh } from "@/components/shared/realtime-refresh";
import { PIPELINE_STAGES, LEAD_SOURCES } from "@/lib/constants";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: leads } = await supabase
    .from("leads")
    .select("id, stage, source, property_type, created_at, assigned_agent_id");

  const allLeads = leads ?? [];
  const total = allLeads.length;
  const converted = allLeads.filter((l) => l.stage === "converted").length;
  const lost = allLeads.filter((l) => l.stage === "lost").length;
  const active = total - converted - lost;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const newThisMonth = allLeads.filter(
    (l) => new Date(l.created_at) >= startOfMonth
  ).length;

  const stats = {
    totalLeads: total,
    activeLeads: active,
    convertedLeads: converted,
    lostLeads: lost,
    conversionRate: total > 0 ? Math.round((converted / total) * 100) : 0,
    newLeadsThisMonth: newThisMonth,
  };

  const pipelineData = PIPELINE_STAGES.map((stage) => ({
    stage: stage.value,
    label: stage.label,
    count: allLeads.filter((l) => l.stage === stage.value).length,
    color: stage.color,
  }));

  const sourceData = LEAD_SOURCES.map((source) => ({
    source: source.value,
    label: source.label,
    count: allLeads.filter((l) => l.source === source.value).length,
  }));

  const { data: agents } = await supabase
    .from("agents")
    .select("id, current_lead_count, profiles(full_name)");

  const agentPerformance = (agents ?? []).map((agent) => {
    const agentLeads = allLeads.filter(
      (l) => l.assigned_agent_id === agent.id
    );
    const agentConverted = agentLeads.filter(
      (l) => l.stage === "converted"
    ).length;
    return {
      agentName:
        (agent.profiles as { full_name: string })?.full_name ?? "Unknown",
      totalLeads: agentLeads.length,
      converted: agentConverted,
      active: agentLeads.filter(
        (l) => l.stage !== "converted" && l.stage !== "lost"
      ).length,
      conversionRate:
        agentLeads.length > 0
          ? Math.round((agentConverted / agentLeads.length) * 100)
          : 0,
    };
  });

  const timelineTrends: { date: string; leads: number; converted: number }[] =
    [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    const monthLabel = d.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    const monthLeads = allLeads.filter((l) => {
      const created = new Date(l.created_at);
      return created >= d && created <= monthEnd;
    });
    timelineTrends.push({
      date: monthLabel,
      leads: monthLeads.length,
      converted: monthLeads.filter((l) => l.stage === "converted").length,
    });
  }

  const { data: recentHistory } = await supabase
    .from("lead_stage_history")
    .select("id, lead_id, from_stage, to_stage, changed_at, leads(name)")
    .order("changed_at", { ascending: false })
    .limit(10);

  const recentActivity = (recentHistory ?? []).map((h) => ({
    id: h.id,
    type: (h.from_stage ? "stage_change" : "new_lead") as
      | "stage_change"
      | "new_lead"
      | "assignment",
    leadName: (h.leads as { name: string })?.name ?? "Unknown",
    leadId: h.lead_id,
    description: h.from_stage
      ? `Moved from ${h.from_stage} to ${h.to_stage}`
      : `Created as ${h.to_stage}`,
    timestamp: h.changed_at,
  }));

  return (
    <div className="space-y-6">
      <RealtimeRefresh table="leads" event="INSERT" />
      <PageHeader
        title="Dashboard"
        description="Overview of your property CRM"
      />
      <StatsCards stats={stats} />
      <div className="grid gap-6 lg:grid-cols-2">
        <PipelineFunnelChart data={pipelineData} />
        <LeadSourceChart data={sourceData} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <AgentPerformanceChart data={agentPerformance} />
        <TimelineTrendChart data={timelineTrends} />
      </div>
      <RecentActivity activities={recentActivity} />
    </div>
  );
}
