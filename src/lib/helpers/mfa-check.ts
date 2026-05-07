import type { SupabaseClient } from "@supabase/supabase-js";

export async function requireMfaVerification(supabase: SupabaseClient) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { required: false, factorId: null };

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const verifiedFactor = factors?.totp?.find((f) => f.status === "verified");

  if (!verifiedFactor) return { required: false, factorId: null };

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") return { required: false, factorId: verifiedFactor.id };

  return { required: true, factorId: verifiedFactor.id };
}
