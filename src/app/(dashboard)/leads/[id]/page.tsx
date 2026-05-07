import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { LeadDetailCard } from "@/components/leads/lead-detail-card";
import { LeadStageHistory } from "@/components/leads/lead-stage-history";
import { LeadAssignmentSelect } from "@/components/leads/lead-assignment-select";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { LeadScoreBadge } from "@/components/leads/lead-score-badge";
import { LeadMetadataSection } from "@/components/leads/lead-metadata-section";

export default async function LeadDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const { data: lead } = await supabase
    .from("leads")
    .select("*, agents(id, profile_id, profiles(full_name, email, avatar_url))")
    .eq("id", params.id)
    .single();

  if (!lead) {
    notFound();
  }

  const { data: stageHistory } = await supabase
    .from("lead_stage_history")
    .select("*, profiles(full_name)")
    .eq("lead_id", params.id)
    .order("changed_at", { ascending: false });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", (await supabase.auth.getUser()).data.user!.id)
    .single();

  const isAdmin = profile?.role === "admin";

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            {lead.name}
            <LeadScoreBadge lead={lead} />
          </span>
        }
        description="Lead details and history"
      >
        <Link href={`/leads/${params.id}/edit`}>
          <Button variant="outline">
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <LeadDetailCard lead={lead} />

          <Card>
            <CardHeader>
              <CardTitle>Stage History</CardTitle>
            </CardHeader>
            <CardContent>
              <LeadStageHistory history={stageHistory ?? []} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {isAdmin && (
            <Card>
              <CardHeader>
                <CardTitle>Assignment</CardTitle>
              </CardHeader>
              <CardContent>
                <LeadAssignmentSelect
                  leadId={lead.id}
                  currentAgentId={lead.assigned_agent_id}
                />
              </CardContent>
            </Card>
          )}

          <LeadMetadataSection leadId={lead.id} metadata={lead.metadata ?? null} />

          {lead.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {lead.notes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
