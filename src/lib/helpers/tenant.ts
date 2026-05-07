import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

interface TenantInfo {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  logo_url: string | null;
  brand_primary: string | null;
  brand_secondary: string | null;
}

const tenantCache = new Map<
  string,
  { data: TenantInfo | null; timestamp: number }
>();
const CACHE_TTL = 60_000; // 60 seconds

export async function resolveTenant(
  slug: string
): Promise<TenantInfo | null> {
  // Check cache
  const cached = tenantCache.get(slug);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  // Query using service-role client (middleware can't use cookie-based client)
  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  const { data } = await supabase
    .from("organizations")
    .select(
      "id, name, slug, is_active, logo_url, brand_primary, brand_secondary"
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  const tenantInfo = data as TenantInfo | null;

  // Cache the result
  tenantCache.set(slug, { data: tenantInfo, timestamp: Date.now() });

  return tenantInfo;
}

export function clearTenantCache(slug?: string) {
  if (slug) {
    tenantCache.delete(slug);
  } else {
    tenantCache.clear();
  }
}
