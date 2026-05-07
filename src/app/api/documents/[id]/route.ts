import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { applyRateLimit, RATE_LIMIT_WRITE } from "@/lib/helpers/with-rate-limit";

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, profile, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`doc:del:${user.id}`, RATE_LIMIT_WRITE);
  if (rl) return rl;

  const { data: doc } = await supabase
    .from("documents")
    .select("file_url, uploaded_by")
    .eq("id", id)
    .eq("organization_id", orgId)
    .single();

  if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (!["owner", "admin"].includes(orgRole) && doc.uploaded_by !== user.id) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  // Storage path cleanup uses org-scoped path
  const urlParts = doc.file_url.split("/documents/");
  if (urlParts[1]) {
    await supabase.storage.from("documents").remove([urlParts[1]]);
  }

  const { error } = await supabase
    .from("documents")
    .delete()
    .eq("id", id)
    .eq("organization_id", orgId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
