import { Database } from "./database";

export type Lead = Database["public"]["Tables"]["leads"]["Row"];
export type LeadInsert = Database["public"]["Tables"]["leads"]["Insert"];
export type LeadUpdate = Database["public"]["Tables"]["leads"]["Update"];

export type LeadWithAgent = Lead & {
  agents: {
    id: string;
    profiles: {
      full_name: string;
      email: string;
      avatar_url: string | null;
    } | null;
  } | null;
};

export type LeadStageHistory = Database["public"]["Tables"]["lead_stage_history"]["Row"] & {
  profiles: {
    full_name: string;
  } | null;
};

export type PipelineStage = Lead["stage"];
export type LeadSource = Lead["source"];
export type PropertyType = Lead["property_type"];
