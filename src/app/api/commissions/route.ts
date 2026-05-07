import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createCommissionSchema } from "@/lib/validations/commission";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`commissions:get:${user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const agent_id = searchParams.get("agent_id");

  let query = supabase
    .from("commissions")
    .select(`
      *,
      leads(name, phone, property_type),
      agents!inner(id, profile_id, profiles(full_name, email))
    `)
    .eq("organization_id", orgId);

  if (orgRole === "agent") {
    const { data: agent } = await supabase
      .from("agents")
      .select("id")
      .eq("profile_id", user.id)
      .eq("organization_id", orgId)
      .single();
    if (agent) {
      query = query.eq("agent_id", agent.id);
    }
  } else if (agent_id) {
    query = query.eq("agent_id", agent_id);
  }

  if (status) query = query.eq("status", status);

  const { data, error } = await query.order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const totalDealValue = data?.reduce((sum, c) => sum + Number(c.deal_value), 0) || 0;
  const totalCommission = data?.reduce((sum, c) => sum + Number(c.commission_amount), 0) || 0;
  const pendingCommission = data?.filter(c => c.status === "pending" || c.status === "approved")
    .reduce((sum, c) => sum + Number(c.commission_amount), 0) || 0;
  const paidCommission = data?.filter(c => c.status === "paid")
    .reduce((sum, c) => sum + Number(c.commission_amount), 0) || 0;

  return NextResponse.json({
    commissions: data,
    summary: {
      total_deals: data?.length || 0,
      total_deal_value: totalDealValue,
      total_commission: totalCommission,
      pending_commission: pendingCommission,
      paid_commission: paidCommission,
    },
  });
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`commissions:post:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Only admins can create commissions" }, { status: 403 });
  }

  const body = await request.json();
  const result = createCommissionSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("commissions")
    .insert({ ...result.data, created_by: user.id, organization_id: orgId })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
