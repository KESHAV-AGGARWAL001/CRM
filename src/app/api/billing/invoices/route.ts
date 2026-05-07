import { NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit, RATE_LIMIT_READ } from "@/lib/helpers/with-rate-limit";

export async function GET() {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { orgId } = auth.data;

  const rl = applyRateLimit(`billing:invoices:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const admin = createAdminClient();

  const { data: subscription } = await admin
    .from("subscriptions")
    .select("razorpay_subscription_id")
    .eq("organization_id", orgId)
    .single();

  if (!subscription?.razorpay_subscription_id) {
    return NextResponse.json({ invoices: [] });
  }

  const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
  const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!razorpayKeyId || !razorpayKeySecret) {
    return NextResponse.json({ invoices: [] });
  }

  try {
    const credentials = Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString("base64");
    const response = await fetch(
      `https://api.razorpay.com/v1/invoices?subscription_id=${subscription.razorpay_subscription_id}&count=20`,
      {
        headers: { Authorization: `Basic ${credentials}` },
      }
    );

    if (!response.ok) {
      return NextResponse.json({ invoices: [] });
    }

    const data = await response.json();
    const invoices = (data.items ?? []).map(
      (inv: { id: string; date: number; amount: number; status: string; short_url: string }) => ({
        id: inv.id,
        date: new Date(inv.date * 1000).toISOString(),
        amount: inv.amount / 100,
        status: inv.status,
        invoice_url: inv.short_url,
      })
    );

    return NextResponse.json({ invoices });
  } catch {
    return NextResponse.json({ invoices: [] });
  }
}
