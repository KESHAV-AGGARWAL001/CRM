import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function PATCH(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const rl = applyRateLimit(`notif:read:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const adminClient = createAdminClient();
  const body = await request.json();
  const { notification_ids, all } = body as {
    notification_ids?: string[];
    all?: boolean;
  };

  const now = new Date().toISOString();

  if (all) {
    const { error } = await adminClient
      .from("notification_log")
      .update({ read_at: now })
      .eq("recipient_id", auth.data.user.id)
      .is("read_at", null);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "All notifications marked as read" });
  }

  if (!notification_ids || notification_ids.length === 0) {
    return NextResponse.json({ error: "notification_ids or all is required" }, { status: 400 });
  }

  const { error } = await adminClient
    .from("notification_log")
    .update({ read_at: now })
    .eq("recipient_id", auth.data.user.id)
    .in("id", notification_ids);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
