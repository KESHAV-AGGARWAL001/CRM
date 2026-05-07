import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createTemplateSchema } from "@/lib/validations/message";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { orgId, supabase } = auth.data;

  const rl = applyRateLimit(`tpl:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { searchParams } = new URL(request.url);
  const channel = searchParams.get("channel");

  let query = supabase
    .from("message_templates")
    .select("*")
    .eq("is_active", true)
    .eq("organization_id", orgId);

  if (channel) query = query.eq("channel", channel);

  const { data, error } = await query.order("name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`tpl:post:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  // Only owners and admins can create templates
  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Only admins can create templates" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = createTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }
  const { name, channel, content, variables } = parsed.data;

  const { data, error } = await supabase
    .from("message_templates")
    .insert({
      name,
      channel,
      content,
      variables: variables || [],
      created_by: user.id,
      organization_id: orgId,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
