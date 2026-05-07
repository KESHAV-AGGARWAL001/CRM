import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { sanitizeSearchInput } from "@/lib/helpers/sanitize";
import { applyRateLimit, RATE_LIMIT_READ } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  if (auth.data.profile.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rl = applyRateLimit(`sa:users:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const adminClient = createAdminClient();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");
  const search = searchParams.get("search") ?? "";
  const role = searchParams.get("role") ?? "";
  const offset = (page - 1) * limit;

  // Fetch profiles with org membership
  let query = adminClient
    .from("profiles")
    .select("*", { count: "exact" })
    .neq("role", "super_admin")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    const s = sanitizeSearchInput(search);
    query = query.or(`full_name.ilike.%${s}%,email.ilike.%${s}%,phone.ilike.%${s}%`);
  }

  if (role) {
    query = query.eq("role", role);
  }

  const { data: profiles, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Get org membership for each user
  const profileIds = (profiles ?? []).map((p) => p.id);
  const { data: memberships } = await adminClient
    .from("organization_members")
    .select("profile_id, role, organization_id, is_active, organizations(id, name, slug)")
    .in("profile_id", profileIds);

  const membershipMap = new Map<
    string,
    {
      orgRole: string;
      orgId: string;
      orgName: string;
      orgSlug: string;
      memberActive: boolean;
    }
  >();

  (memberships ?? []).forEach((m) => {
    const org = m.organizations as unknown as { id: string; name: string; slug: string } | null;
    if (org) {
      membershipMap.set(m.profile_id, {
        orgRole: m.role,
        orgId: org.id,
        orgName: org.name,
        orgSlug: org.slug,
        memberActive: m.is_active,
      });
    }
  });

  const enrichedUsers = (profiles ?? []).map((profile) => {
    const membership = membershipMap.get(profile.id);
    return {
      id: profile.id,
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone,
      avatar_url: profile.avatar_url,
      role: profile.role,
      is_active: profile.is_active,
      created_at: profile.created_at,
      organization: membership
        ? {
            id: membership.orgId,
            name: membership.orgName,
            slug: membership.orgSlug,
            role: membership.orgRole,
            memberActive: membership.memberActive,
          }
        : null,
    };
  });

  return NextResponse.json({
    users: enrichedUsers,
    total: count ?? 0,
    page,
    limit,
    totalPages: Math.ceil((count ?? 0) / limit),
  });
}
