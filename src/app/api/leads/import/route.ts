import { NextRequest, NextResponse } from "next/server";
import { authenticateAndGetOrg } from "@/lib/helpers/api-auth";
import { checkPlanLimit } from "@/lib/helpers/plan-limits";
import { applyRateLimit, RATE_LIMIT_BULK } from "@/lib/helpers/with-rate-limit";

const VALID_SOURCES = ["referral", "website", "walk-in", "social_media", "property_portal", "newspaper", "other"];
const VALID_PROPERTY_TYPES = ["rent", "buy", "commercial"];

interface ImportLead {
  name: string;
  phone: string;
  email?: string;
  source?: string;
  property_type?: string;
  budget_min?: number;
  budget_max?: number;
  preferred_location?: string;
  notes?: string;
}

export async function POST(request: NextRequest) {
  const auth = await authenticateAndGetOrg();
  if (!auth.success) return auth.response;
  const { user, supabase, orgId, orgRole } = auth.data;

  const rl = applyRateLimit(`lead-import:${user.id}`, RATE_LIMIT_BULK);
  if (rl) return rl;

  if (!["owner", "admin"].includes(orgRole)) {
    return NextResponse.json({ error: "Only admins can import leads" }, { status: 403 });
  }

  const body = await request.json();
  const { leads } = body as { leads: ImportLead[] };

  if (!Array.isArray(leads) || leads.length === 0) {
    return NextResponse.json({ error: "No leads provided" }, { status: 400 });
  }

  if (leads.length > 500) {
    return NextResponse.json({ error: "Maximum 500 leads per import" }, { status: 400 });
  }

  // Check plan limit for bulk import
  const limitCheck = await checkPlanLimit(supabase, orgId, "leads", leads.length);
  if (!limitCheck.allowed) {
    return NextResponse.json(
      {
        error: "Plan limit reached",
        message: `Importing ${leads.length} leads would exceed your plan limit of ${limitCheck.limit}. You currently have ${limitCheck.current} leads.`,
        current: limitCheck.current,
        limit: limitCheck.limit,
      },
      { status: 403 }
    );
  }

  const errors: Array<{ row: number; errors: string[] }> = [];
  const validLeads: Array<Record<string, unknown>> = [];

  leads.forEach((lead, index) => {
    const rowErrors: string[] = [];

    if (!lead.name || lead.name.trim().length === 0) {
      rowErrors.push("Name is required");
    }
    if (!lead.phone || lead.phone.trim().length === 0) {
      rowErrors.push("Phone is required");
    }

    const source = lead.source?.toLowerCase().trim() || "other";
    if (!VALID_SOURCES.includes(source)) {
      rowErrors.push(`Invalid source: ${lead.source}. Valid: ${VALID_SOURCES.join(", ")}`);
    }

    const propertyType = lead.property_type?.toLowerCase().trim() || "buy";
    if (!VALID_PROPERTY_TYPES.includes(propertyType)) {
      rowErrors.push(`Invalid property type: ${lead.property_type}. Valid: ${VALID_PROPERTY_TYPES.join(", ")}`);
    }

    if (rowErrors.length > 0) {
      errors.push({ row: index + 1, errors: rowErrors });
    } else {
      validLeads.push({
        name: lead.name.trim(),
        phone: lead.phone.trim(),
        email: lead.email?.trim() || null,
        source,
        property_type: propertyType,
        budget_min: lead.budget_min ? Number(lead.budget_min) : null,
        budget_max: lead.budget_max ? Number(lead.budget_max) : null,
        preferred_location: lead.preferred_location?.trim() || null,
        notes: lead.notes?.trim() || null,
        stage: "new",
        created_by: user.id,
        organization_id: orgId,
      });
    }
  });

  let imported = 0;
  if (validLeads.length > 0) {
    const { data, error } = await supabase
      .from("leads")
      .insert(validLeads)
      .select("id");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    imported = data?.length || 0;
  }

  return NextResponse.json({
    total: leads.length,
    imported,
    failed: errors.length,
    errors: errors.slice(0, 50),
  });
}
