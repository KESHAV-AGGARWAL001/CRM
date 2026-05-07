"use client";

import { useOrganization } from "@/providers/organization-provider";

export function useOrgAccess() {
  const org = useOrganization();

  const canAccessFeature = (
    feature: "white_label" | "api_access" | "priority_support"
  ) => {
    return org.subscription.subscription_plans.features?.[feature] === true;
  };

  const getPlanName = () => org.subscription.subscription_plans.name;
  const getPlanSlug = () => org.subscription.subscription_plans.slug;

  const isUnlimited = (
    resource: "max_agents" | "max_leads" | "max_storage_mb"
  ) => {
    return org.subscription.subscription_plans[resource] === -1;
  };

  const getLimit = (
    resource: "max_agents" | "max_leads" | "max_storage_mb"
  ) => {
    return org.subscription.subscription_plans[resource];
  };

  return {
    ...org,
    canAccessFeature,
    getPlanName,
    getPlanSlug,
    isUnlimited,
    getLimit,
  };
}
