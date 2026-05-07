import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createReminderSchema } from "@/lib/validations/reminder";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`reminders:get:${user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month");
  const year = searchParams.get("year");
  const status = searchParams.get("status");

  let query = supabase
    .from("follow_up_reminders")
    .select(`
      *,
      leads(id, name, phone, stage),
      agents!inner(id, profile_id, profiles(full_name))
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
  }

  if (month && year) {
    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(month), 0);
    query = query
      .gte("reminder_date", startDate.toISOString())
      .lte("reminder_date", endDate.toISOString());
  }

  if (status === "pending") query = query.eq("is_completed", false);
  if (status === "completed") query = query.eq("is_completed", true);

  const { data, error } = await query.order("reminder_date", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, orgId, supabase } = auth.data;

  const rl = applyRateLimit(`reminders:post:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const body = await request.json();
  const parsed = createReminderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }
  const { lead_id, reminder_date, reminder_type, message } = parsed.data;

  // Verify lead belongs to the same organization
  const { data: lead } = await supabase
    .from("leads")
    .select("assigned_agent_id")
    .eq("id", lead_id)
    .eq("organization_id", orgId)
    .single();

  if (!lead) {
    return NextResponse.json({ error: "Lead not found in your organization" }, { status: 404 });
  }

  const agent_id = lead.assigned_agent_id;

  const { data, error } = await supabase
    .from("follow_up_reminders")
    .insert({
      lead_id,
      agent_id: agent_id || user.id,
      reminder_date,
      reminder_type,
      message: message || null,
      organization_id: orgId,
    })
    .select(`
      *,
      leads(id, name, phone, stage),
      agents!inner(id, profile_id, profiles(full_name))
    `)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
