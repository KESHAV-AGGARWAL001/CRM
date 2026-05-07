import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { LeadImport } from "@/components/leads/lead-import";

export default async function ImportLeadsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/leads");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Import Leads"
        description="Upload a CSV file to bulk import leads"
      />
      <LeadImport />
    </div>
  );
}
