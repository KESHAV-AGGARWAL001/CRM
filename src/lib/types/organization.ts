export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  brand_primary: string | null;
  brand_secondary: string | null;
  owner_id: string | null;
  is_active: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface OrganizationMember {
  id: string;
  organization_id: string;
  profile_id: string;
  role: "owner" | "admin" | "agent";
  invited_by: string | null;
  joined_at: string;
  is_active: boolean;
  created_at: string;
}

export interface OrganizationMemberWithProfile extends OrganizationMember {
  profiles: {
    full_name: string;
    email: string;
    avatar_url: string | null;
  };
}

export interface OrganizationInvitation {
  id: string;
  organization_id: string;
  email: string;
  role: "admin" | "agent";
  token: string;
  invited_by: string;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: "free" | "pro" | "enterprise";
  price_monthly: number;
  price_yearly: number;
  max_agents: number;
  max_leads: number;
  max_storage_mb: number;
  features: {
    white_label: boolean;
    api_access: boolean;
    priority_support: boolean;
  };
  razorpay_plan_id_monthly: string | null;
  razorpay_plan_id_yearly: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  organization_id: string;
  plan_id: string;
  status: "trialing" | "active" | "past_due" | "cancelled" | "expired";
  billing_cycle: "monthly" | "yearly" | null;
  razorpay_subscription_id: string | null;
  razorpay_customer_id: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  trial_ends_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionWithPlan extends Subscription {
  subscription_plans: SubscriptionPlan;
}

export interface OrganizationWithSubscription extends Organization {
  subscriptions: SubscriptionWithPlan | null;
}

export type OrgRole = "owner" | "admin" | "agent";
export type UserRole = "super_admin" | "owner" | "admin" | "agent";
