export interface Commission {
  id: string;
  lead_id: string;
  agent_id: string;
  property_id: string | null;
  deal_value: number;
  commission_rate: number;
  commission_amount: number;
  status: "pending" | "approved" | "paid" | "cancelled";
  paid_date: string | null;
  payment_reference: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CommissionWithDetails extends Commission {
  leads: {
    name: string;
    phone: string;
    property_type: string;
  };
  agents: {
    id: string;
    profiles: {
      full_name: string;
      email: string;
    };
  };
}

export interface CommissionSummary {
  total_deals: number;
  total_deal_value: number;
  total_commission: number;
  pending_commission: number;
  paid_commission: number;
}
