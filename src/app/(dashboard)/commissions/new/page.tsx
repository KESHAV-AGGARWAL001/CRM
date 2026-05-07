import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { CommissionForm } from "@/components/commissions/commission-form";

export default async function NewCommissionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/commissions");

  const { data: leads } = await supabase
    .from("leads")
    .select("id, name, phone, property_type")
    .in("stage", ["converted", "booking"])
    .order("name");

  const { data: agents } = await supabase
    .from("agents")
    .select("id, profiles(full_name, email)")
    .order("created_at");

  return (
    <div className="space-y-6">
      <PageHeader title="Add Commission" description="Record a new deal commission" />
      <CommissionForm leads={leads || []} agents={agents || []} />
    </div>
  );
}
