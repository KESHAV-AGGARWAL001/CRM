import { NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit } from "@/lib/helpers/with-rate-limit";

export async function GET() {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const rl = applyRateLimit(`account:export:${auth.data.user.id}`, {
    maxRequests: 2,
    windowMs: 3600_000,
  });
  if (rl) return rl;

  const adminClient = createAdminClient();
  const userId = auth.data.user.id;

  const [profile, leads, documents, notifications, memberships] = await Promise.all([
    adminClient.from("profiles").select("*").eq("id", userId).single(),
    adminClient.from("leads").select("*").eq("created_by", userId),
    adminClient.from("documents").select("*").eq("uploaded_by", userId),
    adminClient.from("notification_log").select("*").eq("recipient_id", userId),
    adminClient
      .from("organization_members")
      .select("*, organizations(name, slug)")
      .eq("profile_id", userId),
  ]);

  const exportData = {
    exported_at: new Date().toISOString(),
    profile: profile.data,
    leads: leads.data ?? [],
    documents: documents.data ?? [],
    notifications: notifications.data ?? [],
    memberships: memberships.data ?? [],
  };

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="brokerhub-data-export-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
