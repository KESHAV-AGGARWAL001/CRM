import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { OrganizationProvider } from "@/providers/organization-provider";
import { generateBrandCSS } from "@/lib/helpers/branding";
import { TrialBanner } from "@/components/shared/trial-banner";
import { PaymentFailedBanner } from "@/components/shared/payment-failed-banner";
import { TrialExpiredModal } from "@/components/shared/trial-expired-modal";
import { DashboardClientFeatures } from "@/components/shared/dashboard-client-features";
import { HelpButton } from "@/components/shared/help-button";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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

  // Fetch org membership for the current user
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

  // Fetch organization details
  const { data: organization } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", membership.organization_id)
    .single();

  if (!organization) {
    redirect("/onboarding");
  }

  // Fetch subscription with plan details
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*, subscription_plans(*)")
    .eq("organization_id", membership.organization_id)
    .single();

  if (!subscription) {
    redirect("/onboarding");
  }

  // Apply brand CSS overrides only if the plan supports white-labeling
  const canWhiteLabel =
    subscription?.subscription_plans?.features?.white_label === true;
  const brandStyle = canWhiteLabel
    ? generateBrandCSS(organization.brand_primary, organization.brand_secondary)
    : {};

  return (
    <OrganizationProvider
      organization={organization}
      subscription={subscription}
      orgRole={membership.role}
    >
      <div className="flex h-screen overflow-hidden" style={brandStyle}>
        <Sidebar
          userRole={membership.role}
          userName={profile.full_name}
          userEmail={profile.email}
          orgName={organization.name}
          orgLogo={organization.logo_url}
          planSlug={subscription.subscription_plans.slug}
        />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Topbar
            userName={profile.full_name}
            userEmail={profile.email}
            avatarUrl={profile.avatar_url}
            orgName={organization.name}
          />
          <TrialBanner
            trialEndsAt={subscription.current_period_end}
            status={subscription.status}
          />
          <PaymentFailedBanner status={subscription.status} />
          <TrialExpiredModal
            open={
              subscription.status === "trialing" &&
              !!subscription.current_period_end &&
              new Date(subscription.current_period_end) < new Date() &&
              !subscription.razorpay_subscription_id
            }
          />
          <DashboardClientFeatures
            emailConfirmedAt={user.email_confirmed_at ?? null}
            userEmail={user.email ?? ""}
          />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
          <HelpButton />
        </div>
      </div>
    </OrganizationProvider>
  );
}
