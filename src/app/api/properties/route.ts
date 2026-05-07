import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createPropertySchema } from "@/lib/validations/property";
import { sanitizeSearchInput } from "@/lib/helpers/sanitize";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`props:get:${user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const status = searchParams.get("status");
  const listing_type = searchParams.get("listing_type");
  const property_type = searchParams.get("property_type");
  const city = searchParams.get("city");
  const search = searchParams.get("search");
  const min_price = searchParams.get("min_price");
  const max_price = searchParams.get("max_price");

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("properties")
    .select("*, profiles!listed_by(full_name, email, avatar_url)", { count: "exact" })
    .eq("organization_id", orgId);

  if (status) query = query.eq("status", status);
  if (listing_type) query = query.eq("listing_type", listing_type);
  if (property_type) query = query.eq("property_type", property_type);
  if (city) query = query.ilike("city", `%${sanitizeSearchInput(city)}%`);
  if (min_price) query = query.gte("price", parseFloat(min_price));
  if (max_price) query = query.lte("price", parseFloat(max_price));
  if (search) {
    const s = sanitizeSearchInput(search);
    query = query.or(`title.ilike.%${s}%,address.ilike.%${s}%,city.ilike.%${s}%`);
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    properties: data,
    total: count,
    page,
    limit,
    totalPages: Math.ceil((count || 0) / limit),
  });
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`props:post:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const body = await request.json();
  const result = createPropertySchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: result.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("properties")
    .insert({ ...result.data, listed_by: user.id, organization_id: orgId })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
