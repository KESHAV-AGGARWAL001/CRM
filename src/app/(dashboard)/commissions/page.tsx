import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { CommissionDashboard } from "@/components/commissions/commission-dashboard";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function CommissionsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  let query = supabase
    .from("commissions")
    .select(`
      *,
      leads(name, phone, property_type),
      agents!inner(id, profile_id, profiles(full_name, email))
    `)
    .order("created_at", { ascending: false });

  if (profile?.role === "agent") {
    const { data: agent } = await supabase
      .from("agents")
      .select("id")
      .eq("profile_id", user.id)
      .single();
    if (agent) {
      query = query.eq("agent_id", agent.id);
    }
  }

  const { data: commissions } = await query;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commissions"
        description="Track deal commissions and payments"
      >
        {profile?.role === "admin" && (
          <Link href="/commissions/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Commission
            </Button>
          </Link>
        )}
      </PageHeader>
      <CommissionDashboard
        commissions={commissions || []}
        isAdmin={profile?.role === "admin"}
      />
    </div>
  );
}
