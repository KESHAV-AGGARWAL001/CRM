import { createAdminClient } from "@/lib/supabase/admin";
import razorpay from "./client";

export async function getRazorpayPlanId(
  planSlug: string,
  cycle: "monthly" | "yearly"
): Promise<string | null> {
  const admin = createAdminClient();
  const field =
    cycle === "monthly"
      ? "razorpay_plan_id_monthly"
      : "razorpay_plan_id_yearly";

  const { data } = await admin
    .from("subscription_plans")
    .select(`id, slug, ${field}`)
    .eq("slug", planSlug)
    .single();

  if (!data) return null;
  return (data as Record<string, unknown>)[field] as string | null;
}

export async function syncPlansToRazorpay() {
  const admin = createAdminClient();
  const { data: plans } = await admin
    .from("subscription_plans")
    .select("*")
    .eq("is_active", true)
    .neq("slug", "free")
    .order("display_order");

  if (!plans) return [];

  const results: { slug: string; cycle: string; razorpayPlanId: string }[] = [];

  for (const plan of plans) {
    if (!plan.razorpay_plan_id_monthly && plan.price_monthly > 0) {
      const rzpPlan = await razorpay.plans.create({
        period: "monthly",
        interval: 1,
        item: {
          name: `${plan.name} - Monthly`,
          amount: plan.price_monthly * 100,
          currency: "INR",
          description: `BrokerHub ${plan.name} Plan (Monthly)`,
        },
      });

      await admin
        .from("subscription_plans")
        .update({ razorpay_plan_id_monthly: rzpPlan.id })
        .eq("id", plan.id);

      results.push({
        slug: plan.slug,
        cycle: "monthly",
        razorpayPlanId: rzpPlan.id,
      });
    }

    if (!plan.razorpay_plan_id_yearly && plan.price_yearly > 0) {
      const rzpPlan = await razorpay.plans.create({
        period: "yearly",
        interval: 1,
        item: {
          name: `${plan.name} - Yearly`,
          amount: plan.price_yearly * 100,
          currency: "INR",
          description: `BrokerHub ${plan.name} Plan (Yearly)`,
        },
      });

      await admin
        .from("subscription_plans")
        .update({ razorpay_plan_id_yearly: rzpPlan.id })
        .eq("id", plan.id);

      results.push({
        slug: plan.slug,
        cycle: "yearly",
        razorpayPlanId: rzpPlan.id,
      });
    }
  }

  return results;
}
