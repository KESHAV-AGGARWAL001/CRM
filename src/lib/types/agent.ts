import { Database } from "./database";

export type Agent = Database["public"]["Tables"]["agents"]["Row"];
export type AgentInsert = Database["public"]["Tables"]["agents"]["Insert"];
export type AgentUpdate = Database["public"]["Tables"]["agents"]["Update"];

export type AgentWithProfile = Agent & {
  profiles: {
    full_name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
    is_active: boolean;
  };
};

export type LeadAssignment = Database["public"]["Tables"]["lead_assignments"]["Row"];
