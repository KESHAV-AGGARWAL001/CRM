import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getOrgMembership } from "@/lib/helpers/org";
import { rateLimit } from "@/lib/helpers/rate-limit";
import { applyRateLimit, RATE_LIMIT_READ } from "@/lib/helpers/with-rate-limit";

export async function GET() {
  const supabase = await createClient();
  const membership = await getOrgMembership(supabase);

  if (!membership) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = applyRateLimit(`invites:get:${membership.orgId}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { data: invitations, error } = await supabase
    .from("organization_invitations")
    .select("*")
    .eq("organization_id", membership.orgId)
    .is("accepted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(invitations);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const membership = await getOrgMembership(supabase);

  if (!membership) {
    return NextResponse.json(
      { error: "No organization membership found" },
      { status: 403 }
    );
  }

  const rl = rateLimit(`invite:${user.id}`, { maxRequests: 10, windowMs: 60_000 });
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  // Only owner or admin can invite
  if (membership.orgRole !== "owner" && membership.orgRole !== "admin") {
    return NextResponse.json(
      { error: "Only owners and admins can send invitations" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { email, role } = body;

  if (!email || !role) {
    return NextResponse.json(
      { error: "Email and role are required" },
      { status: 400 }
    );
  }

  if (!["admin", "agent"].includes(role)) {
    return NextResponse.json(
      { error: "Role must be admin or agent" },
      { status: 400 }
    );
  }

  // Check if user is already a member
  const { data: existingMember } = await supabase
    .from("organization_members")
    .select("id, profiles!inner(email)")
    .eq("organization_id", membership.orgId)
    .eq("profiles.email", email)
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (existingMember) {
    return NextResponse.json(
      { error: "This user is already a member of your organization" },
      { status: 409 }
    );
  }

  // Check if invitation already pending
  const { data: existingInvite } = await supabase
    .from("organization_invitations")
    .select("id")
    .eq("organization_id", membership.orgId)
    .eq("email", email)
    .is("accepted_at", null)
    .gt("expires_at", new Date().toISOString())
    .limit(1)
    .maybeSingle();

  if (existingInvite) {
    return NextResponse.json(
      { error: "An invitation is already pending for this email" },
      { status: 409 }
    );
  }

  // Generate token and set expiry (7 days)
  const token = crypto.randomUUID();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const { data: invitation, error: insertError } = await supabase
    .from("organization_invitations")
    .insert({
      organization_id: membership.orgId,
      email,
      role,
      token,
      invited_by: user.id,
      expires_at: expiresAt.toISOString(),
    })
    .select()
    .single();

  if (insertError || !invitation) {
    return NextResponse.json(
      { error: insertError?.message ?? "Failed to create invitation" },
      { status: 500 }
    );
  }

  // Optionally send email via Resend
  const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || ""}/invite/${token}`;

  try {
    if (process.env.RESEND_API_KEY) {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);

      // Get org name
      const { data: org } = await supabase
        .from("organizations")
        .select("name")
        .eq("id", membership.orgId)
        .single();

      const safeOrgName = (org?.name || "an organization").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]!));
      const roleLabel = role === "admin" ? "an admin" : "an agent";

      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "noreply@brokerhub.app",
        to: email,
        subject: `You've been invited to join ${org?.name || "an organization"} on BrokerHub`,
        html: `
          <h2>You've been invited!</h2>
          <p>You've been invited to join <strong>${safeOrgName}</strong> as ${roleLabel}.</p>
          <p><a href="${inviteLink}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;border-radius:6px;text-decoration:none;">Accept Invitation</a></p>
          <p>This invitation expires in 7 days.</p>
          <p>If you don't have an account yet, you'll be asked to create one first.</p>
        `,
      });
    }
  } catch {
    // Don't fail if email sending fails
    console.error("Failed to send invitation email");
  }

  return NextResponse.json(
    { ...invitation, invite_link: inviteLink },
    { status: 201 }
  );
}
