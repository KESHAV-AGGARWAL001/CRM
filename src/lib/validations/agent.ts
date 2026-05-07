import { z } from "zod";

export const createAgentSchema = z.object({
  full_name: z.string().min(1, "Name is required").max(200),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone is required").max(20),
  password: z.string().min(6, "Password must be at least 6 characters"),
  areas_covered: z.array(z.string()).default([]),
  specializations: z.array(z.string()).default([]),
  max_active_leads: z.coerce.number().min(1).max(500).default(50),
});

export const updateAgentSchema = z.object({
  full_name: z.string().min(1, "Name is required").max(200).optional(),
  phone: z.string().max(20).optional(),
  areas_covered: z.array(z.string()).optional(),
  specializations: z.array(z.string()).optional(),
  max_active_leads: z.coerce.number().min(1).max(500).optional(),
  is_available: z.boolean().optional(),
  is_active: z.boolean().optional(),
});

export type CreateAgentFormData = z.infer<typeof createAgentSchema>;
export type UpdateAgentFormData = z.infer<typeof updateAgentSchema>;
