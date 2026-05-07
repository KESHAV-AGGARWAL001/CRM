import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { PropertyDetailCard } from "@/components/properties/property-detail-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Pencil } from "lucide-react";

export default async function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: property } = await supabase
    .from("properties")
    .select("*, profiles!listed_by(full_name, email, avatar_url)")
    .eq("id", id)
    .single();

  if (!property) notFound();

  const { data: documents } = await supabase
    .from("documents")
    .select("*, profiles!uploaded_by(full_name, email)")
    .eq("property_id", id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader title={property.title} description={property.address}>
        <Link href={`/properties/${id}/edit`}>
          <Button variant="outline">
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </Link>
      </PageHeader>
      <PropertyDetailCard property={property} documents={documents || []} />
    </div>
  );
}
