import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

interface AuthResult {
  user: { id: string; email?: string };
  profile: Database["public"]["Tables"]["profiles"]["Row"];
  orgId: string;
  orgRole: "owner" | "admin" | "agent";
  supabase: SupabaseClient<Database>;
}

export async function authenticateAndGetOrg(): Promise<
  { success: true; data: AuthResult } | { success: false; response: NextResponse }
> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return {
      success: false,
      response: NextResponse.json({ error: "Profile not found" }, { status: 401 }),
    };
  }

  // Super admin can access any org (they'll specify via header or param)
  if (profile.role === "super_admin") {
    return {
      success: true,
      data: {
        user,
        profile,
        orgId: profile.organization_id || "",
        orgRole: "owner",
        supabase,
      },
    };
  }

  // Get org membership
  const { data: membership } = await supabase
    .from("organization_members")
    .select("organization_id, role")
    .eq("profile_id", user.id)
    .eq("is_active", true)
    .limit(1)
    .single();

  if (!membership) {
    return {
      success: false,
      response: NextResponse.json({ error: "No organization membership" }, { status: 403 }),
    };
  }

  return {
    success: true,
    data: {
      user,
      profile,
      orgId: membership.organization_id,
      orgRole: membership.role as "owner" | "admin" | "agent",
      supabase,
    },
  };
}
