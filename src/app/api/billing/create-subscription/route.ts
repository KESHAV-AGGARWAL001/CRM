import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createRazorpayCustomer,
  createRazorpaySubscription,
} from "@/lib/razorpay/client";
import { rateLimit } from "@/lib/helpers/rate-limit";

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { user, profile, orgId, orgRole } = auth.data;

  const rl = rateLimit(`billing:${orgId}`, { maxRequests: 5, windowMs: 60_000 });
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  if (orgRole !== "owner" && orgRole !== "admin") {
    return NextResponse.json(
      { error: "Only owners and admins can manage billing" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { planSlug, cycle } = body as {
    planSlug: string;
    cycle: "monthly" | "yearly";
  };

  if (!planSlug || !cycle) {
    return NextResponse.json(
      { error: "planSlug and cycle are required" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  const { data: targetPlan } = await admin
    .from("subscription_plans")
    .select("*")
    .eq("slug", planSlug)
    .eq("is_active", true)
    .single();

  if (!targetPlan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  const { data: currentSub } = await admin
    .from("subscriptions")
    .select("*")
    .eq("organization_id", orgId)
    .single();

  if (!currentSub) {
    return NextResponse.json(
      { error: "No subscription found" },
      { status: 404 }
    );
  }

  // Free plan — just update directly
  if (planSlug === "free") {
    const { error } = await admin
      .from("subscriptions")
      .update({
        plan_id: targetPlan.id,
        status: "active",
        billing_cycle: null,
        razorpay_subscription_id: null,
        current_period_start: null,
        current_period_end: null,
      })
      .eq("id", currentSub.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: true, free: true });
  }

  // Paid plan — create Razorpay subscription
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
      status: currentSub.status === "trialing" ? "trialing" : "active",
    })
    .eq("id", currentSub.id);

  return NextResponse.json({
    subscriptionId: rzpSubscription.id,
    success: true,
  });
}
