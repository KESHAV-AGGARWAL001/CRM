"use client";

import { createContext, useContext, ReactNode } from "react";
import type {
  Organization,
  SubscriptionPlan,
  Subscription,
} from "@/lib/types/organization";

interface OrgContextValue {
  organization: Organization;
  subscription: Subscription & { subscription_plans: SubscriptionPlan };
  orgRole: "owner" | "admin" | "agent";
  isOwner: boolean;
  isOrgAdmin: boolean;
  canWhiteLabel: boolean;
}

const OrgContext = createContext<OrgContextValue | null>(null);

export function OrganizationProvider({
  children,
  organization,
  subscription,
  orgRole,
}: {
  children: ReactNode;
  organization: Organization;
  subscription: Subscription & { subscription_plans: SubscriptionPlan };
  orgRole: "owner" | "admin" | "agent";
}) {
  const value: OrgContextValue = {
    organization,
    subscription,
    orgRole,
    isOwner: orgRole === "owner",
    isOrgAdmin: orgRole === "owner" || orgRole === "admin",
    canWhiteLabel:
      subscription.subscription_plans.features?.white_label === true,
  };

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}

export function useOrganization() {
  const context = useContext(OrgContext);
  if (!context) {
    throw new Error("useOrganization must be used within OrganizationProvider");
  }
  return context;
}
