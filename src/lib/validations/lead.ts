import { z } from "zod";

export const createLeadSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  phone: z.string().min(1, "Phone is required").max(20),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  property_interest: z.string().max(500).optional().or(z.literal("")),
  budget_min: z.coerce.number().min(0).optional().or(z.literal("")),
  budget_max: z.coerce.number().min(0).optional().or(z.literal("")),
  source: z.enum([
    "referral",
    "website",
    "walk-in",
    "social_media",
    "property_portal",
    "newspaper",
    "other",
  ]),
  preferred_location: z.string().max(300).optional().or(z.literal("")),
  property_type: z.enum(["rent", "buy", "commercial"]),
  expected_timeline: z.string().optional().or(z.literal("")),
  notes: z.string().max(5000).optional().or(z.literal("")),
  assigned_agent_id: z.string().uuid().optional().or(z.literal("")),
});

export const updateLeadSchema = createLeadSchema.partial().extend({
  stage: z
    .enum([
      "new",
      "contacted",
      "site_visit_scheduled",
      "site_visit_done",
      "negotiation",
      "booking",
      "converted",
      "lost",
    ])
    .optional(),
  lost_reason: z.string().max(1000).optional().or(z.literal("")),
});

export type CreateLeadFormData = z.infer<typeof createLeadSchema>;
export type UpdateLeadFormData = z.infer<typeof updateLeadSchema>;
