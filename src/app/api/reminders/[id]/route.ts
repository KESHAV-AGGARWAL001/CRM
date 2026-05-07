import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { updateReminderSchema } from "@/lib/validations/reminder";
import { applyRateLimit, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { orgId, supabase } = auth.data;

  const rl = applyRateLimit(`reminder:patch:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const body = await request.json();
  const parsed = updateReminderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const updateData: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(parsed.data)) {
    if (value !== undefined) updateData[key] = value;
  }

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ error: "No valid fields provided" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("follow_up_reminders")
    .update(updateData)
    .eq("id", id)
    .eq("organization_id", orgId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { orgId, supabase } = auth.data;

  const rl = applyRateLimit(`reminder:del:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const { error } = await supabase
    .from("follow_up_reminders")
    .delete()
    .eq("id", id)
    .eq("organization_id", orgId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
