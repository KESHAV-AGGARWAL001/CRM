import { z } from "zod";

export const createNotificationSchema = z.object({
  type: z.enum(["email", "sms", "push", "in_app"]),
  recipient_id: z.string().uuid("Invalid recipient ID"),
  subject: z.string().min(1, "Subject is required").max(200),
  body: z.string().max(2000).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
