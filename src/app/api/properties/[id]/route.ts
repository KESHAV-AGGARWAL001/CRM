import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { updatePropertySchema } from "@/lib/validations/property";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`prop:get:${user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { data, error } = await supabase
    .from("properties")
    .select("*, profiles!listed_by(full_name, email, avatar_url)")
    .eq("id", id)
    .eq("organization_id", orgId)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json(data);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`prop:patch:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const body = await request.json();
  const result = updatePropertySchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("properties")
    .update(result.data)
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
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`prop:del:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Only admins can delete properties" }, { status: 403 });
  }

  const { error } = await supabase
    .from("properties")
    .delete()
    .eq("id", id)
    .eq("organization_id", orgId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
