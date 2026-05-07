"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  CreditCard,
  TrendingUp,
  Users,
  Database,
  HardDrive,
  AlertTriangle,
  ArrowUpRight,
  Check,
  Minus,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import type { SubscriptionWithPlan } from "@/lib/types/organization";
import { InvoiceHistory } from "./invoice-history";

interface BillingSettingsProps {
  organizationId: string;
  subscription: SubscriptionWithPlan;
}

interface UsageData {
  agents: { current: number; limit: number; percentage: number };
  leads: { current: number; limit: number; percentage: number };
  storage: {
    current: number;
    limit: number;
    unit: string;
    percentage: number;
  };
}

const INR = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const statusColors: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  trialing: "secondary",
  past_due: "destructive",
  cancelled: "destructive",
  expired: "outline",
};

// Plan comparison data for Free / Pro / Enterprise
const PLAN_COMPARISON = [
  {
    feature: "Team Members",
    free: "Up to 2",
    pro: "Up to 10",
    enterprise: "Unlimited",
  },
  {
    feature: "Leads",
    free: "Up to 500",
    pro: "Up to 10,000",
    enterprise: "Unlimited",
  },
  {
    feature: "Storage",
    free: "100 MB",
    pro: "5 GB",
    enterprise: "50 GB",
  },
  {
    feature: "White Label Branding",
    free: false,
    pro: true,
    enterprise: true,
  },
  {
    feature: "Custom Domain",
    free: false,
    pro: true,
    enterprise: true,
  },
  {
    feature: "Advanced Reports",
    free: false,
    pro: true,
    enterprise: true,
  },
  {
    feature: "API Access",
    free: false,
    pro: false,
    enterprise: true,
  },
  {
    feature: "Priority Support",
    free: false,
    pro: false,
    enterprise: true,
  },
];

