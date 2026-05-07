import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { LeadForm } from "@/components/leads/lead-form";
import { PageHeader } from "@/components/shared/page-header";

export default async function EditLeadPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const { data: lead } = await supabase
    .from("leads")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!lead) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit: ${lead.name}`}
        description="Update lead information"
      />
      <div className="mx-auto max-w-2xl">
        <LeadForm initialData={lead} leadId={params.id} />
      </div>
    </div>
  );
}
