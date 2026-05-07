import { NextRequest, NextResponse } from "next/server";
import { updateAgentSchema } from "@/lib/validations/agent";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { supabase, orgId } = auth.data;

  const rl = applyRateLimit(`agent:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { data: agent, error } = await supabase
    .from("agents")
    .select("*, profiles(full_name, email, phone, avatar_url, is_active)")
    .eq("id", params.id)
    .eq("organization_id", orgId)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  const { data: leads } = await supabase
    .from("leads")
    .select("id, name, stage, property_type, created_at")
    .eq("assigned_agent_id", params.id)
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false })
    .limit(20);

  return NextResponse.json({ agent, leads: leads ?? [] });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { supabase, orgId, orgRole } = auth.data;

  const rl = applyRateLimit(`agent:patch:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateAgentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { full_name, phone, is_active, ...agentFields } = parsed.data;

  if (Object.keys(agentFields).length > 0) {
    const { error } = await supabase
      .from("agents")
      .update(agentFields)
      .eq("id", params.id)
      .eq("organization_id", orgId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (full_name || phone !== undefined || is_active !== undefined) {
    const { data: agent } = await supabase
      .from("agents")
      .select("profile_id")
      .eq("id", params.id)
      .eq("organization_id", orgId)
      .single();

    if (agent) {
      const profileUpdate: Record<string, unknown> = {};
      if (full_name) profileUpdate.full_name = full_name;
      if (phone !== undefined) profileUpdate.phone = phone;
      if (is_active !== undefined) profileUpdate.is_active = is_active;

      await supabase
        .from("profiles")
        .update(profileUpdate)
        .eq("id", agent.profile_id);
    }
  }

  const { data: updatedAgent } = await supabase
    .from("agents")
    .select("*, profiles(full_name, email, phone, avatar_url, is_active)")
    .eq("id", params.id)
    .eq("organization_id", orgId)
    .single();

  return NextResponse.json({ agent: updatedAgent });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { supabase, orgId, orgRole } = auth.data;

  const rl = applyRateLimit(`agent:del:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase
    .from("agents")
    .delete()
    .eq("id", params.id)
    .eq("organization_id", orgId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
