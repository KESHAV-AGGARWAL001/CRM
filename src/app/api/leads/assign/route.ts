import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { applyRateLimit, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, supabase, orgId, orgRole } = auth.data;

  const rl = applyRateLimit(`lead-assign:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Only admins can reassign leads" }, { status: 403 });
  }

  const { lead_id, agent_id } = await request.json();

  if (!lead_id || !agent_id) {
    return NextResponse.json(
      { error: "lead_id and agent_id are required" },
      { status: 400 }
    );
  }

  // Verify the lead belongs to this org
  const { data: lead } = await supabase
    .from("leads")
    .select("id")
    .eq("id", lead_id)
    .eq("organization_id", orgId)
    .single();

  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  // Verify the agent belongs to this org
  const { data: agent } = await supabase
    .from("agents")
    .select("id")
    .eq("id", agent_id)
    .eq("organization_id", orgId)
    .single();

  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  const adminClient = createAdminClient();
  const { error } = await adminClient.rpc("reassign_lead", {
    p_lead_id: lead_id,
    p_new_agent_id: agent_id,
    p_assigned_by: user.id,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
