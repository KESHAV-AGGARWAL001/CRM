import { LeadForm } from "@/components/leads/lead-form";
import { PageHeader } from "@/components/shared/page-header";

export default function NewLeadPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add New Lead"
        description="Create a new property lead"
      />
      <div className="mx-auto max-w-2xl">
        <LeadForm />
      </div>
    </div>
  );
}
