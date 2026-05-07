import type { SupabaseClient } from "@supabase/supabase-js";

interface DuplicateMatch {
  id: string;
  name: string;
  phone: string | null;
  stage: string;
}

interface DuplicateResult {
  hasDuplicates: boolean;
  matches: DuplicateMatch[];
}

export async function checkDuplicates(
  supabase: SupabaseClient,
  orgId: string,
  phone?: string,
  email?: string
): Promise<DuplicateResult> {
  if (!phone && !email) return { hasDuplicates: false, matches: [] };

  const conditions: string[] = [];
  if (phone) conditions.push(`phone.eq.${phone}`);
  if (email) conditions.push(`email.eq.${email}`);

  const { data } = await supabase
    .from("leads")
    .select("id, name, phone, stage")
    .or(conditions.join(","))
    .limit(5);

  const matches = data ?? [];
  return { hasDuplicates: matches.length > 0, matches };
}
