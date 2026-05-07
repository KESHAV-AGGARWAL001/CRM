"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface PaymentFailedBannerProps {
  status: string;
}

export function PaymentFailedBanner({ status }: PaymentFailedBannerProps) {
  if (status !== "past_due") return null;

  return (
    <div className="flex items-center justify-between border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-destructive">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 flex-shrink-0" />
        <span className="text-sm font-medium">
          Your payment has failed. Please update your payment method to avoid service interruption.
        </span>
      </div>
      <Link href="/settings?tab=billing">
        <Button size="sm" variant="destructive">
          Update Payment
        </Button>
      </Link>
    </div>
  );
}
