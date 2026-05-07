import { z } from "zod";

export const sendMessageSchema = z.object({
  lead_id: z.string().uuid("Invalid lead"),
  channel: z.enum(["whatsapp", "sms", "email"]),
  content: z.string().min(1, "Message content is required"),
  template_name: z.string().optional(),
});

export const createTemplateSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  channel: z.enum(["whatsapp", "sms", "email"]),
  content: z.string().min(1, "Template content is required"),
  variables: z.array(z.string()).optional().default([]),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
