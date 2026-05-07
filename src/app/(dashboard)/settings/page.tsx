import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { SettingsTabs } from "@/components/settings/settings-tabs";
import type { SubscriptionWithPlan } from "@/lib/types/organization";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  // Fetch org membership
  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id, role")
    .eq("profile_id", user.id)
    .eq("is_active", true)
    .limit(1)
    .single();

  if (!membership) {
    redirect("/onboarding");
  }

  // Fetch organization
  const { data: organization } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", membership.organization_id)
    .single();

  if (!organization) {
    redirect("/onboarding");
  }

  // Fetch subscription with plan
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*, subscription_plans(*)")
    .eq("organization_id", membership.organization_id)
    .single();

  if (!subscription) {
    redirect("/onboarding");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your account and organization settings"
      />
      <Suspense>
        <SettingsTabs
          profile={{
            id: profile.id,
            full_name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
          }}
          organization={organization}
          subscription={subscription as SubscriptionWithPlan}
          orgRole={membership.role as "owner" | "admin" | "agent"}
        />
      </Suspense>
    </div>
  );
}
