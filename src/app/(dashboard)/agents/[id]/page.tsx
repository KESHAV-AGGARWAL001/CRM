import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { AgentCard } from "@/components/agents/agent-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LeadStageBadge } from "@/components/leads/lead-stage-badge";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function AgentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const { data: agent } = await supabase
    .from("agents")
    .select("*, profiles(full_name, email, phone, avatar_url, is_active)")
    .eq("id", params.id)
    .single();

  if (!agent) {
    notFound();
  }

  const { data: leads } = await supabase
    .from("leads")
    .select("id, name, stage, property_type, created_at")
    .eq("assigned_agent_id", params.id)
    .order("created_at", { ascending: false })
    .limit(20);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", (await supabase.auth.getUser()).data.user!.id)
    .single();

  const isAdmin = profile?.role === "admin";

  return (
    <div className="space-y-6">
      <PageHeader
        title={(agent.profiles as { full_name: string }).full_name}
        description="Agent profile and assigned leads"
      >
        {isAdmin && (
          <Link href={`/agents/${params.id}/edit`}>
            <Button variant="outline">
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </Link>
        )}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <AgentCard agent={agent as any} />

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>
                Assigned Leads ({leads?.length ?? 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {leads && leads.length > 0 ? (
                <div className="space-y-3">
                  {leads.map((lead) => (
                    <Link
                      key={lead.id}
                      href={`/leads/${lead.id}`}
                      className="flex items-center justify-between rounded-md border p-3 hover:bg-accent transition-colors"
                    >
                      <div>
                        <p className="font-medium">{lead.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(lead.created_at)}
                        </p>
                      </div>
                      <LeadStageBadge stage={lead.stage} />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No leads assigned yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
