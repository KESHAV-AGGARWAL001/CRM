export interface Message {
  id: string;
  lead_id: string;
  agent_id: string | null;
  channel: "whatsapp" | "sms" | "email";
  direction: "inbound" | "outbound";
  content: string;
  status: "pending" | "sent" | "delivered" | "read" | "failed";
  external_id: string | null;
  template_name: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface MessageWithDetails extends Message {
  leads: {
    name: string;
    phone: string;
  };
  agents: {
    profiles: {
      full_name: string;
    };
  } | null;
}

export interface MessageTemplate {
  id: string;
  name: string;
  channel: "whatsapp" | "sms" | "email";
  content: string;
  variables: string[];
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}
