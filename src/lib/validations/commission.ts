import { z } from "zod";

export const createCommissionSchema = z.object({
  lead_id: z.string().uuid("Invalid lead"),
  agent_id: z.string().uuid("Invalid agent"),
  property_id: z.string().uuid().optional().nullable(),
  deal_value: z.coerce.number().min(0, "Deal value must be positive"),
  commission_rate: z.coerce.number().min(0).max(100, "Rate must be between 0-100"),
  commission_amount: z.coerce.number().min(0, "Commission must be positive"),
  notes: z.string().optional(),
});

export const updateCommissionSchema = z.object({
  status: z.enum(["pending", "approved", "paid", "cancelled"]).optional(),
  paid_date: z.string().optional().nullable(),
  payment_reference: z.string().optional(),
  notes: z.string().optional(),
  deal_value: z.coerce.number().min(0).optional(),
  commission_rate: z.coerce.number().min(0).max(100).optional(),
  commission_amount: z.coerce.number().min(0).optional(),
});

export type CreateCommissionInput = z.infer<typeof createCommissionSchema>;
export type UpdateCommissionInput = z.infer<typeof updateCommissionSchema>;
