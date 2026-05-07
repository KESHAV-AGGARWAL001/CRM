"use client";

import { AlertTriangle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface TrialBannerProps {
  trialEndsAt: string | null;
  status: string;
}

export function TrialBanner({ trialEndsAt, status }: TrialBannerProps) {
  if (status !== "trialing" || !trialEndsAt) return null;

  const now = new Date();
  const endsAt = new Date(trialEndsAt);
  const daysRemaining = Math.ceil((endsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysRemaining > 3) return null;

  const isExpired = daysRemaining <= 0;
  const isUrgent = daysRemaining <= 1;

  return (
    <div
      className={`flex items-center justify-between px-4 py-2.5 text-sm font-medium ${
        isExpired || isUrgent
          ? "border border-destructive/30 bg-destructive/10 text-destructive"
          : "border border-yellow-500/30 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
      }`}
    >
      <div className="flex items-center gap-2">
        {isExpired || isUrgent ? (
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
        ) : (
          <Clock className="h-4 w-4 flex-shrink-0" />
        )}
        <span>
          {isExpired
            ? "Your trial has expired. Upgrade now to continue using all features."
            : daysRemaining === 1
              ? "Your trial expires tomorrow. Upgrade now to avoid losing access."
              : `Your trial expires in ${daysRemaining} days.`}
        </span>
      </div>
      <Link href="/settings?tab=billing">
        <Button size="sm" variant={isExpired || isUrgent ? "destructive" : "outline"}>
          Upgrade Now
        </Button>
      </Link>
    </div>
  );
}
