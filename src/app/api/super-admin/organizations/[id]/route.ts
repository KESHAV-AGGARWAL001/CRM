import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  if (auth.data.profile.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rl = applyRateLimit(`sa:org:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { id } = await params;
  const adminClient = createAdminClient();

  // Fetch org
  const { data: org, error: orgError } = await adminClient
    .from("organizations")
    .select("*")
    .eq("id", id)
    .single();

  if (orgError || !org) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  // Fetch subscription with plan
  const { data: subscription } = await adminClient
    .from("subscriptions")
    .select("*, subscription_plans(*)")
    .eq("organization_id", id)
    .single();

  // Fetch members with profiles
  const { data: members } = await adminClient
    .from("organization_members")
    .select("id, role, is_active, joined_at, profiles(id, full_name, email, avatar_url, role)")
    .eq("organization_id", id)
    .order("joined_at", { ascending: true });

  // Usage stats
  const { count: agentCount } = await adminClient
    .from("agents")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", id);

  const { count: leadCount } = await adminClient
    .from("leads")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", id);

  const { count: documentCount } = await adminClient
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", id);

  return NextResponse.json({
    organization: org,
    subscription,
    members: members ?? [],
    usage: {
      agents: agentCount ?? 0,
      leads: leadCount ?? 0,
      documents: documentCount ?? 0,
    },
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  if (auth.data.profile.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rl = applyRateLimit(`sa:org:patch:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const { id } = await params;
  const adminClient = createAdminClient();
  const body = await request.json();

  // Allow updating name, is_active, slug, logo_url
  const allowedFields = ["name", "is_active", "slug", "logo_url", "brand_primary", "brand_secondary"];
  const updates: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (field in body) {
      updates[field] = body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  const { data: org, error } = await adminClient
    .from("organizations")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ organization: org });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  if (auth.data.profile.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rl = applyRateLimit(`sa:org:delete:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const { id } = await params;
  const adminClient = createAdminClient();

  // Soft delete: set is_active to false
  const { error } = await adminClient
    .from("organizations")
    .update({ is_active: false })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, message: "Organization deactivated" });
}
