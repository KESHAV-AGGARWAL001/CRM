import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit, RATE_LIMIT_READ } from "@/lib/helpers/with-rate-limit";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { orgId } = auth.data;
  const { id } = await params;

  const rl = applyRateLimit(`usage:${auth.data.user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  if (id !== orgId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminClient();

  // Get subscription with plan limits
  const { data: subscription } = await admin
    .from("subscriptions")
    .select("*, subscription_plans(*)")
    .eq("organization_id", orgId)
    .single();

  if (!subscription || !subscription.subscription_plans) {
    return NextResponse.json(
      { error: "No subscription found" },
      { status: 404 }
    );
  }

  const plan = subscription.subscription_plans;

  // Count agents (active organization members with role agent or admin, excluding owner)
  const { count: agentCount } = await admin
    .from("organization_members")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", orgId)
    .eq("is_active", true);

  // Count leads
  const { count: leadCount } = await admin
    .from("leads")
    .select("id", { count: "exact", head: true })
    .eq("organization_id", orgId);

  // Calculate storage from documents (sum of file_size)
  const { data: storageData } = await admin
    .from("documents")
    .select("file_size")
    .eq("organization_id", orgId);

  const storageBytes = storageData?.reduce(
    (sum, doc) => sum + (doc.file_size || 0),
    0
  ) ?? 0;
  const storageMB = Math.round(storageBytes / (1024 * 1024));

  const agents = {
    current: agentCount ?? 0,
    limit: plan.max_agents,
    percentage: plan.max_agents > 0
      ? Math.round(((agentCount ?? 0) / plan.max_agents) * 100)
      : 0,
  };

  const leads = {
    current: leadCount ?? 0,
    limit: plan.max_leads,
    percentage: plan.max_leads > 0
      ? Math.round(((leadCount ?? 0) / plan.max_leads) * 100)
      : 0,
  };

  const storage = {
    current: storageMB,
    limit: plan.max_storage_mb,
    unit: "MB" as const,
    percentage: plan.max_storage_mb > 0
      ? Math.round((storageMB / plan.max_storage_mb) * 100)
      : 0,
  };

  return NextResponse.json({ agents, leads, storage });
}
