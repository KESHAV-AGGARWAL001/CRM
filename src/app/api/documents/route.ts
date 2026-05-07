import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { checkPlanLimit } from "@/lib/helpers/plan-limits";
import { applyRateLimit, RATE_LIMIT_READ, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`docs:get:${user.id}`, RATE_LIMIT_READ);
  if (rl) return rl;

  const { searchParams } = new URL(request.url);
  const lead_id = searchParams.get("lead_id");
  const property_id = searchParams.get("property_id");

  let query = supabase
    .from("documents")
    .select("*, profiles!uploaded_by(full_name, email)")
    .eq("organization_id", orgId)
    .order("created_at", { ascending: false });

  if (lead_id) query = query.eq("lead_id", lead_id);
  if (property_id) query = query.eq("property_id", property_id);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`docs:post:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const formData = await request.formData();
  const file = formData.get("file") as File;
  const lead_id = formData.get("lead_id") as string | null;
  const property_id = formData.get("property_id") as string | null;
  const category = (formData.get("category") as string) || "other";
  const name = (formData.get("name") as string) || file.name;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "File size exceeds 25MB limit" }, { status: 400 });
  }

  const ALLOWED_TYPES = [
    "application/pdf",
    "image/jpeg", "image/png", "image/gif", "image/webp",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain", "text/csv",
  ];
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "File type not allowed" }, { status: 400 });
  }

  // Check storage plan limit
  const storageLimitCheck = await checkPlanLimit(supabase, orgId, "storage");
  if (!storageLimitCheck.allowed) {
    return NextResponse.json({ error: "Storage limit reached" }, { status: 403 });
  }

  const fileExt = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "bin";
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `${orgId}/${user.id}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(filePath, file);

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: urlData } = supabase.storage
    .from("documents")
    .getPublicUrl(filePath);

  const { data, error } = await supabase
    .from("documents")
    .insert({
      name,
      file_url: urlData.publicUrl,
      file_type: file.type,
      file_size: file.size,
      category,
      lead_id: lead_id || null,
      property_id: property_id || null,
      uploaded_by: user.id,
      organization_id: orgId,
    })
    .select("*, profiles!uploaded_by(full_name, email)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
