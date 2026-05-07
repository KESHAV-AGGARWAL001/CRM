import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { cancelRazorpaySubscription } from "@/lib/razorpay/client";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_SENSITIVE } from "@/lib/helpers/with-rate-limit";

export async function GET() {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { orgId } = auth.data;

  const rl = applyRateLimit(`billing:portal:get:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;
  const admin = createAdminClient();

  const { data: subscription, error } = await admin
    .from("subscriptions")
    .select("*, subscription_plans(*)")
    .eq("organization_id", orgId)
    .single();

  if (error || !subscription) {
    return NextResponse.json(
      { error: error?.message ?? "No subscription found" },
      { status: 404 }
    );
  }

  return NextResponse.json(subscription);
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { orgId, orgRole } = auth.data;

  const rl = applyRateLimit(`billing:portal:post:${auth.data.user.id}`, RATE_LIMIT_SENSITIVE);
  if (rl) return rl;

  if (orgRole !== "owner" && orgRole !== "admin") {
    return NextResponse.json(
      { error: "Only owners and admins can manage billing" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { action } = body as { action: "cancel" | "resume" };

  const admin = createAdminClient();

  const { data: subscription } = await admin
    .from("subscriptions")
    .select("*, subscription_plans(*)")
    .eq("organization_id", orgId)
    .single();

  if (!subscription) {
    return NextResponse.json(
      { error: "No subscription found" },
      { status: 404 }
    );
  }

  if (action === "cancel") {
    if (!subscription.razorpay_subscription_id) {
      // Free plan — nothing to cancel
      return NextResponse.json({ error: "No active paid subscription" }, { status: 400 });
    }

    await cancelRazorpaySubscription(
      subscription.razorpay_subscription_id,
      true
    );

    await admin
      .from("subscriptions")
      .update({
        cancelled_at: new Date().toISOString(),
      })
      .eq("id", subscription.id);

    return NextResponse.json({
      success: true,
      message: "Subscription will be cancelled at the end of the current billing period",
    });
  }

  if (action === "resume") {
    if (!subscription.cancelled_at) {
      return NextResponse.json(
        { error: "Subscription is not cancelled" },
        { status: 400 }
      );
    }

    await admin
      .from("subscriptions")
      .update({
        cancelled_at: null,
        status: "active",
      })
      .eq("id", subscription.id);

    return NextResponse.json({
      success: true,
      message: "Subscription resumed",
    });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
