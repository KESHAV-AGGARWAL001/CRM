import { NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit, RATE_LIMIT_READ } from "@/lib/helpers/with-rate-limit";

export async function GET() {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  if (auth.data.profile.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rl = applyRateLimit(`sa:stats:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const adminClient = createAdminClient();

  // Fetch all organizations
  const { data: organizations, error: orgError } = await adminClient
    .from("organizations")
    .select("id, name, slug, is_active, created_at")
    .order("created_at", { ascending: false });

  if (orgError) {
    return NextResponse.json({ error: orgError.message }, { status: 500 });
  }

  const allOrgs = organizations ?? [];
  const totalOrganizations = allOrgs.length;
  const activeOrganizations = allOrgs.filter((o) => o.is_active).length;

  // Total users
  const { count: totalUsers } = await adminClient
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .neq("role", "super_admin");

  // Total leads
  const { count: totalLeads } = await adminClient
    .from("leads")
    .select("id", { count: "exact", head: true });

  // MRR calculation: sum plan price for active/trialing subscriptions
  const { data: activeSubscriptions } = await adminClient
    .from("subscriptions")
    .select("id, status, plan_id, subscription_plans(slug, price_monthly)")
    .in("status", ["active", "trialing"]);

  let mrr = 0;
  const planDistribution: Record<string, number> = { free: 0, pro: 0, enterprise: 0 };

  (activeSubscriptions ?? []).forEach((sub) => {
    const plan = sub.subscription_plans as unknown as {
      slug: string;
      price_monthly: number;
    } | null;
    if (plan) {
      mrr += plan.price_monthly;
      if (plan.slug in planDistribution) {
        planDistribution[plan.slug]++;
      }
    }
  });

  // Recent organizations (last 5) with their plan
  const recentOrgIds = allOrgs.slice(0, 5).map((o) => o.id);
  const { data: recentSubs } = await adminClient
    .from("subscriptions")
    .select("organization_id, subscription_plans(name, slug)")
    .in("organization_id", recentOrgIds);

  const subMap = new Map<string, string>();
  (recentSubs ?? []).forEach((s) => {
    const plan = s.subscription_plans as unknown as { name: string; slug: string } | null;
    subMap.set(s.organization_id, plan?.slug ?? "free");
  });

  const recentOrganizations = allOrgs.slice(0, 5).map((org) => ({
    id: org.id,
    name: org.name,
    slug: org.slug,
    plan: subMap.get(org.id) ?? "free",
    created_at: org.created_at,
  }));

  return NextResponse.json({
    totalOrganizations,
    activeOrganizations,
    totalUsers: totalUsers ?? 0,
    totalLeads: totalLeads ?? 0,
    mrr,
    planDistribution,
    recentOrganizations,
  });
}
