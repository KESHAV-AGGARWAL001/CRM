import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { MessageCenter } from "@/components/messages/message-center";

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  let msgQuery = supabase
    .from("messages")
    .select(`
      *,
      leads(name, phone),
      agents(id, profiles(full_name))
    `)
    .order("created_at", { ascending: false })
    .limit(100);

  if (profile?.role === "agent") {
    const { data: agent } = await supabase
      .from("agents")
      .select("id")
      .eq("profile_id", user.id)
      .single();
    if (agent) msgQuery = msgQuery.eq("agent_id", agent.id);
  }

  const { data: messages } = await msgQuery;

  const { data: templates } = await supabase
    .from("message_templates")
    .select("*")
    .eq("is_active", true)
    .order("name");

  let leadsQuery = supabase
    .from("leads")
    .select("id, name, phone, email, stage")
    .not("stage", "in", '("converted","lost")')
    .order("name");

  if (profile?.role === "agent") {
    const { data: agent } = await supabase
      .from("agents")
      .select("id")
      .eq("profile_id", user.id)
      .single();
    if (agent) leadsQuery = leadsQuery.eq("assigned_agent_id", agent.id);
  }

  const { data: leads } = await leadsQuery;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description="Send and track WhatsApp, SMS, and email communications"
      />
      <MessageCenter
        messages={messages || []}
        templates={templates || []}
        leads={leads || []}
        isAdmin={profile?.role === "admin"}
      />
    </div>
  );
}
