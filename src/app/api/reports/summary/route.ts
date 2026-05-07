import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { applyRateLimit, RATE_LIMIT_READ } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`reports:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  // Only owners and admins can access reports
  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") || "30";
  const daysAgo = parseInt(period);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysAgo);

  const { data: leads } = await supabase
    .from("leads")
    .select(`
      id, stage, source, property_type, budget_min, budget_max,
      created_at, updated_at, assigned_agent_id,
      agents:assigned_agent_id(id, profiles(full_name))
    `)
    .eq("organization_id", orgId)
    .gte("created_at", startDate.toISOString());

  const allLeads = leads || [];

  const byStage: Record<string, number> = {};
  const bySource: Record<string, number> = {};
  const byAgent: Record<string, { name: string; total: number; converted: number }> = {};

  let totalBudget = 0;
  let budgetCount = 0;

  allLeads.forEach((lead) => {
    byStage[lead.stage] = (byStage[lead.stage] || 0) + 1;
    bySource[lead.source] = (bySource[lead.source] || 0) + 1;

    if (lead.budget_max) {
      totalBudget += Number(lead.budget_max);
      budgetCount++;
    }

    const agentData = lead.agents as Record<string, unknown> | null;
    const agentProfile = agentData?.profiles as Record<string, string> | null;
    if (agentData && agentProfile) {
      const agentId = lead.assigned_agent_id as string;
      if (!byAgent[agentId]) {
        byAgent[agentId] = { name: agentProfile.full_name, total: 0, converted: 0 };
      }
      byAgent[agentId].total++;
      if (lead.stage === "converted") {
        byAgent[agentId].converted++;
      }
    }
  });

  const totalLeads = allLeads.length;
  const converted = byStage["converted"] || 0;
  const conversionRate = totalLeads > 0 ? ((converted / totalLeads) * 100).toFixed(1) : "0";
  const avgBudget = budgetCount > 0 ? Math.round(totalBudget / budgetCount) : 0;

  return NextResponse.json({
    period: daysAgo,
    totalLeads,
    converted,
    conversionRate: parseFloat(conversionRate),
    avgBudget,
    byStage,
    bySource,
    byAgent: Object.values(byAgent).sort((a, b) => b.total - a.total),
    activeLeads: totalLeads - (byStage["converted"] || 0) - (byStage["lost"] || 0),
  });
}
