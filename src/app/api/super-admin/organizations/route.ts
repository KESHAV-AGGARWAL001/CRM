import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { sanitizeSearchInput } from "@/lib/helpers/sanitize";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  if (auth.data.profile.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rl = applyRateLimit(`sa:orgs:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const adminClient = createAdminClient();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");
  const search = searchParams.get("search") ?? "";
  const plan = searchParams.get("plan") ?? "";
  const status = searchParams.get("status") ?? "";
  const offset = (page - 1) * limit;

  // Fetch organizations with subscription info
  let query = adminClient
    .from("organizations")
    .select("*, subscriptions(id, status, plan_id, subscription_plans(id, name, slug))", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    const s = sanitizeSearchInput(search);
    query = query.or(`name.ilike.%${s}%,slug.ilike.%${s}%`);
  }

  if (status === "active") {
    query = query.eq("is_active", true);
  } else if (status === "inactive") {
    query = query.eq("is_active", false);
  }

  const { data: organizations, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Get member and lead counts per org
  const orgIds = (organizations ?? []).map((o) => o.id);

  const { data: memberCounts } = await adminClient
    .from("organization_members")
    .select("organization_id")
    .in("organization_id", orgIds)
    .eq("is_active", true);

  const { data: leadCounts } = await adminClient
    .from("leads")
    .select("organization_id")
    .in("organization_id", orgIds);

  const memberCountMap = new Map<string, number>();
  (memberCounts ?? []).forEach((m) => {
    memberCountMap.set(m.organization_id, (memberCountMap.get(m.organization_id) ?? 0) + 1);
  });

  const leadCountMap = new Map<string, number>();
  (leadCounts ?? []).forEach((l) => {
    if (l.organization_id) {
      leadCountMap.set(l.organization_id, (leadCountMap.get(l.organization_id) ?? 0) + 1);
    }
  });

  const enrichedOrgs = (organizations ?? []).map((org) => {
    const subscription = Array.isArray(org.subscriptions)
      ? org.subscriptions[0]
      : org.subscriptions;
    const planData = subscription?.subscription_plans as unknown as {
      id: string;
      name: string;
      slug: string;
    } | null;

    return {
      id: org.id,
      name: org.name,
      slug: org.slug,
      logo_url: org.logo_url,
      is_active: org.is_active,
      created_at: org.created_at,
      plan: planData?.slug ?? "free",
      planName: planData?.name ?? "Free",
      planId: planData?.id ?? null,
      subscriptionStatus: subscription?.status ?? null,
      memberCount: memberCountMap.get(org.id) ?? 0,
      leadCount: leadCountMap.get(org.id) ?? 0,
    };
  });

  // Filter by plan if specified (post-query filter since plan is in a joined table)
  const filtered = plan
    ? enrichedOrgs.filter((o) => o.plan === plan)
    : enrichedOrgs;

  return NextResponse.json({
    organizations: filtered,
    total: plan ? filtered.length : (count ?? 0),
    page,
    limit,
    totalPages: Math.ceil((plan ? filtered.length : (count ?? 0)) / limit),
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  if (auth.data.profile.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rl = applyRateLimit(`sa:orgs:patch:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const adminClient = createAdminClient();
  const body = await request.json();
  const { orgId, action, planId } = body;

  if (!orgId || !action) {
    return NextResponse.json(
      { error: "orgId and action are required" },
      { status: 400 }
    );
  }

  switch (action) {
    case "activate": {
      const { error } = await adminClient
        .from("organizations")
        .update({ is_active: true })
        .eq("id", orgId);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true, message: "Organization activated" });
    }

    case "deactivate": {
      const { error } = await adminClient
        .from("organizations")
        .update({ is_active: false })
        .eq("id", orgId);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true, message: "Organization deactivated" });
    }

    case "change_plan": {
      if (!planId) {
        return NextResponse.json({ error: "planId is required for change_plan" }, { status: 400 });
      }
      const { error } = await adminClient
        .from("subscriptions")
        .update({ plan_id: planId })
        .eq("organization_id", orgId);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true, message: "Plan changed successfully" });
    }

    default:
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
}
