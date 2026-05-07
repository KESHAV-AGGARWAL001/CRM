import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { updateCommissionSchema } from "@/lib/validations/commission";
import { applyRateLimit, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`comm:patch:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Only admins can update commissions" }, { status: 403 });
  }

  const body = await request.json();
  const result = updateCommissionSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("commissions")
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

  const rl = applyRateLimit(`comm:del:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Only admins can delete commissions" }, { status: 403 });
  }

  const { error } = await supabase
    .from("commissions")
    .delete()
    .eq("id", id)
    .eq("organization_id", orgId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
