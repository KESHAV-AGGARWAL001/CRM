"use client";

import { useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  User,
  Building2,
  Palette,
  Users,
  CreditCard,
  Shield,
} from "lucide-react";
import { SettingsForm } from "./settings-form";
import { OrgSettingsForm } from "./org-settings-form";
import { BrandingForm } from "./branding-form";
import { TeamManagement } from "./team-management";
import { BillingSettings } from "./billing-settings";
import { TwoFactorSettings } from "./two-factor-settings";
import type {
  Organization,
  SubscriptionWithPlan,
} from "@/lib/types/organization";

interface SettingsTabsProps {
  profile: {
    id: string;
    full_name: string;
    email: string;
    phone: string | null;
  };
  organization: Organization;
  subscription: SubscriptionWithPlan;
  orgRole: "owner" | "admin" | "agent";
}

export function SettingsTabs({
  profile,
  organization,
  subscription,
  orgRole,
}: SettingsTabsProps) {
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get("tab") || "profile";

  const isAgent = orgRole === "agent";

  return (
    <Tabs defaultValue={defaultTab} className="space-y-6">
      <TabsList className="flex flex-wrap h-auto gap-1 p-1">
        <TabsTrigger value="profile" className="gap-1.5">
          <User className="h-4 w-4" />
          Profile
        </TabsTrigger>
        {!isAgent && (
          <TabsTrigger value="organization" className="gap-1.5">
            <Building2 className="h-4 w-4" />
            Organization
          </TabsTrigger>
        )}
        {!isAgent && (
          <TabsTrigger value="branding" className="gap-1.5">
            <Palette className="h-4 w-4" />
            Branding
          </TabsTrigger>
        )}
        <TabsTrigger value="security" className="gap-1.5">
          <Shield className="h-4 w-4" />
          Security
        </TabsTrigger>
        <TabsTrigger value="team" className="gap-1.5">
          <Users className="h-4 w-4" />
          Team
        </TabsTrigger>
        <TabsTrigger value="billing" className="gap-1.5">
          <CreditCard className="h-4 w-4" />
          Billing
        </TabsTrigger>
      </TabsList>

      {/* Profile Tab */}
      <TabsContent value="profile">
        <div className="mx-auto max-w-2xl">
          <SettingsForm profile={profile} />
        </div>
      </TabsContent>

      {/* Organization Tab (owner/admin only) */}
      {!isAgent && (
        <TabsContent value="organization">
          <div className="mx-auto max-w-2xl">
            <OrgSettingsForm organization={organization} orgRole={orgRole} />
          </div>
        </TabsContent>
      )}

      {/* Branding Tab (owner/admin only) */}
      {!isAgent && (
        <TabsContent value="branding">
          <div className="mx-auto max-w-2xl">
            <BrandingForm organization={organization} />
          </div>
        </TabsContent>
      )}

      {/* Security Tab */}
      <TabsContent value="security">
        <div className="mx-auto max-w-2xl">
          <TwoFactorSettings />
        </div>
      </TabsContent>

      {/* Team Tab */}
      <TabsContent value="team">
        <TeamManagement organizationId={organization.id} />
      </TabsContent>

      {/* Billing Tab */}
      <TabsContent value="billing">
        <div className="mx-auto max-w-3xl">
          <BillingSettings
            organizationId={organization.id}
            subscription={subscription}
          />
        </div>
      </TabsContent>
    </Tabs>
  );
}
