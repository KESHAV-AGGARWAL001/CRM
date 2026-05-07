import { NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit } from "@/lib/helpers/with-rate-limit";

export async function POST() {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const rl = applyRateLimit(`account:delete:${auth.data.user.id}`, {
    maxRequests: 1,
    windowMs: 3600_000,
  });
  if (rl) return rl;

  const adminClient = createAdminClient();
  const userId = auth.data.user.id;

  const { data: ownedOrgs } = await adminClient
    .from("organization_members")
    .select("organization_id")
    .eq("profile_id", userId)
    .eq("role", "owner")
    .eq("is_active", true);

  if (ownedOrgs && ownedOrgs.length > 0) {
    for (const owned of ownedOrgs) {
      const { count } = await adminClient
        .from("organization_members")
        .select("id", { count: "exact", head: true })
        .eq("organization_id", owned.organization_id)
        .eq("role", "owner")
        .eq("is_active", true)
        .neq("profile_id", userId);

      if (!count || count === 0) {
        return NextResponse.json(
          {
            error:
              "You are the sole owner of an organization. Transfer ownership before deleting your account.",
          },
          { status: 400 }
        );
      }
    }
  }

  await adminClient
    .from("organization_members")
    .update({ is_active: false })
    .eq("profile_id", userId);

  await adminClient
    .from("profiles")
    .update({
      is_active: false,
      full_name: "Deleted User",
      phone: null,
      avatar_url: null,
    })
    .eq("id", userId);

  return NextResponse.json({
    success: true,
    message: "Account has been deactivated and personal data anonymized.",
  });
}
