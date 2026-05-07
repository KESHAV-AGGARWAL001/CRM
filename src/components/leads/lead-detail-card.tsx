import { Card, CardContent } from "@/components/ui/card";
import { LeadStageBadge } from "./lead-stage-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { getSourceLabel, getPropertyTypeLabel } from "@/lib/constants";
import {
  Phone,
  Mail,
  MapPin,
  Building,
  Calendar,
  IndianRupee,
  User,
  Globe,
} from "lucide-react";

interface LeadDetailCardProps {
  lead: {
    name: string;
    phone: string;
    email: string | null;
    property_interest: string | null;
    budget_min: number | null;
    budget_max: number | null;
    source: string;
    preferred_location: string | null;
    property_type: string;
    expected_timeline: string | null;
    stage: string;
    created_at: string;
    updated_at: string;
    agents: {
      id: string;
      profiles: {
        full_name: string;
        email: string;
        avatar_url: string | null;
      } | null;
    } | null;
  };
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

export function LeadDetailCard({ lead }: LeadDetailCardProps) {
  const budgetDisplay = (() => {
    if (!lead.budget_min && !lead.budget_max) return null;
    if (lead.budget_min && lead.budget_max)
      return `${formatCurrency(lead.budget_min)} - ${formatCurrency(lead.budget_max)}`;
    if (lead.budget_min) return `From ${formatCurrency(lead.budget_min)}`;
    return `Up to ${formatCurrency(lead.budget_max!)}`;
  })();

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold">{lead.name}</h2>
            <p className="text-sm text-muted-foreground">
              Created {formatDate(lead.created_at)}
            </p>
          </div>
          <LeadStageBadge stage={lead.stage} />
        </div>

        <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
          <DetailRow icon={Phone} label="Phone" value={lead.phone} />
          <DetailRow icon={Mail} label="Email" value={lead.email} />
          <DetailRow
            icon={Building}
            label="Property Type"
            value={getPropertyTypeLabel(lead.property_type)}
          />
          <DetailRow
            icon={Globe}
            label="Source"
            value={getSourceLabel(lead.source)}
          />
          <DetailRow
            icon={MapPin}
            label="Preferred Location"
            value={lead.preferred_location}
          />
          <DetailRow
            icon={IndianRupee}
            label="Budget"
            value={budgetDisplay}
          />
          <DetailRow
            icon={Calendar}
            label="Timeline"
            value={lead.expected_timeline}
          />
          <DetailRow
            icon={Building}
            label="Property Interest"
            value={lead.property_interest}
          />
        </div>

        {lead.agents?.profiles && (
          <div className="mt-6 flex items-center gap-3 rounded-md border p-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={lead.agents.profiles.avatar_url ?? undefined} />
              <AvatarFallback>
                {getInitials(lead.agents.profiles.full_name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">
                {lead.agents.profiles.full_name}
              </p>
              <p className="text-xs text-muted-foreground">Assigned Agent</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
