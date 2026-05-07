"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  signupSchema,
  createOrgSchema,
  type SignupFormData,
  type CreateOrgFormData,
} from "@/lib/validations/auth";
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
import { Loader2, Check, Building2, User, CreditCard } from "lucide-react";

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

export function SignupForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanSlug>("free");

  // Step 1: Account details
  const accountForm = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { full_name: "", email: "", password: "", confirmPassword: "" },
  });

  // Step 2: Organization details
  const orgForm = useForm<CreateOrgFormData>({
    resolver: zodResolver(createOrgSchema),
    defaultValues: { name: "", slug: "" },
  });

  // Slug availability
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

  // Auto-generate slug from org name
  const orgName = orgForm.watch("name");
  const orgSlug = orgForm.watch("slug");

  useEffect(() => {
    if (orgName) {
      const generated = slugify(orgName);
      orgForm.setValue("slug", generated, { shouldValidate: true });
    }
  }, [orgName, orgForm]);

  // Debounced slug check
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
    const valid = await accountForm.trigger();
    if (valid) {
      setStep(2);
      setError(null);
    }
  }

  async function handleStep2() {
    const valid = await orgForm.trigger();
    if (valid && slugAvailable !== false) {
      setStep(3);
      setError(null);
    }
  }

  async function handleFinalSubmit() {
    setIsSubmitting(true);
    setError(null);

    const accountData = accountForm.getValues();
    const orgData = orgForm.getValues();

    try {
      const supabase = createClient();

      // 1. Sign up user
      const { error: signupError } = await supabase.auth.signUp({
        email: accountData.email,
        password: accountData.password,
        options: {
          data: {
            full_name: accountData.full_name,
            role: "owner",
          },
        },
      });

      if (signupError) {
        setError(signupError.message);
        setIsSubmitting(false);
        return;
      }

      // 2. Create organization
      const orgRes = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: orgData.name,
          slug: orgData.slug,
          plan_slug: selectedPlan,
        }),
      });

      if (!orgRes.ok) {
        const orgErr = await orgRes.json();
        setError(orgErr.error || "Failed to create organization");
        setIsSubmitting(false);
        return;
      }

      toast.success("Account created! Check your email to verify your account.");
      router.push("/login?message=Check your email to verify your account");
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card>
      {/* Step indicator */}
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span className="font-medium">Step {step} of 3</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`h-2 w-10 rounded-full transition-all duration-300 ${
                    s <= step
                      ? "bg-gradient-to-r from-[hsl(var(--gradient-start))] to-[hsl(var(--gradient-end))]"
                      : "bg-muted"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
      </CardHeader>

      <Separator />

      {/* Step 1: Account */}
      {step === 1 && (
        <>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5" />
              Account Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                placeholder="John Doe"
                {...accountForm.register("full_name")}
              />
              {accountForm.formState.errors.full_name && (
                <p className="text-sm text-destructive">
                  {accountForm.formState.errors.full_name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-email">Email</Label>
              <Input
                id="signup-email"
                type="email"
                placeholder="you@example.com"
                {...accountForm.register("email")}
              />
              {accountForm.formState.errors.email && (
                <p className="text-sm text-destructive">
                  {accountForm.formState.errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-password">Password</Label>
              <Input
                id="signup-password"
                type="password"
                placeholder="Minimum 8 characters"
                {...accountForm.register("password")}
              />
              {accountForm.formState.errors.password && (
                <p className="text-sm text-destructive">
                  {accountForm.formState.errors.password.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                {...accountForm.register("confirmPassword")}
              />
              {accountForm.formState.errors.confirmPassword && (
                <p className="text-sm text-destructive">
                  {accountForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="button" className="w-full" onClick={handleStep1}>
              Continue
            </Button>
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="text-primary hover:underline">
                Login
              </Link>
            </p>
          </CardFooter>
        </>
      )}

      {/* Step 2: Organization */}
      {step === 2 && (
        <>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="h-5 w-5" />
              Organization Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="org-name">Organization Name</Label>
              <Input
                id="org-name"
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
              <Label htmlFor="org-slug">URL Slug</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="org-slug"
                  placeholder="acme-realty"
                  {...orgForm.register("slug")}
                />
                {checkingSlug && (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                )}
                {!checkingSlug && slugAvailable === true && (
                  <Check className="h-4 w-4 text-primary" />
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
          <CardFooter className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setStep(1)}
            >
              Back
            </Button>
            <Button type="button" className="w-full" onClick={handleStep2}>
              Continue
            </Button>
          </CardFooter>
        </>
      )}

      {/* Step 3: Plan Selection */}
      {step === 3 && (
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
                      <Check className="h-3 w-3 text-primary shrink-0" />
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
              onClick={() => setStep(2)}
              disabled={isSubmitting}
            >
              Back
            </Button>
            <Button
              type="button"
              className="w-full"
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create Account
            </Button>
          </CardFooter>
        </>
      )}
    </Card>
  );
}
