import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { AgentForm } from "@/components/agents/agent-form";
import { PageHeader } from "@/components/shared/page-header";

export default async function NewAgentPage() {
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

  return (
    <div className="space-y-6">
      <PageHeader title="Add Agent" description="Create a new agent account" />
      <div className="mx-auto max-w-2xl">
        <AgentForm />
      </div>
    </div>
  );
}
