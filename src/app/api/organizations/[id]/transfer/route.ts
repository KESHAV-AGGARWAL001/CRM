import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit, RATE_LIMIT_SENSITIVE } from "@/lib/helpers/with-rate-limit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { user, orgId, orgRole } = auth.data;
  const { id } = await params;

  const rl = applyRateLimit(`transfer:${user.id}`, RATE_LIMIT_SENSITIVE);
  if (rl) return rl;

  if (id !== orgId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Only owner can transfer ownership
  if (orgRole !== "owner") {
    return NextResponse.json(
      { error: "Only the organization owner can transfer ownership" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { newOwnerId } = body;

  if (!newOwnerId) {
    return NextResponse.json(
      { error: "newOwnerId is required" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  // Verify new owner is a current admin member
  const { data: newOwnerMember } = await admin
    .from("organization_members")
    .select("id, profile_id, role")
    .eq("profile_id", newOwnerId)
    .eq("organization_id", orgId)
    .eq("is_active", true)
    .single();

  if (!newOwnerMember) {
    return NextResponse.json(
      { error: "Target user is not a member of this organization" },
      { status: 404 }
    );
  }

  if (newOwnerMember.role !== "admin") {
    return NextResponse.json(
      { error: "Ownership can only be transferred to an admin member" },
      { status: 400 }
    );
  }

  // Set old owner to admin
  const { error: oldOwnerError } = await admin
    .from("organization_members")
    .update({ role: "admin" })
    .eq("profile_id", user.id)
    .eq("organization_id", orgId)
    .eq("is_active", true);

  if (oldOwnerError) {
    return NextResponse.json(
      { error: "Failed to update old owner role" },
      { status: 500 }
    );
  }

  // Set new owner
  const { error: newOwnerError } = await admin
    .from("organization_members")
    .update({ role: "owner" })
    .eq("id", newOwnerMember.id)
    .eq("organization_id", orgId);

  if (newOwnerError) {
    // Rollback old owner
    await admin
      .from("organization_members")
      .update({ role: "owner" })
      .eq("profile_id", user.id)
      .eq("organization_id", orgId)
      .eq("is_active", true);

    return NextResponse.json(
      { error: "Failed to set new owner" },
      { status: 500 }
    );
  }

  // Update org.owner_id
  const { error: orgError } = await admin
    .from("organizations")
    .update({ owner_id: newOwnerId })
    .eq("id", orgId);

  if (orgError) {
    // Rollback both changes
    await admin
      .from("organization_members")
      .update({ role: "owner" })
      .eq("profile_id", user.id)
      .eq("organization_id", orgId)
      .eq("is_active", true);
    await admin
      .from("organization_members")
      .update({ role: "admin" })
      .eq("id", newOwnerMember.id)
      .eq("organization_id", orgId);

    return NextResponse.json(
      { error: "Failed to update organization owner" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
