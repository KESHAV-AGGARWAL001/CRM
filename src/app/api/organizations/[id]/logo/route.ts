import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyRateLimit, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { orgId, orgRole } = auth.data;
  const { id } = await params;

  const rl = applyRateLimit(`logo:post:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (id !== orgId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (orgRole !== "owner" && orgRole !== "admin") {
    return NextResponse.json(
      { error: "Only owners and admins can upload the logo" },
      { status: 403 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json(
      { error: "No file provided" },
      { status: 400 }
    );
  }

  const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "File must be a JPEG, PNG, WebP, or SVG image" },
      { status: 400 }
    );
  }

  // Validate file size (2MB max)
  if (file.size > 2 * 1024 * 1024) {
    return NextResponse.json(
      { error: "File size must be less than 2MB" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const filePath = `${orgId}/logo`;

  // Upload to Supabase Storage
  const arrayBuffer = await file.arrayBuffer();
  const buffer = new Uint8Array(arrayBuffer);

  const { error: uploadError } = await admin.storage
    .from("org-assets")
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: uploadError.message },
      { status: 500 }
    );
  }

  // Get public URL
  const { data: publicUrlData } = admin.storage
    .from("org-assets")
    .getPublicUrl(filePath);

  const logoUrl = publicUrlData.publicUrl;

  // Update organization logo_url
  const { error: updateError } = await admin
    .from("organizations")
    .update({ logo_url: logoUrl })
    .eq("id", orgId);

  if (updateError) {
    return NextResponse.json(
      { error: updateError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ logo_url: logoUrl });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;

  const { orgId, orgRole } = auth.data;
  const { id } = await params;

  const rl = applyRateLimit(`logo:del:${auth.data.user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  if (id !== orgId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (orgRole !== "owner" && orgRole !== "admin") {
    return NextResponse.json(
      { error: "Only owners and admins can remove the logo" },
      { status: 403 }
    );
  }

  const admin = createAdminClient();
  const filePath = `${orgId}/logo`;

  // Delete from storage (ignore error if file doesn't exist)
  await admin.storage.from("org-assets").remove([filePath]);

  // Set org logo_url to null
  const { error } = await admin
    .from("organizations")
    .update({ logo_url: null })
    .eq("id", orgId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
