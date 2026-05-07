import { PageHeader } from "@/components/shared/page-header";
import { PropertyForm } from "@/components/properties/property-form";

export default function NewPropertyPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Add Property"
        description="Create a new property listing"
      />
      <PropertyForm />
    </div>
  );
}
