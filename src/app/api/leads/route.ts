import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createLeadSchema } from "@/lib/validations/lead";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { checkPlanLimit } from "@/lib/helpers/plan-limits";
import { sanitizeSearchInput } from "@/lib/helpers/sanitize";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { supabase, orgId } = auth.data;

  const rl = applyRateLimit(`leads:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");
  const stage = searchParams.get("stage");
  const source = searchParams.get("source");
  const propertyType = searchParams.get("property_type");
  const search = searchParams.get("search");
  const agentId = searchParams.get("agent_id");

  const offset = (page - 1) * limit;

  let query = supabase
    .from("leads")
    .select(
      "*, agents(id, profiles(full_name, email, avatar_url))",
      { count: "exact" }
    )
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (stage) query = query.eq("stage", stage);
  if (source) query = query.eq("source", source);
  if (propertyType) query = query.eq("property_type", propertyType);
  if (agentId) query = query.eq("assigned_agent_id", agentId);
  if (search) {
    const s = sanitizeSearchInput(search);
    query = query.or(
      `name.ilike.%${s}%,phone.ilike.%${s}%,email.ilike.%${s}%,preferred_location.ilike.%${s}%`
    );
  }

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    leads: data,
    total: count,
    page,
    limit,
    totalPages: Math.ceil((count ?? 0) / limit),
  });
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, supabase, orgId } = auth.data;

  const rl = applyRateLimit(`leads:post:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  // Check plan limit for leads
  const limitCheck = await checkPlanLimit(supabase, orgId, "leads");
  if (!limitCheck.allowed) {
    return NextResponse.json(
      {
        error: "Plan limit reached",
        message: `You have reached the maximum of ${limitCheck.limit} leads for your plan. Please upgrade to add more.`,
        current: limitCheck.current,
        limit: limitCheck.limit,
      },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = createLeadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const leadData: Record<string, unknown> = {
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    property_interest: parsed.data.property_interest || null,
    budget_min: parsed.data.budget_min || null,
    budget_max: parsed.data.budget_max || null,
    source: parsed.data.source,
    preferred_location: parsed.data.preferred_location || null,
    property_type: parsed.data.property_type,
    expected_timeline: parsed.data.expected_timeline || null,
    notes: parsed.data.notes || null,
    created_by: user.id,
    stage: "new",
    organization_id: orgId,
  };

  if (parsed.data.assigned_agent_id) {
    leadData.assigned_agent_id = parsed.data.assigned_agent_id;
  }

  const { data: lead, error } = await supabase
    .from("leads")
    .insert(leadData)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Auto-assign via round-robin if no agent specified
  if (!parsed.data.assigned_agent_id) {
    const adminClient = createAdminClient();
    const { data: agentId } = await adminClient.rpc("assign_lead_round_robin", {
      p_lead_id: lead.id,
    });

    if (agentId) {
      lead.assigned_agent_id = agentId;
    }
  }

  return NextResponse.json({ lead }, { status: 201 });
}
