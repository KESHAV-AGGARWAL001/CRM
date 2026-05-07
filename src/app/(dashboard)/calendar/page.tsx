import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { CalendarView } from "@/components/calendar/calendar-view";

export default async function CalendarPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  let query = supabase
    .from("follow_up_reminders")
    .select(`
      *,
      leads(id, name, phone, stage),
      agents!inner(id, profile_id, profiles(full_name))
    `)
    .gte("reminder_date", startDate.toISOString())
    .lte("reminder_date", endDate.toISOString());

  if (profile?.role === "agent") {
    const { data: agent } = await supabase
      .from("agents")
      .select("id")
      .eq("profile_id", user.id)
      .single();
    if (agent) {
      query = query.eq("agent_id", agent.id);
    }
  }

  const { data: reminders } = await query.order("reminder_date");

  const { data: leads } = await supabase
    .from("leads")
    .select("id, name, phone")
    .not("stage", "in", '("converted","lost")')
    .order("name");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calendar"
        description="Manage follow-ups and scheduled activities"
      />
      <CalendarView initialReminders={reminders || []} leads={leads || []} />
    </div>
  );
}
