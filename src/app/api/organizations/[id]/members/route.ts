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

  const { orgId } = auth.data;
  const { id } = await params;

  const rl = applyRateLimit(`members:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  if (id !== orgId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();

  const { data: members, error } = await admin
    .from("organization_members")
    .select(
      "id, organization_id, profile_id, role, invited_by, joined_at, is_active, created_at, profiles(full_name, email, avatar_url)"
    )
    .eq("organization_id", orgId)
    .eq("is_active", true)
    .order("joined_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(members);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { user, orgId, orgRole } = auth.data;
  const { id } = await params;

  const rl = applyRateLimit(`members:patch:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (id !== orgId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Only owner can change roles
  if (orgRole !== "owner") {
    return NextResponse.json(
      { error: "Only the organization owner can change member roles" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { memberId, role } = body;

  if (!memberId || !role) {
    return NextResponse.json(
      { error: "memberId and role are required" },
      { status: 400 }
    );
  }

  if (!["admin", "agent"].includes(role)) {
    return NextResponse.json(
      { error: "Role must be admin or agent" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  // Fetch the target member
  const { data: targetMember } = await admin
    .from("organization_members")
    .select("id, profile_id, role")
    .eq("id", memberId)
    .eq("organization_id", orgId)
    .eq("is_active", true)
    .single();

  if (!targetMember) {
    return NextResponse.json(
      { error: "Member not found" },
      { status: 404 }
    );
  }

  // Can't change own role
  if (targetMember.profile_id === user.id) {
    return NextResponse.json(
      { error: "You cannot change your own role" },
      { status: 400 }
    );
  }

  // Can't change owner role via this endpoint (use transfer)
  if (targetMember.role === "owner") {
    return NextResponse.json(
      { error: "Cannot change the owner's role. Use ownership transfer instead." },
      { status: 400 }
    );
  }

  const { data: updated, error } = await admin
    .from("organization_members")
    .update({ role })
    .eq("id", memberId)
    .eq("organization_id", orgId)
    .select(
      "id, organization_id, profile_id, role, invited_by, joined_at, is_active, created_at, profiles(full_name, email, avatar_url)"
    )
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update role" },
      { status: 500 }
    );
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { user, orgId, orgRole } = auth.data;
  const { id } = await params;

  const rl2 = applyRateLimit(`members:del:${user.id}`, RATE_LIMIT_WRITE);
  if (rl2) return rl2;

  if (id !== orgId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Only owner or admin can remove members
  if (orgRole !== "owner" && orgRole !== "admin") {
    return NextResponse.json(
      { error: "Only owners and admins can remove members" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { memberId } = body;

  if (!memberId) {
    return NextResponse.json(
      { error: "memberId is required" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  // Fetch the target member
  const { data: targetMember } = await admin
    .from("organization_members")
    .select("id, profile_id, role")
    .eq("id", memberId)
    .eq("organization_id", orgId)
    .eq("is_active", true)
    .single();

  if (!targetMember) {
    return NextResponse.json(
      { error: "Member not found" },
      { status: 404 }
    );
  }

  // Can't remove self
  if (targetMember.profile_id === user.id) {
    return NextResponse.json(
      { error: "You cannot remove yourself" },
      { status: 400 }
    );
  }

  // Can't remove owner
  if (targetMember.role === "owner") {
    return NextResponse.json(
      { error: "Cannot remove the organization owner" },
      { status: 400 }
    );
  }

  // Admin can't remove other admins
  if (orgRole === "admin" && targetMember.role === "admin") {
    return NextResponse.json(
      { error: "Admins cannot remove other admins" },
      { status: 403 }
    );
  }

  // Soft-delete: set is_active = false
  const { error } = await admin
    .from("organization_members")
    .update({ is_active: false })
    .eq("id", memberId)
    .eq("organization_id", orgId);

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  // Also clear organization_id from their profile
  await admin
    .from("profiles")
    .update({ organization_id: null })
    .eq("id", targetMember.profile_id);

  return NextResponse.json({ success: true });
}
