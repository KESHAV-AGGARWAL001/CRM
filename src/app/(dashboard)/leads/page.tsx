import { createClient } from "@/lib/supabase/server";
import { LeadTable } from "@/components/leads/lead-table";
import { PageHeader } from "@/components/shared/page-header";
import { RealtimeRefresh } from "@/components/shared/realtime-refresh";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function LeadsPage() {
  const supabase = await createClient();

  const { data: leads } = await supabase
    .from("leads")
    .select("*, agents(id, profiles(full_name, email, avatar_url))")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <RealtimeRefresh table="leads" event="*" />
      <PageHeader
        title="Leads"
        description="Manage and track all your property leads"
      >
        <Link href="/leads/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Lead
          </Button>
        </Link>
      </PageHeader>
      <LeadTable leads={leads ?? []} />
    </div>
  );
}
