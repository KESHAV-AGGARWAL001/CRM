import { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

export async function getOrganizationId(
  supabase: SupabaseClient<Database>
): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id")
    .eq("profile_id", user.id)
    .eq("is_active", true)
    .limit(1)
    .single();

  return membership?.organization_id ?? null;
}

export async function getOrgMembership(
  supabase: SupabaseClient<Database>
): Promise<{
  orgId: string;
  orgRole: "owner" | "admin" | "agent";
} | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id, role")
    .eq("profile_id", user.id)
    .eq("is_active", true)
    .limit(1)
    .single();

  if (!membership) return null;

  return {
    orgId: membership.organization_id,
    orgRole: membership.role as "owner" | "admin" | "agent",
  };
}

export async function getUserOrganizations(
  supabase: SupabaseClient<Database>
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data: memberships } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations(id, name, slug, logo_url, is_active)")
    .eq("profile_id", user.id)
    .eq("is_active", true);

  return memberships ?? [];
}
