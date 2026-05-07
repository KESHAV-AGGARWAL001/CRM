"use client";

import { useEffect, useCallback } from "react";
import Script from "next/script";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: () => void) => void;
    };
  }
}

interface RazorpayCheckoutProps {
  subscriptionId: string;
  orgName: string;
  userEmail: string;
  userName: string;
  onSuccess: () => void;
  onFailure: (error: string) => void;
  loading?: boolean;
}

export function RazorpayCheckout({
  subscriptionId,
  orgName,
  userEmail,
  userName,
  onSuccess,
  onFailure,
  loading,
}: RazorpayCheckoutProps) {
  const openCheckout = useCallback(() => {
    if (!window.Razorpay) {
      onFailure("Razorpay SDK not loaded");
      return;
    }

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      subscription_id: subscriptionId,
      name: "BrokerHub",
      description: `Subscription for ${orgName}`,
      prefill: {
        email: userEmail,
        name: userName,
      },
      handler: function () {
        onSuccess();
      },
      modal: {
        ondismiss: function () {
          onFailure("Payment cancelled");
        },
      },
      theme: {
        color: "#3b82f6",
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  }, [subscriptionId, orgName, userEmail, userName, onSuccess, onFailure]);

  useEffect(() => {
    if (subscriptionId && window.Razorpay) {
      openCheckout();
    }
  }, [subscriptionId, openCheckout]);

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => {
          if (subscriptionId) openCheckout();
        }}
      />
      {loading && (
        <Button disabled>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Processing...
        </Button>
      )}
    </>
  );
}
