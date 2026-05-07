"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Organization } from "@/lib/types/organization";

const RESERVED_SLUGS = [
  "admin", "api", "app", "auth", "billing", "blog", "dashboard",
  "docs", "help", "login", "logout", "onboarding", "settings",
  "signup", "support", "www", "mail", "ftp", "status", "system",
];

const orgSettingsSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be less than 100 characters"),
  slug: z
    .string()
    .regex(
      /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/,
      "Slug must be 3-63 characters, lowercase letters, numbers, and hyphens only. Must start and end with a letter or number."
    )
    .refine((slug) => !RESERVED_SLUGS.includes(slug), {
      message: "This slug is reserved. Please choose a different one.",
    }),
});

type OrgSettingsFormData = z.infer<typeof orgSettingsSchema>;

interface OrgSettingsFormProps {
  organization: Organization;
  orgRole: "owner" | "admin" | "agent";
}

export function OrgSettingsForm({ organization, orgRole }: OrgSettingsFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [checkingSlug, setCheckingSlug] = useState(false);

  const isReadOnly = orgRole === "agent";

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm<OrgSettingsFormData>({
    resolver: zodResolver(orgSettingsSchema),
    defaultValues: {
      name: organization.name,
      slug: organization.slug,
    },
  });

  const slugValue = watch("slug");

  const checkSlugAvailability = useCallback(
    async (slug: string) => {
      if (slug === organization.slug) {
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
    },
    [organization.slug]
  );

  // Debounced slug check
  useEffect(() => {
    if (!slugValue || slugValue === organization.slug) {
      setSlugAvailable(null);
      return;
    }

    const timer = setTimeout(() => {
      checkSlugAvailability(slugValue);
    }, 500);

    return () => clearTimeout(timer);
  }, [slugValue, organization.slug, checkSlugAvailability]);

  async function onSubmit(data: OrgSettingsFormData) {
    if (slugAvailable === false) {
      toast.error("Slug is not available");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/organizations/${organization.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update");
      }

      toast.success("Organization settings updated");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update settings"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Organization Settings</CardTitle>
        <CardDescription>
          Manage your organization&apos;s basic information
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="orgName">Organization Name</Label>
            <Input
              id="orgName"
              {...register("name")}
              disabled={isReadOnly}
              placeholder="My Organization"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="orgSlug">Slug</Label>
            <div className="flex items-center gap-2">
              <Input
                id="orgSlug"
                {...register("slug")}
                disabled={isReadOnly}
                placeholder="my-org"
                className="flex-1"
              />
              {checkingSlug && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
              {!checkingSlug && slugAvailable === true && (
                <Check className="h-4 w-4 text-green-500" />
              )}
              {!checkingSlug && slugAvailable === false && (
                <X className="h-4 w-4 text-destructive" />
              )}
            </div>
            {errors.slug && (
              <p className="text-sm text-destructive">{errors.slug.message}</p>
            )}
            {slugAvailable === false && (
              <p className="text-sm text-destructive">
                This slug is already taken
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              Your organization URL:{" "}
              <span className="font-mono">
                {slugValue || organization.slug}.brokerhub.com
              </span>
            </p>
          </div>

          {!isReadOnly && (
            <Button
              type="submit"
              disabled={saving || !isDirty || slugAvailable === false}
            >
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