export function BillingSettings({
  organizationId,
  subscription,
}: BillingSettingsProps) {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [loadingUsage, setLoadingUsage] = useState(true);

  const plan = subscription.subscription_plans;
  const isFreePlan = plan.slug === "free";

  const fetchUsage = useCallback(async () => {
    setLoadingUsage(true);
    try {
      const res = await fetch(`/api/organizations/${organizationId}/usage`);
      if (res.ok) {
        const data = await res.json();
        setUsage(data);
      }
    } catch {
      toast.error("Failed to load usage data");
    } finally {
      setLoadingUsage(false);
    }
  }, [organizationId]);

  useEffect(() => {
    fetchUsage();
  }, [fetchUsage]);

  function getProgressColor(percentage: number): string {
    if (percentage >= 95) return "bg-destructive";
    if (percentage >= 80) return "bg-yellow-500";
    return "bg-primary";
  }

  return (
    <div className="space-y-6">
      {/* Upgrade CTA for Free plan users */}
      {isFreePlan && (
        <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="flex flex-col items-center gap-4 py-8 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="rounded-full bg-primary/10 p-3">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  Upgrade to unlock more features
                </h3>
                <p className="text-sm text-muted-foreground">
                  Get more agents, leads, storage, and premium features like
                  white-label branding with a Pro or Enterprise plan.
                </p>
              </div>
            </div>
            <Button size="lg" className="shrink-0">
              <TrendingUp className="mr-2 h-4 w-4" />
              Upgrade Now
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Current Plan
              </CardTitle>
              <CardDescription>
                Your organization&apos;s subscription details
              </CardDescription>
            </div>
            <Badge variant={statusColors[subscription.status] ?? "outline"}>
              {subscription.status.charAt(0).toUpperCase() +
                subscription.status.slice(1).replace("_", " ")}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold">{plan.name}</h3>
              <p className="text-sm text-muted-foreground">
                {isFreePlan
                  ? "Free forever"
                  : subscription.billing_cycle === "yearly"
                    ? `${INR.format(plan.price_yearly)}/year`
                    : `${INR.format(plan.price_monthly)}/month`}
              </p>
            </div>
            {!isFreePlan ? (
              <Button variant="outline">Manage Subscription</Button>
            ) : (
              <Button>
                <TrendingUp className="mr-2 h-4 w-4" />
                Upgrade Plan
              </Button>
            )}
          </div>

          <Separator />

          {/* Trial notice */}
          {subscription.status === "trialing" && subscription.trial_ends_at && (
            <div className="flex items-start gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-yellow-600 dark:text-yellow-500" />
              <div>
                <p className="font-medium text-yellow-800 dark:text-yellow-200">
                  Trial Period
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  Your trial ends on{" "}
                  {format(
                    new Date(subscription.trial_ends_at),
                    "MMMM d, yyyy"
                  )}
                  . Subscribe to continue using all features.
                </p>
                <Button size="sm" className="mt-2">
                  Subscribe Now
                  <ArrowUpRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
            </div>
          )}

          {/* Cancelled notice */}
          {subscription.status === "cancelled" && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" />
              <div>
                <p className="font-medium text-destructive">
                  Subscription Cancelled
                </p>
                <p className="text-sm text-muted-foreground">
                  Your subscription was cancelled
                  {subscription.cancelled_at
                    ? ` on ${format(new Date(subscription.cancelled_at), "MMMM d, yyyy")}`
                    : ""}
                  .{" "}
                  {subscription.current_period_end
                    ? `Access continues until ${format(new Date(subscription.current_period_end), "MMMM d, yyyy")}.`
                    : ""}
                </p>
                <Button size="sm" variant="default" className="mt-2">
                  Reactivate Subscription
                </Button>
              </div>
            </div>
          )}

          {/* Plan details */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border p-3">
              <p className="text-sm text-muted-foreground">Agents</p>
              <p className="text-lg font-semibold">
                {plan.max_agents === -1
                  ? "Unlimited"
                  : `Up to ${plan.max_agents}`}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-sm text-muted-foreground">Leads</p>
              <p className="text-lg font-semibold">
                {plan.max_leads === -1
                  ? "Unlimited"
                  : `Up to ${plan.max_leads.toLocaleString("en-IN")}`}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-sm text-muted-foreground">Storage</p>
              <p className="text-lg font-semibold">
                {plan.max_storage_mb >= 1024
                  ? `${(plan.max_storage_mb / 1024).toFixed(0)} GB`
                  : `${plan.max_storage_mb} MB`}
              </p>
            </div>
          </div>

          {subscription.current_period_end && (
            <p className="text-sm text-muted-foreground">
              Current period ends:{" "}
              <span className="font-medium">
                {format(
                  new Date(subscription.current_period_end),
                  "MMMM d, yyyy"
                )}
              </span>
            </p>
          )}
        </CardContent>
      </Card>

      {/* Usage */}
      <Card>
        <CardHeader>
          <CardTitle>Usage</CardTitle>
          <CardDescription>
            Current usage across your organization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {loadingUsage ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <Skeleton className="h-2 w-full" />
                </div>
              ))}
            </div>
          ) : usage ? (
            <>
              {/* Agents Usage */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Team Members</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {usage.agents.current} / {usage.agents.limit}
                  </span>
                </div>
                <Progress
                  value={usage.agents.percentage}
                  className="h-2"
                  indicatorClassName={getProgressColor(
                    usage.agents.percentage
                  )}
                />
                {usage.agents.percentage >= 95 && (
                  <p className="text-xs text-destructive">
                    You are approaching the team member limit. Consider
                    upgrading your plan.
                  </p>
                )}
              </div>

              {/* Leads Usage */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Leads</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {usage.leads.current.toLocaleString("en-IN")} /{" "}
                    {usage.leads.limit.toLocaleString("en-IN")}
                  </span>
                </div>
                <Progress
                  value={usage.leads.percentage}
                  className="h-2"
                  indicatorClassName={getProgressColor(
                    usage.leads.percentage
                  )}
                />
                {usage.leads.percentage >= 95 && (
                  <p className="text-xs text-destructive">
                    You are approaching the lead limit. Consider upgrading your
                    plan.
                  </p>
                )}
              </div>

              {/* Storage Usage */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Storage</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {usage.storage.current} {usage.storage.unit} /{" "}
                    {usage.storage.limit >= 1024
                      ? `${(usage.storage.limit / 1024).toFixed(0)} GB`
                      : `${usage.storage.limit} MB`}
                  </span>
                </div>
                <Progress
                  value={usage.storage.percentage}
                  className="h-2"
                  indicatorClassName={getProgressColor(
                    usage.storage.percentage
                  )}
                />
                {usage.storage.percentage >= 95 && (
                  <p className="text-xs text-destructive">
                    You are approaching the storage limit. Consider upgrading
                    your plan.
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Unable to load usage data
            </p>
          )}
        </CardContent>
      </Card>

      <InvoiceHistory />

      {/* Plan Comparison Table */}
      <Card>
        <CardHeader>
          <CardTitle>Compare Plans</CardTitle>
          <CardDescription>
            See what each plan offers and find the right fit for your team
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="pb-3 text-left font-medium text-muted-foreground">
                    Feature
                  </th>
                  <th className="pb-3 text-center font-medium">
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="flex items-center gap-1">
                        <span>Free</span>
                        {plan.slug === "free" && (
                          <Badge
                            variant="secondary"
                            className="px-1.5 py-0 text-[10px]"
                          >
                            Current
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs font-normal text-muted-foreground">
                        {INR.format(0)}/mo
                      </span>
                    </div>
                  </th>
                  <th className="pb-3 text-center font-medium">
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="flex items-center gap-1">
                        <span>Pro</span>
                        {plan.slug === "pro" && (
                          <Badge
                            variant="secondary"
                            className="px-1.5 py-0 text-[10px]"
                          >
                            Current
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs font-normal text-muted-foreground">
                        {INR.format(999)}/mo
                      </span>
                    </div>
                  </th>
                  <th className="pb-3 text-center font-medium">
                    <div className="flex flex-col items-center gap-0.5">
                      <div className="flex items-center gap-1">
                        <span>Enterprise</span>
                        {plan.slug === "enterprise" && (
                          <Badge
                            variant="secondary"
                            className="px-1.5 py-0 text-[10px]"
                          >
                            Current
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs font-normal text-muted-foreground">
                        {INR.format(4999)}/mo
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {PLAN_COMPARISON.map((row) => (
                  <tr key={row.feature} className="border-b last:border-0">
                    <td className="py-3 font-medium">{row.feature}</td>
                    <td className="py-3 text-center">
                      <PlanCell value={row.free} />
                    </td>
                    <td className="py-3 text-center">
                      <PlanCell value={row.pro} />
                    </td>
                    <td className="py-3 text-center">
                      <PlanCell value={row.enterprise} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {isFreePlan && (
            <div className="mt-4 flex justify-center">
              <Button>
                <TrendingUp className="mr-2 h-4 w-4" />
                Upgrade Now
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Plan Features */}
      <Card>
        <CardHeader>
          <CardTitle>Your Plan Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2">
            <FeatureItem
              label="White Label Branding"
              enabled={plan.features?.white_label === true}
            />
            <FeatureItem
              label="API Access"
              enabled={plan.features?.api_access === true}
            />
            <FeatureItem
              label="Priority Support"
              enabled={plan.features?.priority_support === true}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PlanCell({ value }: { value: string | boolean }) {
  if (typeof value === "boolean") {
    return value ? (
      <Check className="mx-auto h-4 w-4 text-green-500" />
    ) : (
      <Minus className="mx-auto h-4 w-4 text-muted-foreground/40" />
    );
  }
  return <span className="text-muted-foreground">{value}</span>;
}

function FeatureItem({
  label,
  enabled,
}: {
  label: string;
  enabled: boolean;
}) {
  return (
    <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
      <div
        className={`h-2 w-2 rounded-full ${
          enabled ? "bg-green-500" : "bg-muted-foreground/30"
        }`}
      />
      <span
        className={`text-sm ${
          enabled ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        {label}
      </span>
      {!enabled && (
        <Badge variant="outline" className="ml-auto text-xs">
          Upgrade
        </Badge>
      )}
    </div>
  );
}
