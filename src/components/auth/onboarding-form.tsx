"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createOrgSchema, type CreateOrgFormData } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Loader2, Check, Building2, CreditCard } from "lucide-react";

type PlanSlug = "free" | "pro" | "enterprise";

interface PlanOption {
  slug: PlanSlug;
  name: string;
  price: number;
  features: string[];
  popular?: boolean;
}

const PLANS: PlanOption[] = [
  {
    slug: "free",
    name: "Free",
    price: 0,
    features: ["Up to 2 agents", "100 leads", "500 MB storage"],
  },
  {
    slug: "pro",
    name: "Pro",
    price: 1999,
    features: [
      "Up to 10 agents",
      "5,000 leads",
      "5 GB storage",
      "API access",
    ],
    popular: true,
  },
  {
    slug: "enterprise",
    name: "Enterprise",
    price: 4999,
    features: [
      "Unlimited agents",
      "Unlimited leads",
      "50 GB storage",
      "API access",
      "White label",
      "Priority support",
    ],
  },
];

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
}

export function OnboardingForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanSlug>("free");

  const orgForm = useForm<CreateOrgFormData>({
    resolver: zodResolver(createOrgSchema),
    defaultValues: { name: "", slug: "" },
  });

  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);

  const checkSlugAvailability = useCallback(async (slug: string) => {
    if (!slug || slug.length < 3) {
      setSlugAvailable(null);
      return;
    }

    setCheckingSlug(true);
    try {
      const res = await fetch(
        `/api/organizations/check-slug?slug=${encodeURIComponent(slug)}`
      );
      const data = await res.json();
      setSlugAvailable(data.available);
    } catch {
      setSlugAvailable(null);
    } finally {
      setCheckingSlug(false);
    }
  }, []);

  const orgName = orgForm.watch("name");
  const orgSlug = orgForm.watch("slug");

  useEffect(() => {
    if (orgName) {
      const generated = slugify(orgName);
      orgForm.setValue("slug", generated, { shouldValidate: true });
    }
  }, [orgName, orgForm]);

  useEffect(() => {
    if (!orgSlug || orgSlug.length < 3) {
      setSlugAvailable(null);
      return;
    }

    const timeout = setTimeout(() => {
      checkSlugAvailability(orgSlug);
    }, 500);

    return () => clearTimeout(timeout);
  }, [orgSlug, checkSlugAvailability]);

  async function handleStep1() {
    const valid = await orgForm.trigger();
    if (valid && slugAvailable !== false) {
      setStep(2);
      setError(null);
    }
  }

  async function handleSubmit() {
    setIsSubmitting(true);
    setError(null);

    const orgData = orgForm.getValues();

    try {
      const res = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: orgData.name,
          slug: orgData.slug,
          plan_slug: selectedPlan,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        setError(errData.error || "Failed to create organization");
        setIsSubmitting(false);
        return;
      }

      toast.success("Organization created! Welcome to BrokerHub.");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Step {step} of 2</span>
          <div className="flex gap-1.5">
            {[1, 2].map((s) => (
              <div
                key={s}
                className={`h-2 w-8 rounded-full transition-colors ${
                  s <= step ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>
      </CardHeader>

      <Separator />

      {/* Step 1: Organization */}
      {step === 1 && (
        <>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="h-5 w-5" />
              Organization Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="onb-org-name">Organization Name</Label>
              <Input
                id="onb-org-name"
                placeholder="Acme Realty"
                {...orgForm.register("name")}
              />
              {orgForm.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {orgForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="onb-org-slug">URL Slug</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="onb-org-slug"
                  placeholder="acme-realty"
                  {...orgForm.register("slug")}
                />
                {checkingSlug && (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                )}
                {!checkingSlug && slugAvailable === true && (
                  <Check className="h-4 w-4 text-green-600" />
                )}
                {!checkingSlug && slugAvailable === false && (
                  <span className="text-sm text-destructive whitespace-nowrap">
                    Taken
                  </span>
                )}
              </div>
              {orgForm.formState.errors.slug && (
                <p className="text-sm text-destructive">
                  {orgForm.formState.errors.slug.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Your workspace will be available at brokerhub.app/{orgSlug || "your-slug"}
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="button" className="w-full" onClick={handleStep1}>
              Continue
            </Button>
          </CardFooter>
        </>
      )}

      {/* Step 2: Plan Selection */}
      {step === 2 && (
        <>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CreditCard className="h-5 w-5" />
              Choose a Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            {PLANS.map((plan) => (
              <button
                key={plan.slug}
                type="button"
                onClick={() => setSelectedPlan(plan.slug)}
                className={`w-full text-left rounded-lg border-2 p-4 transition-colors ${
                  selectedPlan === plan.slug
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/30"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{plan.name}</span>
                    {plan.popular && (
                      <Badge variant="secondary" className="text-xs">
                        Popular
                      </Badge>
                    )}
                  </div>
                  <span className="font-bold">
                    {plan.price === 0
                      ? "Free"
                      : `${formatINR(plan.price)}/mo`}
                  </span>
                </div>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-green-600 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
            <p className="text-xs text-muted-foreground text-center pt-1">
              All plans include a 14-day free trial. You can upgrade anytime.
            </p>
          </CardContent>
          <CardFooter className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setStep(1)}
              disabled={isSubmitting}
            >
              Back
            </Button>
            <Button
              type="button"
              className="w-full"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create Organization
            </Button>
          </CardFooter>
        </>
      )}
    </Card>
  );
}
