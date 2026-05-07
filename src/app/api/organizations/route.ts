import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUserOrganizations } from "@/lib/helpers/org";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_SENSITIVE } from "@/lib/helpers/with-rate-limit";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const rl = applyRateLimit(`orgs:get:${user.id}`, RATE_LIMIT_READ);
    if (rl) return rl;
  }
  const orgs = await getUserOrganizations(supabase);
  return NextResponse.json(orgs);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = applyRateLimit(`orgs:post:${user.id}`, RATE_LIMIT_SENSITIVE);
  if (rl) return rl;

  const body = await request.json();
  const { name, slug, plan_slug } = body;

  if (!name || !slug) {
    return NextResponse.json(
      { error: "Name and slug are required" },
      { status: 400 }
    );
  }

  // Use admin client since new user may not have RLS access yet
  const admin = createAdminClient();

  // Check slug availability
  const { data: existingOrg } = await admin
    .from("organizations")
    .select("id")
    .eq("slug", slug)
    .limit(1)
    .maybeSingle();

  if (existingOrg) {
    return NextResponse.json(
      { error: "This slug is already taken" },
      { status: 409 }
    );
  }

  // Create organization
  const { data: org, error: orgError } = await admin
    .from("organizations")
    .insert({
      name,
      slug,
      owner_id: user.id,
    })
    .select()
    .single();

  if (orgError || !org) {
    return NextResponse.json(
      { error: orgError?.message ?? "Failed to create organization" },
      { status: 500 }
    );
  }

  // Create organization member (owner)
  const { error: memberError } = await admin
    .from("organization_members")
    .insert({
      organization_id: org.id,
      profile_id: user.id,
      role: "owner",
      joined_at: new Date().toISOString(),
    });

  if (memberError) {
    // Rollback org creation
    await admin.from("organizations").delete().eq("id", org.id);
    return NextResponse.json(
      { error: "Failed to create membership" },
      { status: 500 }
    );
  }

  // Get the free plan from subscription_plans
  const planSlug = plan_slug || "free";
  const { data: plan } = await admin
    .from("subscription_plans")
    .select("id")
    .eq("slug", planSlug)
    .eq("is_active", true)
    .limit(1)
    .single();

  if (plan) {
    // Create subscription (status: trialing, trial_ends_at: now + 14 days)
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 14);

    await admin.from("subscriptions").insert({
      organization_id: org.id,
      plan_id: plan.id,
      status: "trialing",
      trial_ends_at: trialEnd.toISOString(),
    });
  }

  // Update profile's organization_id
  await admin
    .from("profiles")
    .update({ organization_id: org.id })
    .eq("id", user.id);

  return NextResponse.json(org, { status: 201 });
}
