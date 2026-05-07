"use client";

import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    description: "For individual brokers getting started",
    monthlyPrice: 0,
    yearlyPrice: 0,
    popular: false,
    features: [
      "Up to 3 agents",
      "100 leads",
      "250 MB storage",
      "Lead pipeline & Kanban",
      "Basic reports",
    ],
    cta: "Get Started Free",
    ctaHref: "/signup",
    ctaVariant: "outline" as const,
  },
  {
    name: "Pro",
    description: "For growing brokerages",
    monthlyPrice: 1999,
    yearlyPrice: 19999,
    popular: true,
    features: [
      "Up to 15 agents",
      "2,500 leads",
      "10 GB storage",
      "Everything in Free, plus:",
      "White-label branding",
      "API access",
      "CSV import/export",
      "Document management",
      "Commission tracking",
    ],
    trial: "14-day free trial",
    cta: "Start Free Trial",
    ctaHref: "/signup",
    ctaVariant: "default" as const,
  },
  {
    name: "Enterprise",
    description: "For large brokerages & franchises",
    monthlyPrice: 4999,
    yearlyPrice: 49999,
    popular: false,
    features: [
      "Unlimited agents",
      "Unlimited leads",
      "Unlimited storage",
      "Everything in Pro, plus:",
      "Priority support",
      "Custom integrations",
      "Dedicated account manager",
    ],
    cta: "Contact Sales",
    ctaHref: "#",
    ctaVariant: "outline" as const,
  },
];

function formatINR(amount: number): string {
  if (amount === 0) return "0";
  return new Intl.NumberFormat("en-IN").format(amount);
}

export function PricingTable() {
  const [isYearly, setIsYearly] = React.useState(false);

  return (
    <section id="pricing" className="relative py-20 md:py-28 bg-muted/30">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="container relative px-4">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            Pricing
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Start free, upgrade when you&apos;re ready
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <span
            className={cn(
              "text-sm font-medium transition-colors",
              !isYearly ? "text-foreground" : "text-muted-foreground"
            )}
          >
            Monthly
          </span>
          <button
            onClick={() => setIsYearly(!isYearly)}
            className={cn(
              "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors",
              isYearly ? "bg-primary" : "bg-muted-foreground/30"
            )}
            role="switch"
            aria-checked={isYearly}
            aria-label="Toggle yearly billing"
          >
            <span
              className={cn(
                "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition-transform",
                isYearly ? "translate-x-5" : "translate-x-1"
              )}
            />
          </button>
          <span
            className={cn(
              "text-sm font-medium transition-colors",
              isYearly ? "text-foreground" : "text-muted-foreground"
            )}
          >
            Yearly
          </span>
          {isYearly && (
            <Badge variant="secondary" className="ml-1 text-xs font-semibold">
              Save 17%
            </Badge>
          )}
        </div>

        {/* Plan Cards */}
        <div className="mx-auto mt-12 grid max-w-6xl gap-8 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <Card
              key={plan.name}
              className={cn(
                "relative flex flex-col transition-all duration-300 hover:shadow-soft opacity-0 animate-fade-in-up",
                plan.popular &&
                  "shadow-glow scale-[1.02] border-2 border-primary"
              )}
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary px-4 py-1 text-primary-foreground shadow-glow">
                    Most Popular
                  </Badge>
                </div>
              )}

              <CardHeader className="pb-4">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1">
                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm text-muted-foreground">
                      &#8377;
                    </span>
                    <span
                      className={cn(
                        "text-5xl font-extrabold tracking-tight",
                        plan.popular && "text-gradient"
                      )}
                    >
                      {formatINR(
                        isYearly ? plan.yearlyPrice : plan.monthlyPrice
                      )}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {plan.monthlyPrice === 0
                      ? "Free forever"
                      : isYearly
                      ? "per year"
                      : "per month"}
                  </p>
                  {plan.trial && (
                    <p className="mt-1 text-xs font-medium text-primary">
                      {plan.trial}
                    </p>
                  )}
                </div>

                <Separator className="mb-6" />

                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <Check className="h-3 w-3 text-primary" />
                      </span>
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="pt-4">
                <Button
                  className={cn(
                    "w-full",
                    plan.popular && "shadow-glow"
                  )}
                  variant={plan.ctaVariant}
                  size="lg"
                  asChild
                >
                  <Link href={plan.ctaHref}>{plan.cta}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
