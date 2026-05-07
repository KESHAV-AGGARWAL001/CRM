import { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

type Resource = "leads" | "agents" | "storage";

interface LimitCheckResult {
  allowed: boolean;
  current: number;
  limit: number;
  resource: Resource;
}

export async function checkPlanLimit(
  supabase: SupabaseClient<Database>,
  orgId: string,
  resource: Resource,
  additionalCount: number = 1
): Promise<LimitCheckResult> {
  // Get org's subscription and plan
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*, subscription_plans(*)")
    .eq("organization_id", orgId)
    .single();

  if (!subscription || !subscription.subscription_plans) {
    return { allowed: false, current: 0, limit: 0, resource };
  }

  const plan = subscription.subscription_plans;
  let current = 0;
  let limit = 0;

  switch (resource) {
    case "leads": {
      limit = plan.max_leads;
      const { count } = await supabase
        .from("leads")
        .select("*", { count: "exact", head: true })
        .eq("organization_id", orgId);
      current = count ?? 0;
      break;
    }
    case "agents": {
      limit = plan.max_agents;
      const { count } = await supabase
        .from("agents")
        .select("*", { count: "exact", head: true })
        .eq("organization_id", orgId);
      current = count ?? 0;
      break;
    }
    case "storage": {
      limit = plan.max_storage_mb;
      const { data: docs } = await supabase
        .from("documents")
        .select("file_size")
        .eq("organization_id", orgId);
      const totalBytes = (docs ?? []).reduce((sum, d) => sum + (d.file_size ?? 0), 0);
      current = Math.round(totalBytes / (1024 * 1024)); // Convert to MB
      break;
    }
  }

  // -1 means unlimited
  if (limit === -1) {
    return { allowed: true, current, limit: -1, resource };
  }

  return {
    allowed: current + additionalCount <= limit,
    current,
    limit,
    resource,
  };
}

export function formatLimit(limit: number): string {
  if (limit === -1) return "Unlimited";
  return limit.toLocaleString("en-IN");
}

export function getUsagePercentage(current: number, limit: number): number {
  if (limit === -1) return 0;
  if (limit === 0) return 100;
  return Math.round((current / limit) * 100);
}
