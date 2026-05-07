export interface DashboardStats {
  totalLeads: number;
  activeLeads: number;
  convertedLeads: number;
  lostLeads: number;
  conversionRate: number;
  newLeadsThisMonth: number;
}

export interface PipelineFunnelData {
  stage: string;
  label: string;
  count: number;
  color: string;
}

export interface SourceAnalytics {
  source: string;
  label: string;
  count: number;
}

export interface AgentPerformance {
  agentName: string;
  totalLeads: number;
  converted: number;
  active: number;
  conversionRate: number;
}

export interface TimelineTrend {
  date: string;
  leads: number;
  converted: number;
}

export interface RecentActivity {
  id: string;
  type: "stage_change" | "assignment" | "new_lead";
  leadName: string;
  leadId: string;
  description: string;
  timestamp: string;
  agentName?: string;
}
