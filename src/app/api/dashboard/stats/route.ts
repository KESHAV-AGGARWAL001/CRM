import { NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { applyRateLimit, RATE_LIMIT_READ } from "@/lib/helpers/with-rate-limit";

export async function GET() {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { orgId, supabase } = auth.data;

  const rl = applyRateLimit(`dashboard:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  // Get all leads for this organization
  const { data: leads } = await supabase
    .from("leads")
    .select("id, stage, source, property_type, created_at, assigned_agent_id")
    .eq("organization_id", orgId);

  if (!leads) {
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }

  const total = leads.length;
  const converted = leads.filter((l) => l.stage === "converted").length;
  const lost = leads.filter((l) => l.stage === "lost").length;
  const active = total - converted - lost;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const newThisMonth = leads.filter(
    (l) => new Date(l.created_at) >= startOfMonth
  ).length;

  // Pipeline funnel
  const stageCounts: Record<string, number> = {};
  leads.forEach((l) => {
    stageCounts[l.stage] = (stageCounts[l.stage] || 0) + 1;
  });

  // Source analytics
  const sourceCounts: Record<string, number> = {};
  leads.forEach((l) => {
    sourceCounts[l.source] = (sourceCounts[l.source] || 0) + 1;
  });

  // Agent performance
  const { data: agents } = await supabase
    .from("agents")
    .select("id, current_lead_count, profiles(full_name)")
    .eq("organization_id", orgId);

  const agentPerformance = (agents ?? []).map((agent) => {
    const agentLeads = leads.filter(
      (l) => l.assigned_agent_id === agent.id
    );
    const agentConverted = agentLeads.filter(
      (l) => l.stage === "converted"
    ).length;
    return {
      agentName: (agent.profiles as { full_name: string })?.full_name ?? "Unknown",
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

  // Timeline trends (last 6 months)
  const timelineTrends: { date: string; leads: number; converted: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    const monthLabel = d.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    const monthLeads = leads.filter((l) => {
      const created = new Date(l.created_at);
      return created >= d && created <= monthEnd;
    });
    timelineTrends.push({
      date: monthLabel,
      leads: monthLeads.length,
      converted: monthLeads.filter((l) => l.stage === "converted").length,
    });
  }

  // Recent activity
  const { data: recentHistory } = await supabase
    .from("lead_stage_history")
    .select("id, lead_id, from_stage, to_stage, changed_at, leads(name)")
    .eq("organization_id", orgId)
    .order("changed_at", { ascending: false })
    .limit(10);

  const recentActivity = (recentHistory ?? []).map((h) => ({
    id: h.id,
    type: h.from_stage ? "stage_change" : "new_lead",
    leadName: (h.leads as { name: string })?.name ?? "Unknown",
    leadId: h.lead_id,
    description: h.from_stage
      ? `Moved from ${h.from_stage} to ${h.to_stage}`
      : `Created as ${h.to_stage}`,
    timestamp: h.changed_at,
  }));

  return NextResponse.json({
    stats: {
      totalLeads: total,
      activeLeads: active,
      convertedLeads: converted,
      lostLeads: lost,
      conversionRate: total > 0 ? Math.round((converted / total) * 100) : 0,
      newLeadsThisMonth: newThisMonth,
    },
    pipeline: stageCounts,
    sources: sourceCounts,
    agentPerformance,
    timelineTrends,
    recentActivity,
  });
}
