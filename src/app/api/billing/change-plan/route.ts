import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  cancelRazorpaySubscription,
  createRazorpayCustomer,
  createRazorpaySubscription,
} from "@/lib/razorpay/client";
import { applyRateLimit, RATE_LIMIT_SENSITIVE } from "@/lib/helpers/with-rate-limit";

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { user, profile, orgId, orgRole } = auth.data;

  const rl = applyRateLimit(`billing:change:${orgId}`, RATE_LIMIT_SENSITIVE);
  if (rl) return rl;

  if (orgRole !== "owner" && orgRole !== "admin") {
    return NextResponse.json(
      { error: "Only owners and admins can change plans" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { targetPlanSlug, cycle } = body as {
    targetPlanSlug: string;
    cycle: "monthly" | "yearly";
  };

  if (!targetPlanSlug || !cycle) {
    return NextResponse.json(
      { error: "targetPlanSlug and cycle are required" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  const { data: targetPlan } = await admin
    .from("subscription_plans")
    .select("*")
    .eq("slug", targetPlanSlug)
    .eq("is_active", true)
    .single();

  if (!targetPlan) {
    return NextResponse.json(
      { error: "Target plan not found" },
      { status: 404 }
    );
  }

  const { data: currentSub } = await admin
    .from("subscriptions")
    .select("*, subscription_plans(*)")
    .eq("organization_id", orgId)
    .single();

  if (!currentSub) {
    return NextResponse.json(
      { error: "No subscription found" },
      { status: 404 }
    );
  }

  const currentPlan = currentSub.subscription_plans as unknown as {
    slug: string;
    display_order: number;
  };
  const isDowngrade = targetPlan.display_order < (currentPlan?.display_order ?? 0);

  // Validate usage fits target plan on downgrade
  if (isDowngrade && targetPlan.slug !== "enterprise") {
    const { count: agentCount } = await admin
      .from("organization_members")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId)
      .eq("is_active", true);

    const { count: leadCount } = await admin
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", orgId);

    const { data: docs } = await admin
      .from("documents")
      .select("file_size")
      .eq("organization_id", orgId);

    const storageMB = Math.round(
      (docs?.reduce((s, d) => s + (d.file_size || 0), 0) ?? 0) / (1024 * 1024)
    );

    const violations: string[] = [];

    if (
      targetPlan.max_agents !== -1 &&
      (agentCount ?? 0) > targetPlan.max_agents
    ) {
      violations.push(
        `You have ${agentCount} team members but the ${targetPlan.name} plan allows ${targetPlan.max_agents}`
      );
    }
    if (
      targetPlan.max_leads !== -1 &&
      (leadCount ?? 0) > targetPlan.max_leads
    ) {
      violations.push(
        `You have ${leadCount} leads but the ${targetPlan.name} plan allows ${targetPlan.max_leads}`
      );
    }
    if (
      targetPlan.max_storage_mb !== -1 &&
      storageMB > targetPlan.max_storage_mb
    ) {
      violations.push(
        `You are using ${storageMB}MB but the ${targetPlan.name} plan allows ${targetPlan.max_storage_mb}MB`
      );
    }

    if (violations.length > 0) {
      return NextResponse.json(
        {
          error: "Cannot downgrade — usage exceeds target plan limits",
          violations,
        },
        { status: 400 }
      );
    }
  }

  // Downgrade to free
  if (targetPlanSlug === "free") {
    if (currentSub.razorpay_subscription_id) {
      await cancelRazorpaySubscription(
        currentSub.razorpay_subscription_id,
        false
      );
    }

    await admin
      .from("subscriptions")
      .update({
        plan_id: targetPlan.id,
        status: "active",
        billing_cycle: null,
        razorpay_subscription_id: null,
        current_period_start: null,
        current_period_end: null,
        cancelled_at: null,
      })
      .eq("id", currentSub.id);

    return NextResponse.json({ success: true, free: true });
  }

  // Upgrade or cycle change — cancel old, create new
  const razorpayPlanId =
    cycle === "monthly"
      ? targetPlan.razorpay_plan_id_monthly
      : targetPlan.razorpay_plan_id_yearly;

  if (!razorpayPlanId) {
    return NextResponse.json(
      { error: "Razorpay plan not configured. Contact support." },
      { status: 500 }
    );
  }

  // Cancel existing Razorpay subscription if any
  if (currentSub.razorpay_subscription_id) {
    await cancelRazorpaySubscription(
      currentSub.razorpay_subscription_id,
      false
    );
  }

  // Get or create customer
  let customerId = currentSub.razorpay_customer_id;
  if (!customerId) {
    const customer = await createRazorpayCustomer(
      profile.email,
      profile.full_name,
      profile.phone ?? undefined
    );
    customerId = customer.id;
  }

  const rzpSubscription = await createRazorpaySubscription(
    razorpayPlanId,
    customerId
  );

  await admin
    .from("subscriptions")
    .update({
      plan_id: targetPlan.id,
      razorpay_subscription_id: rzpSubscription.id,
      razorpay_customer_id: customerId,
      billing_cycle: cycle,
      cancelled_at: null,
    })
    .eq("id", currentSub.id);

  return NextResponse.json({
    subscriptionId: rzpSubscription.id,
    success: true,
  });
}
