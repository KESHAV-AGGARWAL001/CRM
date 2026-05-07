import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit, RATE_LIMIT_READ } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const rl = applyRateLimit(`notif:list:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const adminClient = createAdminClient();
  const { searchParams } = new URL(request.url);
  const unreadOnly = searchParams.get("unread_only") === "true";

  let query = adminClient
    .from("notification_log")
    .select("*")
    .eq("recipient_id", auth.data.user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (unreadOnly) {
    query = query.is("read_at", null);
  }

  const { data: notifications, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const unreadCount = (notifications ?? []).filter((n) => !n.read_at).length;

  return NextResponse.json({
    notifications: notifications ?? [],
    unread_count: unreadCount,
  });
}
