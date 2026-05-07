import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createNotificationSchema } from "@/lib/validations/notification";
import { applyRateLimit, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { orgId, supabase } = auth.data;

  const rl = applyRateLimit(`notif:post:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const rawBody = await request.json();
  const parsed = createNotificationSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const { type, recipient_id, subject, body, metadata } = parsed.data;

  // Verify recipient belongs to the same organization
  const { data: recipientProfile } = await supabase
    .from("profiles")
    .select("id, email, full_name, organization_id")
    .eq("id", recipient_id)
    .eq("organization_id", orgId)
    .single();

  if (!recipientProfile) {
    return NextResponse.json(
      { error: "Recipient not found in your organization" },
      { status: 404 }
    );
  }

  const adminClient = createAdminClient();

  // Log the notification
  const { data: notification, error: logError } = await adminClient
    .from("notification_log")
    .insert({
      recipient_id,
      type,
      subject,
      body: body ?? null,
      status: "pending",
      metadata: metadata ?? {},
      organization_id: orgId,
    })
    .select()
    .single();

  if (logError) {
    return NextResponse.json({ error: logError.message }, { status: 500 });
  }

  // Send email via Resend if API key is configured
  if (process.env.RESEND_API_KEY) {
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);

      await resend.emails.send({
        from: "Property CRM <notifications@yourdomain.com>",
        to: recipientProfile.email,
        subject,
        html: `<p>Hi ${recipientProfile.full_name},</p><p>${body ?? subject}</p><p>- Property CRM</p>`,
      });

      await adminClient
        .from("notification_log")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", notification.id);
    } catch (emailError) {
      await adminClient
        .from("notification_log")
        .update({ status: "failed" })
        .eq("id", notification.id);
    }
  }

  return NextResponse.json({ notification }, { status: 201 });
}
