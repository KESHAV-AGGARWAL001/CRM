import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { applyRateLimit, RATE_LIMIT_BULK } from "@/lib/helpers/with-rate-limit";

export async function GET(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, orgId, orgRole, supabase } = auth.data;

  const rl = applyRateLimit(`export:${user.id}`, RATE_LIMIT_BULK);
  if (rl) return rl;

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") || "csv";
  const stage = searchParams.get("stage");
  const source = searchParams.get("source");
  const property_type = searchParams.get("property_type");
  const date_from = searchParams.get("date_from");
  const date_to = searchParams.get("date_to");
  const agent_id = searchParams.get("agent_id");

  let query = supabase
    .from("leads")
    .select(`
      id, name, phone, email, source, property_type, budget_min, budget_max,
      preferred_location, stage, notes, created_at, updated_at,
      agents:assigned_agent_id(profiles(full_name))
    `)
    .eq("organization_id", orgId);

  if (orgRole === "agent") {
    const { data: agent } = await supabase
      .from("agents")
      .select("id")
      .eq("profile_id", user.id)
      .eq("organization_id", orgId)
      .single();
    if (agent) query = query.eq("assigned_agent_id", agent.id);
  } else if (agent_id) {
    query = query.eq("assigned_agent_id", agent_id);
  }

  if (stage) query = query.eq("stage", stage);
  if (source) query = query.eq("source", source);
  if (property_type) query = query.eq("property_type", property_type);
  if (date_from) query = query.gte("created_at", date_from);
  if (date_to) query = query.lte("created_at", `${date_to}T23:59:59`);

  const { data: leads, error } = await query.order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (format === "csv") {
    const csvHeaders = ["Name", "Phone", "Email", "Source", "Property Type", "Budget Min", "Budget Max", "Location", "Stage", "Agent", "Notes", "Created At"];
    const csvRows = (leads || []).map((lead) => {
      const agentData = lead.agents as Record<string, unknown> | null;
      const agentProfile = agentData?.profiles as Record<string, string> | null;
      return [
        `"${(lead.name || "").replace(/"/g, '""')}"`,
        lead.phone || "",
        lead.email || "",
        lead.source || "",
        lead.property_type || "",
        lead.budget_min?.toString() || "",
        lead.budget_max?.toString() || "",
        `"${(lead.preferred_location || "").replace(/"/g, '""')}"`,
        lead.stage || "",
        `"${(agentProfile?.full_name || "").replace(/"/g, '""')}"`,
        `"${(lead.notes || "").replace(/"/g, '""')}"`,
        lead.created_at ? new Date(lead.created_at).toLocaleDateString("en-IN") : "",
      ].join(",");
    });

    const csv = [csvHeaders.join(","), ...csvRows].join("\n");

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="leads-export-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  }

  return NextResponse.json(leads);
}
