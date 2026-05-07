import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { sendMessageSchema } from "@/lib/validations/message";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`msgs:get:${user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { searchParams } = new URL(request.url);
  const lead_id = searchParams.get("lead_id");
  const channel = searchParams.get("channel");

  let query = supabase
    .from("messages")
    .select(`
      *,
      leads(name, phone),
      agents(id, profiles(full_name))
    `)
    .eq("organization_id", orgId);

  if (lead_id) query = query.eq("lead_id", lead_id);
  if (channel) query = query.eq("channel", channel);

  if (orgRole === "agent") {
    const { data: agent } = await supabase
      .from("agents")
      .select("id")
      .eq("profile_id", user.id)
      .eq("organization_id", orgId)
      .single();
    if (agent) query = query.eq("agent_id", agent.id);
  }

  const { data, error } = await query.order("created_at", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, orgId, supabase } = auth.data;

  const rl = applyRateLimit(`msgs:post:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const body = await request.json();
  const parsed = sendMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }
  const { lead_id, channel, content, template_name } = parsed.data;

  const { data: agent } = await supabase
    .from("agents")
    .select("id")
    .eq("profile_id", user.id)
    .eq("organization_id", orgId)
    .single();

  // Verify lead belongs to the same organization
  const { data: lead } = await supabase
    .from("leads")
    .select("phone, email, name")
    .eq("id", lead_id)
    .eq("organization_id", orgId)
    .single();

  if (!lead) {
    return NextResponse.json({ error: "Lead not found in your organization" }, { status: 404 });
  }

  const messageData = {
    lead_id,
    agent_id: agent?.id || null,
    channel,
    direction: "outbound" as const,
    content,
    status: "sent" as const,
    template_name: template_name || null,
    organization_id: orgId,
    metadata: {
      recipient_phone: lead.phone,
      recipient_email: lead.email,
      recipient_name: lead.name,
      sent_by: user.id,
      sent_at: new Date().toISOString(),
    },
  };

  const { data, error } = await supabase
    .from("messages")
    .insert(messageData)
    .select(`
      *,
      leads(name, phone),
      agents(id, profiles(full_name))
    `)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
