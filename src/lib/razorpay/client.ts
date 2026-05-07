import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export default razorpay;

export async function createRazorpayCustomer(
  email: string,
  name: string,
  contact?: string
) {
  return razorpay.customers.create({
    name,
    email,
    contact: contact ?? undefined,
    fail_existing: "0",
  });
}

export async function createRazorpaySubscription(
  planId: string,
  customerId: string,
  totalCount = 60
) {
  return razorpay.subscriptions.create({
    plan_id: planId,
    customer_id: customerId,
    total_count: totalCount,
    customer_notify: 1,
  });
}

export async function cancelRazorpaySubscription(
  subscriptionId: string,
  cancelAtCycleEnd: boolean
) {
  return razorpay.subscriptions.cancel(subscriptionId, cancelAtCycleEnd);
}
