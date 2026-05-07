import { NextRequest, NextResponse } from "next/server";
import { updateLeadSchema } from "@/lib/validations/lead";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { supabase, orgId } = auth.data;

  const rl = applyRateLimit(`lead:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { data: lead, error } = await supabase
    .from("leads")
    .select("*, agents(id, profile_id, profiles(full_name, email, avatar_url))")
    .eq("id", params.id)
    .eq("organization_id", orgId)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  const { data: stageHistory } = await supabase
    .from("lead_stage_history")
    .select("*, profiles(full_name)")
    .eq("lead_id", params.id)
    .order("changed_at", { ascending: false });

  const { data: assignments } = await supabase
    .from("lead_assignments")
    .select("*, agents(profiles(full_name))")
    .eq("lead_id", params.id)
    .order("assigned_at", { ascending: false });

  return NextResponse.json({
    lead,
    stageHistory: stageHistory ?? [],
    assignments: assignments ?? [],
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { supabase, orgId } = auth.data;

  const rl = applyRateLimit(`lead:patch:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const body = await request.json();
  const parsed = updateLeadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const updateData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(parsed.data)) {
    if (value !== undefined && value !== "") {
      updateData[key] = value;
    }
  }

  const { data: lead, error } = await supabase
    .from("leads")
    .update(updateData)
    .eq("id", params.id)
    .eq("organization_id", orgId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ lead });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { supabase, orgId, orgRole } = auth.data;

  const rl = applyRateLimit(`lead:del:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await supabase
    .from("leads")
    .delete()
    .eq("id", params.id)
    .eq("organization_id", orgId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
