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

  const { orgId, supabase } = auth.data;
  const { id } = await params;

  const rl = applyRateLimit(`org:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  if (id !== orgId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: organization, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", orgId)
    .single();

  if (error || !organization) {
    return NextResponse.json(
      { error: error?.message ?? "Organization not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(organization);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { orgId, orgRole } = auth.data;
  const { id } = await params;

  const rl = applyRateLimit(`org:patch:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (id !== orgId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (orgRole !== "owner" && orgRole !== "admin") {
    return NextResponse.json(
      { error: "Only owners and admins can update organization settings" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { name, slug, brand_primary, brand_secondary, metadata } = body;

  const admin = createAdminClient();

  // If slug is changing, validate availability
  if (slug) {
    const { data: existing } = await admin
      .from("organizations")
      .select("id")
      .eq("slug", slug)
      .neq("id", orgId)
      .limit(1)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "This slug is already taken" },
        { status: 409 }
      );
    }
  }

  // Build update payload - only include provided fields
  const updateData: Record<string, unknown> = {};
  if (name !== undefined) updateData.name = name;
  if (slug !== undefined) updateData.slug = slug;
  if (brand_primary !== undefined) updateData.brand_primary = brand_primary;
  if (brand_secondary !== undefined) updateData.brand_secondary = brand_secondary;
  if (metadata !== undefined) updateData.metadata = metadata;

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json(
      { error: "No fields to update" },
      { status: 400 }
    );
  }

  const { data: updated, error } = await admin
    .from("organizations")
    .update(updateData)
    .eq("id", orgId)
    .select()
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update organization" },
      { status: 500 }
    );
  }

  return NextResponse.json(updated);
}
