import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createAgentSchema } from "@/lib/validations/agent";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { checkPlanLimit } from "@/lib/helpers/plan-limits";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET() {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { supabase, orgId } = auth.data;

  const rl = applyRateLimit(`agents:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { data: agents, error } = await supabase
    .from("agents")
    .select("*, profiles(full_name, email, phone, avatar_url, is_active)")
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ agents });
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { supabase, orgId, orgRole } = auth.data;

  const rl = applyRateLimit(`agents:post:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Check plan limit for agents
  const limitCheck = await checkPlanLimit(supabase, orgId, "agents");
  if (!limitCheck.allowed) {
    return NextResponse.json(
      {
        error: "Plan limit reached",
        message: `You have reached the maximum of ${limitCheck.limit} agents for your plan. Please upgrade to add more.`,
        current: limitCheck.current,
        limit: limitCheck.limit,
      },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = createAgentSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();

  // Create auth user
  const { data: authData, error: authError } =
    await adminClient.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: {
        full_name: parsed.data.full_name,
        role: "agent",
        organization_id: orgId,
      },
    });

  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 500 });
  }

  // Update profile with phone and organization_id
  await adminClient
    .from("profiles")
    .update({ phone: parsed.data.phone, organization_id: orgId })
    .eq("id", authData.user.id);

  // Create agent record
  const { data: agent, error: agentError } = await adminClient
    .from("agents")
    .insert({
      profile_id: authData.user.id,
      areas_covered: parsed.data.areas_covered,
      specializations: parsed.data.specializations,
      max_active_leads: parsed.data.max_active_leads,
      organization_id: orgId,
    })
    .select("*, profiles(full_name, email, phone, avatar_url, is_active)")
    .single();

  if (agentError) {
    return NextResponse.json({ error: agentError.message }, { status: 500 });
  }

  // Create organization membership for the new agent
  await adminClient
    .from("organization_members")
    .insert({
      organization_id: orgId,
      profile_id: authData.user.id,
      role: "agent",
      is_active: true,
    });

  return NextResponse.json({ agent }, { status: 201 });
}
