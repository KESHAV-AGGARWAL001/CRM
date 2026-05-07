import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { AgentForm } from "@/components/agents/agent-form";
import { PageHeader } from "@/components/shared/page-header";

export default async function EditAgentPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user!.id)
    .single();

  if (profile?.role !== "admin") {
    notFound();
  }

  const { data: agent } = await supabase
    .from("agents")
    .select("*, profiles(full_name, email, phone, avatar_url, is_active)")
    .eq("id", params.id)
    .single();

  if (!agent) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit: ${(agent.profiles as { full_name: string }).full_name}`}
        description="Update agent information"
      />
      <div className="mx-auto max-w-2xl">
        <AgentForm initialData={agent} agentId={params.id} />
      </div>
    </div>
  );
}
