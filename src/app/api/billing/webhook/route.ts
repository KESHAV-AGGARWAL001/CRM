import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (signature !== expectedSignature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  const eventType = event.event as string;
  const payload = event.payload;

  const admin = createAdminClient();

  const subscriptionEntity =
    payload?.subscription?.entity ?? payload?.payment?.entity?.subscription_id;
  const razorpaySubId =
    typeof subscriptionEntity === "object"
      ? subscriptionEntity?.id
      : subscriptionEntity;

  if (!razorpaySubId) {
    return NextResponse.json({ status: "ignored", reason: "no subscription id" });
  }

  const { data: subscription } = await admin
    .from("subscriptions")
    .select("id")
    .eq("razorpay_subscription_id", razorpaySubId)
    .single();

  if (!subscription) {
    return NextResponse.json({
      status: "ignored",
      reason: "subscription not found",
    });
  }

  const update: Record<string, unknown> = {};
  const subEntity = payload?.subscription?.entity;

  switch (eventType) {
    case "subscription.activated":
      update.status = "active";
      if (subEntity?.current_start) {
        update.current_period_start = new Date(
          subEntity.current_start * 1000
        ).toISOString();
      }
      if (subEntity?.current_end) {
        update.current_period_end = new Date(
          subEntity.current_end * 1000
        ).toISOString();
      }
      break;

    case "subscription.charged":
      update.status = "active";
      if (subEntity?.current_start) {
        update.current_period_start = new Date(
          subEntity.current_start * 1000
        ).toISOString();
      }
      if (subEntity?.current_end) {
        update.current_period_end = new Date(
          subEntity.current_end * 1000
        ).toISOString();
      }
      break;

    case "subscription.completed":
      update.status = "expired";
      break;

    case "subscription.cancelled":
      update.status = "cancelled";
      update.cancelled_at = new Date().toISOString();
      break;

    case "subscription.halted":
      update.status = "past_due";
      break;

    case "payment.failed":
      update.status = "past_due";
      break;

    default:
      return NextResponse.json({ status: "ignored", event: eventType });
  }

  if (Object.keys(update).length > 0) {
    await admin
      .from("subscriptions")
      .update(update)
      .eq("id", subscription.id);
  }

  return NextResponse.json({ status: "ok", event: eventType });
}
