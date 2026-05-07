import { z } from "zod";

export const createReminderSchema = z.object({
  lead_id: z.string().uuid("Invalid lead ID"),
  reminder_date: z.string().min(1, "Reminder date is required"),
  reminder_type: z.enum(["call", "meeting", "follow_up", "site_visit", "other"]),
  message: z.string().max(500).optional(),
});

export const updateReminderSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional(),
  remind_at: z.string().optional(),
  is_completed: z.boolean().optional(),
  reminder_type: z
    .enum(["call", "meeting", "follow_up", "site_visit", "other"])
    .optional(),
});

export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;
