"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Loader2,
  Upload,
  Trash2,
  ImageIcon,
  Lock,
} from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useOrganization } from "@/providers/organization-provider";
import type { Organization } from "@/lib/types/organization";

interface BrandingFormProps {
  organization: Organization;
}

export function BrandingForm({ organization }: BrandingFormProps) {
  const router = useRouter();
  const { canWhiteLabel, isOrgAdmin } = useOrganization();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [logoUrl, setLogoUrl] = useState(organization.logo_url);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [removingLogo, setRemovingLogo] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const [brandPrimary, setBrandPrimary] = useState(
    organization.brand_primary ?? ""
  );
  const [brandSecondary, setBrandSecondary] = useState(
    organization.brand_secondary ?? ""
  );
  const [savingColors, setSavingColors] = useState(false);

  const handleFileUpload = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error("File size must be less than 2MB");
        return;
      }

      setUploadingLogo(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(
          `/api/organizations/${organization.id}/logo`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to upload logo");
        }

        const data = await res.json();
        setLogoUrl(data.logo_url);
        toast.success("Logo uploaded successfully");
        router.refresh();
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to upload logo"
        );
      } finally {
        setUploadingLogo(false);
      }
    },
    [organization.id, router]
  );

  async function handleRemoveLogo() {
    setRemovingLogo(true);
    try {
      const res = await fetch(
        `/api/organizations/${organization.id}/logo`,
        { method: "DELETE" }
      );

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to remove logo");
      }

      setLogoUrl(null);
      toast.success("Logo removed");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to remove logo"
      );
    } finally {
      setRemovingLogo(false);
    }
  }

  async function handleSaveColors() {
    setSavingColors(true);
    try {
      const res = await fetch(`/api/organizations/${organization.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand_primary: brandPrimary || null,
          brand_secondary: brandSecondary || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to update");
      }

      toast.success("Brand colors updated");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update brand colors"
      );
    } finally {
      setSavingColors(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
    // Reset input so re-uploading same file works
    e.target.value = "";
  }

  // Helper to create a CSS color from HSL string
  function hslToStyle(hsl: string): string {
    if (!hsl) return "transparent";
    return `hsl(${hsl})`;
  }

  if (!canWhiteLabel) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CardTitle>Branding</CardTitle>
            <Badge variant="secondary">
              <Lock className="mr-1 h-3 w-3" />
              Pro
            </Badge>
          </div>
          <CardDescription>
            Customize your organization&apos;s branding with a custom logo and
            colors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-dashed p-8 text-center">
            <Lock className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <h3 className="mb-1 font-semibold">
              Upgrade to unlock white-label branding
            </h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Custom logos, brand colors, and white-label features are available
              on the Pro plan and above.
            </p>
            <Button variant="default" asChild>
              <a href="/settings?tab=billing">Upgrade Plan</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Logo Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Organization Logo</CardTitle>
          <CardDescription>
            Upload a logo for your organization. Max 2MB, image files only.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
              dragOver
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25"
            } ${!isOrgAdmin ? "pointer-events-none opacity-60" : "cursor-pointer"}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => isOrgAdmin && fileInputRef.current?.click()}
          >
            {logoUrl ? (
              <div className="flex flex-col items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoUrl}
                  alt="Organization logo"
                  className="h-24 w-24 rounded-lg object-contain"
                />
                <p className="text-sm text-muted-foreground">
                  Click or drag to replace
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                {uploadingLogo ? (
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                ) : (
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                )}
                <div className="text-center">
                  <p className="text-sm font-medium">
                    <Upload className="mr-1 inline h-4 w-4" />
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PNG, JPG, SVG up to 2MB
                  </p>
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
              disabled={!isOrgAdmin || uploadingLogo}
            />
          </div>

          {logoUrl && isOrgAdmin && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRemoveLogo}
              disabled={removingLogo}
            >
              {removingLogo ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              Remove Logo
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Brand Colors */}
      <Card>
        <CardHeader>
          <CardTitle>Brand Colors</CardTitle>
          <CardDescription>
            Set your primary and secondary brand colors using HSL values (e.g.,
            &quot;222.2 47.4% 11.2%&quot;)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="brandPrimary">Primary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="brandPrimary"
                  value={brandPrimary}
                  onChange={(e) => setBrandPrimary(e.target.value)}
                  placeholder="222.2 47.4% 11.2%"
                  disabled={!isOrgAdmin}
                />
                <div
                  className="h-10 w-10 shrink-0 rounded-md border"
                  style={{ backgroundColor: hslToStyle(brandPrimary) }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="brandSecondary">Secondary Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="brandSecondary"
                  value={brandSecondary}
                  onChange={(e) => setBrandSecondary(e.target.value)}
                  placeholder="210 40% 96.1%"
                  disabled={!isOrgAdmin}
                />
                <div
                  className="h-10 w-10 shrink-0 rounded-md border"
                  style={{ backgroundColor: hslToStyle(brandSecondary) }}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Live Preview */}
          <div>
            <Label className="mb-2 block text-sm font-medium">
              Live Preview
            </Label>
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="h-8 w-8 rounded"
                  style={{ backgroundColor: hslToStyle(brandPrimary) }}
                />
                <div>
                  <p
                    className="font-semibold"
                    style={{ color: hslToStyle(brandPrimary) }}
                  >
                    {organization.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Organization preview
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <div
                  className="rounded px-3 py-1.5 text-xs font-medium text-white"
                  style={{ backgroundColor: hslToStyle(brandPrimary) }}
                >
                  Primary Button
                </div>
                <div
                  className="rounded px-3 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: hslToStyle(brandSecondary),
                    color: hslToStyle(brandPrimary),
                  }}
                >
                  Secondary Button
                </div>
              </div>
            </div>
          </div>

          {isOrgAdmin && (
            <Button
              onClick={handleSaveColors}
              disabled={savingColors}
            >
              {savingColors && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Colors
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
