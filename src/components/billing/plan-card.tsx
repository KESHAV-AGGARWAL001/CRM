"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import type { SubscriptionPlan } from "@/lib/types/organization";

interface PlanCardProps {
  plan: SubscriptionPlan;
  currentPlanSlug?: string;
  cycle: "monthly" | "yearly";
  onSelect?: (planSlug: string) => void;
  isPopular?: boolean;
}

function formatINR(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatLimit(value: number, unit?: string) {
  if (value === -1) return "Unlimited";
  return `${value.toLocaleString("en-IN")}${unit ? ` ${unit}` : ""}`;
}

export function PlanCard({
  plan,
  currentPlanSlug,
  cycle,
  onSelect,
  isPopular,
}: PlanCardProps) {
  const price = cycle === "monthly" ? plan.price_monthly : plan.price_yearly;
  const isCurrent = currentPlanSlug === plan.slug;
  const isUpgrade =
    currentPlanSlug &&
    plan.display_order >
      (currentPlanSlug === "free" ? 0 : currentPlanSlug === "pro" ? 1 : 2);
  const isDowngrade =
    currentPlanSlug &&
    plan.display_order <
      (currentPlanSlug === "free" ? 0 : currentPlanSlug === "pro" ? 1 : 2);

  const yearlySavings =
    cycle === "yearly" && plan.price_monthly > 0
      ? Math.round(
          ((plan.price_monthly * 12 - plan.price_yearly) /
            (plan.price_monthly * 12)) *
            100
        )
      : 0;

  return (
    <Card
      className={`relative flex flex-col ${isPopular ? "border-primary shadow-lg" : ""}`}
    >
      {isPopular && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
          Most Popular
        </Badge>
      )}
      <CardHeader className="text-center">
        <CardTitle className="text-xl">{plan.name}</CardTitle>
        <div className="mt-2">
          {price === 0 ? (
            <span className="text-3xl font-bold">Free</span>
          ) : (
            <>
              <span className="text-3xl font-bold">{formatINR(price)}</span>
              <span className="text-muted-foreground">
                /{cycle === "monthly" ? "mo" : "yr"}
              </span>
            </>
          )}
        </div>
        {yearlySavings > 0 && (
          <Badge variant="secondary" className="mt-1">
            Save {yearlySavings}%
          </Badge>
        )}
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-primary" />
            <span>{formatLimit(plan.max_agents)} team members</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-primary" />
            <span>{formatLimit(plan.max_leads)} leads</span>
          </div>
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-primary" />
            <span>
              {plan.max_storage_mb === -1
                ? "Unlimited storage"
                : plan.max_storage_mb >= 1024
                  ? `${(plan.max_storage_mb / 1024).toFixed(0)}GB storage`
                  : `${plan.max_storage_mb}MB storage`}
            </span>
          </div>
          {plan.features?.white_label && (
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Custom branding</span>
            </div>
          )}
          {plan.features?.api_access && (
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>API access</span>
            </div>
          )}
          {plan.features?.priority_support && (
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" />
              <span>Priority support</span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter>
        {onSelect ? (
          <Button
            className="w-full"
            variant={isCurrent ? "outline" : isPopular ? "default" : "outline"}
            disabled={isCurrent}
            onClick={() => onSelect(plan.slug)}
          >
            {isCurrent
              ? "Current Plan"
              : isUpgrade
                ? "Upgrade"
                : isDowngrade
                  ? "Downgrade"
                  : "Select"}
          </Button>
        ) : (
          <Button className="w-full" variant={isPopular ? "default" : "outline"} asChild>
            <a href="/signup">Get Started</a>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
