import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_SENSITIVE } from "@/lib/helpers/with-rate-limit";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const rl = applyRateLimit(`invite:get:${token}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const supabase = await createClient();

  const { data: invitation, error } = await supabase
    .from("organization_invitations")
    .select("*, organizations(name, slug, logo_url)")
    .eq("token", token)
    .is("accepted_at", null)
    .gt("expires_at", new Date().toISOString())
    .limit(1)
    .maybeSingle();

  if (error || !invitation) {
    return NextResponse.json(
      { error: "Invalid or expired invitation" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    id: invitation.id,
    email: invitation.email,
    role: invitation.role,
    organization: invitation.organizations,
    expires_at: invitation.expires_at,
  });
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const rl = applyRateLimit(`invite:accept:${token}`, RATE_LIMIT_SENSITIVE);
  if (rl) return rl;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();

  // Find invitation by token
  const { data: invitation, error: findError } = await admin
    .from("organization_invitations")
    .select("*")
    .eq("token", token)
    .is("accepted_at", null)
    .gt("expires_at", new Date().toISOString())
    .limit(1)
    .maybeSingle();

  if (findError || !invitation) {
    return NextResponse.json(
      { error: "Invalid or expired invitation" },
      { status: 404 }
    );
  }

  // Check if already a member
  const { data: existingMember } = await admin
    .from("organization_members")
    .select("id")
    .eq("organization_id", invitation.organization_id)
    .eq("profile_id", user.id)
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (existingMember) {
    // Mark invitation as accepted anyway
    await admin
      .from("organization_invitations")
      .update({ accepted_at: new Date().toISOString() })
      .eq("id", invitation.id);

    return NextResponse.json({ message: "Already a member", already_member: true });
  }

  // Create organization member
  const { error: memberError } = await admin
    .from("organization_members")
    .insert({
      organization_id: invitation.organization_id,
      profile_id: user.id,
      role: invitation.role,
      invited_by: invitation.invited_by,
      joined_at: new Date().toISOString(),
    });

  if (memberError) {
    return NextResponse.json(
      { error: "Failed to join organization" },
      { status: 500 }
    );
  }

  // Mark invitation as accepted
  await admin
    .from("organization_invitations")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invitation.id);

  // Update profile organization_id if not set
  const { data: profile } = await admin
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .single();

  if (profile && !profile.organization_id) {
    await admin
      .from("profiles")
      .update({ organization_id: invitation.organization_id })
      .eq("id", user.id);
  }

  return NextResponse.json({
    message: "Successfully joined organization",
    organization_id: invitation.organization_id,
  });
}
