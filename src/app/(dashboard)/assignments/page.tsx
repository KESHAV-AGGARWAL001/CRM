import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { AssignmentTable } from "@/components/assignments/assignment-table";

export default async function AssignmentsPage() {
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

  const { data: assignments } = await supabase
    .from("lead_assignments")
    .select(
      "*, leads(name), agents(profiles(full_name))"
    )
    .order("assigned_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments"
        description="View lead assignment history"
      />
      <AssignmentTable assignments={assignments ?? []} />
    </div>
  );
}
