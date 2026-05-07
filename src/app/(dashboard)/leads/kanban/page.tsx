import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, List } from "lucide-react";

export default async function KanbanPage() {
  const supabase = await createClient();

  const { data: leads } = await supabase
    .from("leads")
    .select("*, agents(id, profiles(full_name, avatar_url))")
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kanban Board"
        description="Drag and drop leads across pipeline stages"
      >
        <Link href="/leads">
          <Button variant="outline">
            <List className="mr-2 h-4 w-4" />
            Table View
          </Button>
        </Link>
        <Link href="/leads/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Lead
          </Button>
        </Link>
      </PageHeader>
      <KanbanBoard initialLeads={leads ?? []} />
    </div>
  );
}
